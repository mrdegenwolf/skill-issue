import type { CommandInfo } from 'claude-code'

import type { Language } from '../types'
import { CATALOGUE, SOURCES } from './catalogue'
import type { Entry, Group } from './catalogue'
import { namedIn, plain, shortName } from './names'

export type Skill = {
  name: string
  group: Group
  does: string
  say: string
  isManual: boolean
  isInstalled: boolean
  entry?: Entry
}

const MAX_SUGGESTED = 2
// In a long pasted text words turn up by chance: only its start is read.
const START = 300

const NAMED = Object.entries(CATALOGUE)
const BY_NAME = new Map(
  NAMED.flatMap(([name, entry]) =>
    [name, ...(entry.aliases ?? [])].map(known => [known, entry] as const),
  ),
)
const PATTERNS = new Map(
  NAMED.map(([, entry]) => [
    entry,
    (entry.words ?? []).map(word => new RegExp(`(?:^|[^a-z0-9])(?:${word})`)),
  ]),
)

export const entryNamed = (name: string) => BY_NAME.get(name) ?? BY_NAME.get(shortName(name))

export const sourceOf = (s: Skill) => (s.entry?.source ? SOURCES[s.entry.source] : undefined)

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
        isInstalled: true,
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
        isInstalled: true,
      })
    }
  }

  return [
    ...NAMED.flatMap(([, entry]) => known.get(entry) ?? []),
    ...others.values(),
  ]
}

// The catalogue's skills this person could add.
export const missingFrom = (skills: readonly Skill[], language: Language): Skill[] => {
  const have = new Set(skills.map(s => s.entry))

  return NAMED.filter(([, e]) => e.source && !e.mergedInto && !have.has(e)).map(
    ([name, entry]) => ({
      name,
      group: entry.group,
      ...entry[language],
      isManual: entry.isManual ?? false,
      isInstalled: false,
      entry,
    }),
  )
}

// The skills a message names that this person doesn't have. One merged by its
// author into another skill leads to that other skill.
export const wantedFrom = (missing: readonly Skill[], request: string): Skill[] => {
  const merged = NAMED.flatMap(([name, e]) =>
    e.mergedInto && missing.some(s => s.name === e.mergedInto) ? [[name, e.mergedInto] as const] : [],
  )
  const named = namedIn(request, [...missing.map(s => s.name), ...merged.map(([name]) => name)])
  const targets = new Set(named.map(name => merged.find(([m]) => m === name)?.[1] ?? name))

  return missing.filter(s => targets.has(s.name))
}

export const search = (
  skills: readonly Skill[],
  asked: string,
  groupName: (g: Group) => string,
) => {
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
  // The person's skills, when `skills` holds others.
  installed: readonly Skill[] = skills,
): Skill[] => {
  const text = plain(withoutLinks(request).trimStart().slice(0, START))
  if (text.trim() === '' || /^\s*[/!#]/.test(text)) return []
  const have = new Set(installed.map(s => s.entry))
  const longest = (entry: Entry) =>
    Math.max(
      0,
      ...(PATTERNS.get(entry) ?? []).map(p => p.exec(text)?.[0].trim().length ?? 0),
    )
  const strength = ({ entry }: Skill) => {
    if (!entry) return 0
    const own = longest(entry)
    const merged = NAMED.filter(
      ([, e]) => e.mergedInto && CATALOGUE[e.mergedInto] === entry && !have.has(e),
    ).map(([, e]) => longest(e))

    return Math.max(entry.isBroad ? Math.min(1, own) : own, ...merged)
  }

  return skills
    .filter(s => !ignored.includes(s.name))
    .map(s => ({ s, force: strength(s) }))
    .filter(({ force }) => force > 0)
    .sort((a, b) => b.force - a.force)
    .slice(0, MAX_SUGGESTED)
    .map(({ s }) => s)
}
