import type { CommandInfo } from 'claude-code'

import type { Language } from '../types'
import { CATALOGUE } from './catalogue'
import type { Entry, Group } from './catalogue'

export type Skill = {
  name: string
  group: Group
  does: string
  say: string
  isManual: boolean
  entry?: Entry
}

const MAX_SUGGESTED = 2
// In a long pasted text words turn up by chance: only its start is read.
const START = 300

const ENTRIES = Object.values(CATALOGUE)
const BY_NAME = new Map(
  Object.entries(CATALOGUE).flatMap(([name, entry]) =>
    [name, ...(entry.aliases ?? [])].map(known => [known, entry] as const),
  ),
)
const PATTERNS = new Map(
  ENTRIES.map(entry => [
    entry,
    (entry.words ?? []).map(word => new RegExp(`(?:^|[^a-z0-9])(?:${word})`)),
  ]),
)

export const shortName = (name: string) => name.slice(name.lastIndexOf(':') + 1)

const entryOf = (c: CommandInfo) =>
  BY_NAME.get(c.name) ??
  (c.source === 'builtin' ? undefined : BY_NAME.get(shortName(c.name)))

// The person's skills in the catalogue's order, then the ones it doesn't know.
// A skill installed twice (by hand and by a plugin) is listed once.
export const skillsFrom = (
  commands: readonly CommandInfo[],
  builtinPlugins: ReadonlySet<string>,
  language: Language,
): Skill[] => {
  const known = new Map<Entry, Skill>()
  const others = new Map<string, Skill>()
  for (const c of commands) {
    if (c.source === 'mcp') continue
    const entry = entryOf(c)
    if (entry) {
      if (known.has(entry)) continue
      known.set(entry, {
        name: c.name,
        group: entry.group,
        ...entry[language],
        isManual: entry.isManual ?? false,
        entry,
      })
    } else if (c.source !== 'builtin' && !builtinPlugins.has(c.plugin ?? '')) {
      // Claude Code's own commands (/clear, /model...) are not skills.
      others.set(c.name, {
        name: c.name,
        group: 'other',
        does: c.description,
        say: '',
        isManual: false,
      })
    }
  }

  return [
    ...ENTRIES.flatMap(entry => known.get(entry) ?? []),
    ...others.values(),
  ]
}

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .toLowerCase()

export const search = (skills: readonly Skill[], asked: string, groupName: (g: Group) => string) => {
  const words = plain(asked).split(/\s+/).filter(Boolean)

  return skills.filter(s => {
    const text = plain(`${s.name} ${s.does} ${s.say} ${groupName(s.group)}`)

    return words.every(word => text.includes(word))
  })
}

// Attached files and links say nothing of the request, but for the links a
// skill can read.
const withoutLinks = (text: string) =>
  text
    .replace(/@"[^"]*"/g, ' ')
    .replace(
      /https?:\/\/(?!(?:www\.)?(?:x|twitter|reddit|youtube|instagram)\.com\/|youtu\.be\/)\S+/gi,
      ' ',
    )

// The skills that fit a request, the longest match first: "too many
// animations" says more than "animation".
export const suggest = (
  skills: readonly Skill[],
  request: string,
  ignored: readonly string[],
): Skill[] => {
  const text = plain(withoutLinks(request).trimStart().slice(0, START))
  if (text.trim() === '' || /^\s*[/!#]/.test(text)) return []
  const strength = (s: Skill) => {
    const patterns = (s.entry && PATTERNS.get(s.entry)) ?? []
    const longest = Math.max(
      0,
      ...patterns.map(pattern => pattern.exec(text)?.[0].trim().length ?? 0),
    )

    return s.entry?.isBroad ? Math.min(1, longest) : longest
  }

  return skills
    .filter(s => !ignored.includes(s.name))
    .map(s => ({ s, force: strength(s) }))
    .filter(({ force }) => force > 0)
    .sort((a, b) => b.force - a.force)
    .slice(0, MAX_SUGGESTED)
    .map(({ s }) => s)
}
