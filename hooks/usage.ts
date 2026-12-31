import type { Use } from '../types'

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
// folder]. "skills/pdf/reference.md" is the file "reference.md" of "pdf", and
// so is "skills\pdf\reference.md" on Windows.
export const skillFilesIn = (
  text: string,
  names: ReadonlySet<string>,
): (readonly [string, string])[] =>
  (text.replace(/\\+/g, '/').match(PATH) ?? []).flatMap(path => {
    const parts = path.split('/')
    const root = parts.findIndex(part => part.endsWith('skills'))
    const at = parts.findIndex((part, i) => i > root && names.has(part))
    const file = parts.slice(at + 1).join('/')

    return at === -1 || !/\.\w+$/.test(file) ? [] : [[parts[at] ?? '', file] as const]
  })

// Commands that only move, list or commit a file make no use of the skill.
export const readsFiles = (command: string) =>
  /(?:^|[\s;|&(])(?:cat|sed|head|tail|less|bat|type|gc|get-content|python3?|py|node|bash|sh|pwsh|npx|uv|deno|bun)(?:\.exe)?\s/i.test(
    command,
  )

// Whether a path or a command may name a file of a skill, on any system.
export const namesSkillFile = (text: string) => /skills[\\/]/.test(text)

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

export type Kept = { id: string; used: Use[]; message: number }

const isUse = (value: unknown): value is Use => {
  const u = value as Partial<Use> | null

  return (
    typeof u === 'object' &&
    u !== null &&
    typeof u.name === 'string' &&
    (u.by === 'you' || u.by === 'claude') &&
    typeof u.loads === 'number' &&
    typeof u.characters === 'number' &&
    typeof u.message === 'number' &&
    Array.isArray(u.files) &&
    u.files.every(file => typeof file === 'string')
  )
}

// What was kept of earlier sessions, whatever an older version wrote there.
export const keptFrom = (value: unknown): Kept[] =>
  (Array.isArray(value) ? (value as Partial<Kept>[]) : []).flatMap(k =>
    typeof k?.id === 'string' &&
    typeof k.message === 'number' &&
    Array.isArray(k.used) &&
    k.used.every(isUse)
      ? [{ id: k.id, used: k.used, message: k.message }]
      : [],
  )
