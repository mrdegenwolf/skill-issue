import type { Use } from '../types'
import { shortName } from './names'

export type Reading = {
  name: string
  by: Use['by']
  loads: number
  characters: number
  files: readonly string[]
}

// One more use of a skill, added to what the session already made of it.
export const addUse = (used: readonly Use[], seen: Reading, message: number): Use[] => {
  const before = used.find(u => u.name === seen.name)
  const after: Use = before
    ? {
        ...before,
        loads: before.loads + seen.loads,
        characters: before.characters + seen.characters,
        files: [...new Set([...before.files, ...seen.files])],
        message,
      }
    : { ...seen, files: [...new Set(seen.files)], message }

  return before ? used.map(u => (u === before ? after : u)) : [...used, after]
}

// About four characters to a token: an estimate, shown as one.
export const tokensOf = (characters: number) => Math.round(characters / 4)

export const heaviestFirst = (used: readonly Use[]) =>
  [...used].sort((a, b) => b.characters - a.characters)

const PATH = /[^\s"'`;|&<>()]*skills\/[^\s"'`;|&<>()]+/g

// The skill files a path or a shell command names, as [skill, file in its
// folder]. "skills/pdf/reference.md" is the file "reference.md" of "pdf".
export const skillFilesIn = (
  text: string,
  names: ReadonlySet<string>,
): (readonly [string, string])[] =>
  (text.match(PATH) ?? []).flatMap(path => {
    const parts = path.split('/')
    const root = parts.findIndex(part => part.endsWith('skills'))
    const at = parts.findIndex((part, i) => i > root && names.has(part))
    const file = parts.slice(at + 1).join('/')

    return at === -1 || !/\.\w+$/.test(file) ? [] : [[parts[at] ?? '', file] as const]
  })

// Commands that only move, list or commit a file make no use of the skill.
export const readsFiles = (command: string) =>
  /(?:^|[\s;|&(])(?:cat|sed|head|tail|less|bat|python3?|node|bash|sh|npx|uv|deno|bun)\s/.test(command)

// What reading or running these files makes of the skills they belong to.
export const readingsIn = (
  text: string,
  output: string,
  names: ReadonlySet<string>,
): Reading[] => {
  const found = skillFilesIn(text, names)
  const skills = [...new Set(found.map(([name]) => name))]

  return skills.map(name => {
    const files = found.filter(([n]) => n === name).map(([, file]) => file)
    const isText = skills.length === 1 && files.every(file => file.endsWith('.md'))

    return {
      name,
      by: 'claude',
      loads: files.includes('SKILL.md') ? 1 : 0,
      characters: isText ? output.length : 0,
      files: files.filter(file => file !== 'SKILL.md'),
    }
  })
}

type Block = Readonly<Record<string, unknown>>

const blocksOf = (content: unknown): Block[] =>
  typeof content === 'string'
    ? [{ type: 'text', text: content }]
    : Array.isArray(content)
      ? (content as Block[])
      : []

const textOf = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : blocksOf(value).map(b => (typeof b.text === 'string' ? b.text : '')).join('')

const FOLDER = /^Base directory for this skill: (\S+)/

// The skills a conversation already used, read back from its messages when it
// is picked up again, and how many messages the person sent.
export const usesIn = (
  messages: readonly { role: string; content: unknown }[],
  names: ReadonlySet<string>,
) => {
  let used: Use[] = []
  let message = 0
  const skills: string[] = []
  const reads = new Map<string, string>()
  const add = (seen: Reading) => {
    used = addUse(used, seen, Math.max(1, message))
  }
  for (const m of messages) {
    const blocks = blocksOf(m.content)
    const isReply = blocks.some(b => b.type === 'tool_result')
    let isCounted = false
    for (const b of blocks) {
      const input = (b.input ?? {}) as Block
      if (b.type === 'tool_use' && b.name === 'Skill') {
        skills.push(shortName(String(input.skill)))
      } else if (b.type === 'tool_use' && typeof b.id === 'string') {
        if (b.name === 'Read') reads.set(b.id, String(input.file_path))
        if (b.name === 'Bash' && readsFiles(String(input.command))) {
          reads.set(b.id, String(input.command))
        }
      } else if (b.type === 'tool_result' && b.is_error !== true) {
        const read = reads.get(String(b.tool_use_id))
        if (read) readingsIn(read, textOf(b.content), names).forEach(add)
      } else if (b.type === 'text' && m.role === 'user') {
        const text = String(b.text)
        if (text.startsWith('<system-reminder>')) continue
        const folder = FOLDER.exec(text)?.[1]?.split('/').filter(Boolean).at(-1)
        const name = folder ?? (isReply ? skills[0] : undefined)
        if (name) {
          const at = skills.indexOf(name)
          if (at >= 0) skills.splice(at, 1)
          add({
            name,
            by: at >= 0 ? 'claude' : 'you',
            loads: 1,
            characters: text.length,
            files: [],
          })
        } else if (!isReply && !isCounted) {
          message += 1
          isCounted = true
        }
      }
    }
  }

  return { used, message }
}
