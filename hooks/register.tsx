import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderSurface } from 'claude-code'

import type { Language } from '../types'
import { GROUPS } from './catalogue'
import { namedIn, shortName } from './names'
import { loadOffers, searchOffers } from './shop'
import type { Offer } from './shop'
import {
  entryNamed,
  missingFrom,
  search,
  skillsFrom,
  sourceOf,
  suggest,
  wantedFrom,
} from './skills'
import type { Skill } from './skills'
import { count, STRINGS } from './strings'
import {
  addUse,
  heaviestFirst,
  keptFrom,
  namesSkillFile,
  readingsIn,
  readsFiles,
  tokensOf,
} from './usage'
import type { Reading } from './usage'

const TAB = 'skill-issue'

// The app's panel, in character cells: from this width the groups stand beside
// the list, and a skill's name and what it does share a line.
const WIDE = 100
const NAV = 27
const NAME = 29
const HOVER = 'rgba(128, 128, 128, 0.16)'

const language = atom({ plugin: 'skill-issue', key: 'language' } as const, 'en')
const searched = atom({ plugin: 'skill-issue', key: 'search' } as const, '')
const openGroup = atom({ plugin: 'skill-issue', key: 'openGroup' } as const, '')
const openSkill = atom({ plugin: 'skill-issue', key: 'openSkill' } as const, '')
// The skills suggested above the chat, the ones the person ignored, and the
// ones Claude was already asked to mention in this session.
const suggested = atom({ plugin: 'skill-issue', key: 'suggested' } as const, [])
const ignored = atom({ plugin: 'skill-issue', key: 'ignored' } as const, [])
const mentioned = atom({ plugin: 'skill-issue', key: 'mentioned' } as const, [])
const isSuggesting = atom({ plugin: 'skill-issue', key: 'isSuggesting' } as const, true)
// What the session made of its skills, the number of the message under way, and
// the skills the last message named that Claude did not load.
const used = atom({ plugin: 'skill-issue', key: 'used' } as const, [])
const message = atom({ plugin: 'skill-issue', key: 'message' } as const, 0)
const isWorking = atom({ plugin: 'skill-issue', key: 'isWorking' } as const, false)
const skipped = atom({ plugin: 'skill-issue', key: 'skipped' } as const, [])
// The skills the last message named that are not installed.
const wanted = atom({ plugin: 'skill-issue', key: 'wanted' } as const, [])
const view = atom({ plugin: 'skill-issue', key: 'view' } as const, 'find')
const contextTokens = atom({ plugin: 'skill-issue', key: 'contextTokens' } as const, 0)

const setLanguage = async ($: EngineInterface, to: Language) => {
  await $.store.set('language', to)
  await update($, language, () => to)
}

const readSkills = async ($: EngineInterface): Promise<Skill[]> => {
  const { value: plugins } = await $.state.get({ plugin: 'engine', key: 'plugins' } as const)
  const builtin = new Set(plugins?.filter(p => p.scope === 'builtin').map(p => p.name))
  const commands = (await $.command.list()).filter(c => c.name !== TAB)

  return skillsFrom(commands, builtin, await read($, language))
}

// What is already typed in the chat becomes the skill's request.
const putInChat = async ($: EngineInterface, name: string) => {
  const { text } = await $.prompt.read()
  const request = text.replace(/^\/\S+\s*/, '')
  const { isFilled } = await $.prompt.fill({ text: `/${name} ${request}` })
  if (!isFilled) $.ui.toast(STRINGS[await read($, language)].typeIt(name))
}

// Put in the chat for the person to send, never run from here. It replaces
// nothing they were writing. /plugin only exists in the terminal: in an app,
// Claude is asked to run the same command.
const putInstall = async ($: EngineInterface, install: string, surface: RenderSurface) => {
  const t = STRINGS[await read($, language)]
  const command =
    surface === 'terminal'
      ? `/plugin install ${install}`
      : t.askInstall(`claude plugin install ${install}`)
  const { text } = await $.prompt.read()
  if (text.trim() === '' && (await $.prompt.fill({ text: command })).isFilled) return
  await $.ui.copy({ text: command, surface })
  $.ui.toast(t.copied(command))
}

const openTab = ($: EngineInterface, title: string) =>
  $.ui.open({ id: 'skill-issue', title, focus: true, columns: 56, rows: 24 })

// An app attaches a place for the tab a moment after it is asked for.
const isTabShown = async ($: EngineInterface) => {
  for (let i = 0; i < 8; i += 1) {
    if ((await $.ui.panes()).some(pane => pane.id === TAB && pane.isPlaced)) return true
    await $.clock.sleep(250)
  }

  return false
}

// The person's own skills first. One they don't have only comes up when none of
// theirs fits.
const suggestFor = async ($: EngineInterface, request: string): Promise<Skill[]> => {
  const isOn = await read($, isSuggesting)
  const mine = isOn ? await readSkills($) : []
  const without = await read($, ignored)
  const missing = isOn ? missingFrom(mine, await read($, language)) : []
  const named = wantedFrom(missing, request).filter(s => !without.includes(s.name))
  const own = suggest(mine, request, without)
  const found =
    named.length + own.length > 0
      ? [...named, ...own].slice(0, 2)
      : suggest(missing, request, without, mine).slice(0, 1)
  const names = found.map(s => s.name)
  if (names.join() !== (await read($, suggested)).join()) {
    await update($, suggested, () => names)
  }

  return found
}

// The last draft seen: a later keystroke cancels the one before.
let draft = ''
const follow = async ($: EngineInterface, text: string) => {
  if (text === draft) return
  draft = text
  await $.clock.sleep(150)
  if (text === draft) await suggestFor($, text)
}

// The skills in use now, or else the ones used so far.
const readLine = async ($: EngineInterface) => {
  const uses = await read($, used)
  const now = await read($, message)
  const t = STRINGS[await read($, language)]
  const current = (await read($, isWorking)) ? uses.filter(u => u.message === now) : []
  const names = (current.length > 0 ? current : uses).map(u => u.name).join(', ')
  if (names === '') return undefined

  return current.length > 0
    ? { isNow: true, text: t.using(names) }
    : { isNow: false, text: t.usedSoFar(names) }
}

// The line is drawn above the prompt. A session with nothing to draw on, as
// under Remote Control, is told it as a status instead.
const showStatus = async ($: EngineInterface) => {
  if ((await $.session.surface()) === null) $.ui.status((await readLine($))?.text)
}

const note = async ($: EngineInterface, seen: Reading) => {
  // A skill called with /name is loaded just before its message starts.
  const now = (await read($, message)) + ((await read($, isWorking)) ? 0 : 1)
  await update($, used, uses => addUse(uses, seen, now))
  await showStatus($)
}

const namesOf = async ($: EngineInterface) =>
  new Set([
    ...(await readSkills($)).map(s => shortName(s.name)),
    ...(await read($, used)).map(u => u.name),
  ])

// Files of a skill that Claude reads after loading it, or in place of it.
const noteFiles = async ($: EngineInterface, text: string, output: string) => {
  for (const seen of readingsIn(text, output, await namesOf($))) await note($, seen)
}

const MAX_KEPT = 20

// Kept for a session picked up again: names and sizes, never what was written.
const keep = async ($: EngineInterface) => {
  const uses = await read($, used)
  if (uses.length === 0) return
  const id = await $.session.id()
  const now = { id, used: uses, message: await read($, message) }
  const others = keptFrom(await $.store.get('sessions')).filter(k => k.id !== id)
  await $.store.set('sessions', [...others, now].slice(-MAX_KEPT))
}

const recall = async ($: EngineInterface) => {
  if ((await read($, used)).length > 0) return
  const id = await $.session.id()
  const before = keptFrom(await $.store.get('sessions')).find(k => k.id === id)
  if (!before) return
  await update($, used, () => before.used)
  await update($, message, () => before.message)
  await showStatus($)
}

const measure = async ($: EngineInterface) => {
  const { context } = await $.session.usage()
  await update($, contextTokens, () => context.tokens ?? 0)
}

// How much of the conversation a skill takes, as a thin bar that reads on a
// light and on a dark ground.
const bar = (share: number) => {
  const width = Math.max(6, Math.min(480, (480 * share) / 100))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="5" viewBox="0 0 480 5"><rect width="480" height="5" rx="2.5" fill="#808080" fill-opacity=".25"/><rect width="${width.toFixed(1)}" height="5" rx="2.5" fill="#8f99f0"/></svg>`
}

// The skills Claude itself asked for, until their text is handed to it.
const asked = new Set<string>()
let request = ''

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const spoken = await $.store.get('language')
    await update($, language, () => (spoken === 'fr' ? 'fr' : 'en'))
    const kept = await $.store.get('suggestions')
    await update($, isSuggesting, () => kept !== 'off')
    await $.command.register({
      name: TAB,
      description:
        spoken === 'fr'
          ? 'Montre les skills utilisés dans cette session, et ce que font les tiens'
          : 'See the skills used in this session, and what each of yours does',
      argumentHint: '[en|fr|all]',
      aliases: ['skills-tab', 'mes-skills'],
      immediate: true,
    })
    await recall($).catch(() => {})

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    request = e.text
    await update($, message, n => n + 1)
    await update($, isWorking, () => true)
    await update($, skipped, () => [])
    const missing = missingFrom(await readSkills($), await read($, language))
    const without = await read($, ignored)
    const named = wantedFrom(missing, e.text).filter(s => !without.includes(s.name))
    await update($, wanted, () => named.map(s => s.name))

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) return next(e)
    await update($, isWorking, () => false)
    const uses = await read($, used)
    if (e.reason === 'answer') {
      const names = (await readSkills($)).map(s => shortName(s.name))
      const missed = namedIn(request, names).filter(name => !uses.some(u => u.name === name))
      await update($, skipped, () => missed)
    }
    await showStatus($)
    await keep($).catch(() => {})
    void measure($).catch(() => {})

    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Skill' }, async ($, e, next) => {
    asked.add(shortName(e.skill))

    return next(e)
  }).catch(($, e, next) => next(e))

  on('skill.prompt', async ($, e, next) => {
    const given = await next(e)
    const name = shortName(e.skill)
    if (name !== TAB) {
      await note($, {
        name,
        by: asked.delete(name) ? 'claude' : 'you',
        loads: 1,
        characters: given.text.length,
        files: [],
      })
    }

    return given
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Read' }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && !ran.isError && namesSkillFile(e.file_path)) {
      await noteFiles($, e.file_path, ran.text ?? '')
    }

    return ran
  }).catch(($, e, next) => next(e))

  // The shell is Bash, or PowerShell on Windows.
  on('tool.call', { tool: /^(Bash|PowerShell)$/ }, async ($, e, next) => {
    const ran = await next(e)
    const command = 'command' in e && typeof e.command === 'string' ? e.command : ''
    if (
      ran.deny === undefined &&
      !ran.isError &&
      namesSkillFile(command) &&
      readsFiles(command)
    ) {
      await noteFiles($, command, ran.text ?? '')
    }

    return ran
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'skill-issue' }, async ($, e) => {
    const to = e.args.trim()
    if (to === 'en' || to === 'fr') await setLanguage($, to)
    const spokenNow = await read($, language)
    const t = STRINGS[spokenNow]
    await update($, searched, () => '')
    await loadOffers($).catch(() => [])
    await measure($).catch(() => {})
    const { isPlaced } = await openTab($, t.title)
    if (isPlaced || (await isTabShown($).catch(() => false))) return { text: t.opened }

    // Nowhere to draw a tab: the session's skills go in the conversation. The
    // tab stays open, and shows if the app attaches a place for it later.
    const skills = await readSkills($)
    const uses = heaviestFirst(await read($, used))
    const session = [
      t.session,
      ...(uses.length === 0 ? [`  ${t.noneUsed}`] : []),
      ...uses.map(u => `  ${u.name}: ${t.use1(u, count(tokensOf(u.characters), spokenNow), undefined)}`),
    ].join('\n')
    if (to !== 'all') return { text: `${session}\n\n${t.noPlace}` }
    const lists = GROUPS.flatMap(group => {
      const rows = skills.filter(s => s.group === group).map(s => `  /${s.name}: ${s.does}`)

      return rows.length === 0 ? [] : [[t.groups[group], ...rows].join('\n')]
    })

    return { text: [session, ...lists].join('\n\n') }
  })

  on('prompt.edit', async ($, e, next) => {
    const box = await next(e)
    void follow($, box.text).catch(() => {})

    return box
  })

  on('prompt.change', async ($, e, next) => {
    void follow($, e.text).catch(() => {})

    return next(e)
  })

  // Two notes for Claude, each at most once a session. When the message names a
  // skill that isn't installed, Claude is told how it can be. And from a phone
  // or the web (Remote Control), where nothing is seen before the message is
  // sent, it is asked to name the skill that fits in its reply.
  on('prompt.submit', async ($, e, next) => {
    if (e.isMeta || e.command || !(await read($, isSuggesting))) return next(e)
    const isRemote =
      e.origin.kind === 'bridge' ||
      (e.origin.kind === 'sdk' &&
        (await $.env.get('CLAUDE_CODE_ENVIRONMENT_KIND')) === 'bridge')
    if (!isRemote && e.origin.kind !== 'composer' && e.origin.kind !== 'sdk') return next(e)

    const t = STRINGS[await read($, language)]
    const before = await read($, mentioned)
    const isFresh = (s: Skill) => !before.includes(s.name)
    const missing = missingFrom(await readSkills($), await read($, language))
    const named = wantedFrom(missing, e.text).filter(isFresh)
    const fitting = isRemote
      ? (await suggestFor($, e.text)).filter(s => s.isInstalled && isFresh(s))
      : []
    if (named.length + fitting.length === 0) return next(e)
    await update($, mentioned, names => [...names, ...[...named, ...fitting].map(s => s.name)])
    const list = fitting.map(s => `/${s.name} (${s.does})`).join(', ')
    const notes = [
      ...named.map(s =>
        t.missingNote(s.name, `claude plugin install ${sourceOf(s)?.install ?? s.name}`),
      ),
      ...(fitting.length > 0 ? [t.mention(list)] : []),
    ]

    return next({ ...e, context: [...(e.context ?? []), ...notes] })
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const names = await read($, suggested)
    const absent = names.length > 0 ? [] : (await read($, wanted)).slice(0, 2)
    const missed = names.length > 0 ? [] : (await read($, skipped)).slice(0, 2)
    const isQuiet = names.length + absent.length + missed.length === 0
    const line = isQuiet ? await readLine($) : undefined
    if (e.props.hasSurvey || (isQuiet && !line)) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const spoken = await read($, language)
    const t = STRINGS[spoken]
    const mine = await readSkills($)
    const skills = [...mine, ...missingFrom(mine, spoken)]

    return (
      <Box flexDirection="column">
        {names.flatMap(name => skills.find(s => s.name === name) ?? []).map(s => (
          <Box gap={1}>
            <Button
              key={`suggest:${s.name}`}
              plain
              label={`/${shortName(s.name)}`}
              onPress={async () => {
                await update($, suggested, () => [])
                if (s.isInstalled) return putInChat($, s.name)
                await update($, openGroup, () => 'missing')
                await update($, view, () => 'find')
                await update($, openSkill, () => s.name)
                await openTab($, t.title)
              }}
            >
              <Text weight="semibold" color="suggestion">
                /{shortName(s.name)}
              </Text>
            </Button>
            <Box flexShrink={1}>
              <Text wrap="end">{s.does}</Text>
            </Box>
            {!s.isInstalled && <Text dimColor>({t.notInstalled})</Text>}
            <Button
              key={`ignore:${s.name}`}
              plain
              dimColor
              label={t.ignore}
              onPress={async () => {
                await update($, ignored, list => [...list, s.name])
                await update($, suggested, list => list.filter(n => n !== s.name))
              }}
            />
          </Box>
        ))}
        {line && (
          <Button key="line" plain label={line.text} onPress={() => openTab($, t.title)}>
            <Text color={line.isNow ? 'success' : 'text'} dimColor={!line.isNow}>
              {line.text}
            </Text>
          </Button>
        )}
        {absent.flatMap(name => skills.find(s => s.name === name) ?? []).map(s => (
          <Box gap={1}>
            <Box flexShrink={1}>
              <Text color="warning" wrap="end">
                {t.isMissing(s.name)}
              </Text>
            </Box>
            <Button
              key={`absent:${s.name}`}
              plain
              label={t.installIt}
              onPress={press => putInstall($, sourceOf(s)?.install ?? s.name, press.surface)}
            />
            <Button
              key={`later:${s.name}`}
              plain
              dimColor
              label={t.ignore}
              onPress={() => update($, wanted, list => list.filter(n => n !== s.name))}
            />
          </Box>
        ))}
        {missed.map(name => (
          <Box gap={1}>
            <Box flexShrink={1}>
              <Text color="warning" wrap="end">
                {t.skipped(name)}
              </Text>
            </Box>
            <Button
              key={`missed:${name}`}
              plain
              label={t.use}
              onPress={async () => {
                const skill = mine.find(s => shortName(s.name) === name)
                await update($, skipped, () => [])
                if (skill) await putInChat($, skill.name)
              }}
            />
            <Button
              key={`forget:${name}`}
              plain
              dimColor
              label={t.ignore}
              onPress={() => update($, skipped, list => list.filter(n => n !== name))}
            />
          </Box>
        ))}
      </Box>
    )
  })

  // The app's panel, made to be searched: groups on the left, one line a skill
  // on the right, and the action only where the pointer or a click is. The
  // terminal, with one text size and little room, keeps the folded list below.
  on('ui.render', { component: 'Pane', requestId: TAB }, async ($, e, next) => {
    if (e.surface === 'terminal' || e.props.placement === 'widget') return next(e)
    const { Box, Text, Button, Input, Link, Select, Svg } = $.ui.resolve(e)
    const spoken = await read($, language)
    const t = STRINGS[spoken]
    const isSession = (await read($, view)) === 'session'
    const typed = (await read($, searched)).trim()
    const group = await read($, openGroup)
    const open = await read($, openSkill)
    const uses = heaviestFirst(await read($, used))
    const absent = await read($, wanted)
    const missed = await read($, skipped)
    const skills = await readSkills($)
    const missing = missingFrom(skills, spoken)
    const isWide = e.props.bodyColumns >= WIDE

    const tab = (to: 'find' | 'session', label: string) => (
      <Button
        key={`view:${to}`}
        variant={(to === 'session') === isSession ? 'primary' : 'secondary'}
        label={label}
        onPress={() => update($, view, () => to)}
      />
    )

    const act = (s: Skill, key: string, isMain: boolean) => (
      <Button
        key={`${key}:${s.name}`}
        variant={isMain ? 'primary' : 'secondary'}
        label={s.isInstalled ? (isMain ? t.use : t.useShort) : isMain ? t.installIt : t.installShort}
        onPress={press =>
          s.isInstalled
            ? putInChat($, s.name)
            : putInstall($, sourceOf(s)?.install ?? s.name, press.surface)
        }
      />
    )

    const line = (s: Skill) => {
      const name = shortName(s.name)
      const source = sourceOf(s)
      const toggle = () => update($, openSkill, n => (n === s.name ? '' : s.name))
      if (s.name === open) {
        return (
          <Box
            flexDirection="column"
            rowGap="xs"
            paddingX="md"
            paddingY="sm"
            borderStyle="round"
            borderColor="subtle"
          >
            <Box justifyContent="space-between" alignItems="center" columnGap="md">
              <Button key={`skill:${s.name}`} plain label={name} onPress={toggle}>
                <Text size="heading" weight="semibold">
                  {name}
                </Text>
              </Button>
              <Text dimColor>{t.groups[s.group]}</Text>
            </Box>
            <Text>{s.does}</Text>
            {s.say !== '' && <Text dimColor>{t.example(s.say)}</Text>}
            {s.isManual && <Text dimColor>{t.manual}</Text>}
            {!s.isInstalled && source && (
              <Link href={`https://github.com/${source.repo}`} label={source.repo} />
            )}
            <Box paddingTop="xs">{act(s, 'act', true)}</Box>
          </Box>
        )
      }

      return (
        <Box
          key={`row:${s.name}`}
          position="relative"
          flexDirection={isWide ? 'row' : 'column'}
          alignItems={isWide ? 'center' : 'flex-start'}
          columnGap="md"
          paddingX="xs"
          hover={{ backgroundColor: HOVER }}
        >
          <Box width={isWide ? NAME : '100%'} flexShrink={0}>
            <Button key={`skill:${s.name}`} plain label={name} onPress={toggle}>
              <Text weight="semibold" wrap="end">
                {name}
              </Text>
            </Button>
          </Box>
          <Box flexGrow={1} flexShrink={1} paddingLeft={isWide ? 0 : 1}>
            <Text dimColor wrap="end">
              {s.does}
            </Text>
          </Box>
          <Box position="absolute" right={0} top={0} display="none" hover={{ display: 'flex' }}>
            {act(s, 'quick', false)}
          </Box>
        </Box>
      )
    }

    const section = (title: string, rows: ReturnType<typeof line>[]) => (
      <Box flexDirection="column" rowGap="xs">
        <Box paddingLeft={1}>
          <Text size="footnote" dimColor>
            {title}
          </Text>
        </Box>
        {rows}
      </Box>
    )

    const grouped = (all: readonly Skill[]) =>
      GROUPS.flatMap(g => {
        const its = all.filter(s => s.group === g)

        return its.length === 0 ? [] : [section(t.groups[g], its.map(line))]
      })

    const places = [
      { to: '', label: t.all, size: skills.length },
      ...GROUPS.flatMap(g => {
        const size = skills.filter(s => s.group === g).length

        return size === 0 ? [] : [{ to: g as string, label: t.groups[g], size }]
      }),
      ...(missing.length > 0 ? [{ to: 'missing', label: t.toAdd, size: missing.length }] : []),
    ]
    const place = places.some(p => p.to === group) ? group : ''

    const go = (to: string) => update($, openGroup, () => to)

    const sideNav = (
      <Box flexDirection="column" width={NAV} flexShrink={0} rowGap="xs">
        {places.map(p => (
          <Box
            key={`place:${p.to}`}
            justifyContent="space-between"
            columnGap="sm"
            paddingX="xs"
            marginTop={p.to === 'missing' ? 'sm' : 0}
            {...(p.to === place && typed === '' ? { backgroundColor: HOVER } : {})}
            hover={{ backgroundColor: HOVER }}
          >
            <Button key={`group:${p.to}`} plain label={p.label} onPress={() => go(p.to)}>
              <Text
                weight={p.to === place && typed === '' ? 'semibold' : 'regular'}
                dimColor={p.to !== place || typed !== ''}
              >
                {p.label}
              </Text>
            </Button>
            <Text dimColor tabular>
              {String(p.size)}
            </Text>
          </Box>
        ))}
      </Box>
    )

    const picker = (
      <Select
        key="place"
        value={place === '' ? 'all' : place}
        options={places.map(p => ({ value: p.to === '' ? 'all' : p.to, label: `${p.label} ${p.size}` }))}
        onSelect={to => void go(to === 'all' ? '' : to)}
      />
    )

    // What fits the message being written, or the last one sent.
    const names = [...new Set([...absent, ...(await read($, suggested))])]
    const fitting = names.flatMap(n => [...skills, ...missing].find(s => s.name === n) ?? [])
    const forMessage = fitting.length > 0 && typed === '' && (
      <Box
        flexDirection="column"
        rowGap="sm"
        paddingX="md"
        paddingY="sm"
        borderStyle="round"
        borderColor="suggestion"
      >
        <Text size="footnote" dimColor>
          {t.forMessage}
        </Text>
        {fitting.map(s => (
          <Box justifyContent="space-between" alignItems="center" columnGap="md">
            <Box flexDirection="column" flexShrink={1}>
              <Text weight="semibold">
                {s.isInstalled ? shortName(s.name) : t.isMissing(s.name)}
              </Text>
              <Text dimColor>{s.does}</Text>
            </Box>
            <Box flexShrink={0}>{act(s, 'fit', true)}</Box>
          </Box>
        ))}
      </Box>
    )

    const results = async () => {
      const mine = search(skills, typed, g => t.groups[g])
      const others = search(missing, typed, g => t.groups[g])
      const { value: plugins } = await $.state.get({ plugin: 'engine', key: 'plugins' } as const)
      const offers = searchOffers(
        await loadOffers($).catch(() => []),
        typed,
        new Set(plugins?.map(p => p.name)),
      )
      if (mine.length + others.length + offers.length === 0) {
        return [<Text>{t.nothing(typed)}</Text>]
      }

      return [
        ...(mine.length > 0 ? [section(t.all, mine.map(line))] : []),
        ...(others.length > 0 ? [section(t.toAdd, others.map(line))] : []),
        ...(offers.length > 0
          ? [
              section(
                t.offers,
                offers.map(o => (
                  <Box justifyContent="space-between" alignItems="center" columnGap="md" paddingX={1}>
                    <Box flexDirection="column" flexShrink={1}>
                      <Text weight="semibold">{o.name}</Text>
                      <Text dimColor maxLines={2}>
                        {o.does}
                      </Text>
                      {o.home && <Link href={o.home} label={o.home.replace('https://', '')} />}
                    </Box>
                    <Box flexShrink={0}>
                      <Button
                        key={`offer:${o.install}`}
                        label={t.installShort}
                        onPress={press => putInstall($, o.install, press.surface)}
                      />
                    </Box>
                  </Box>
                )),
              ),
            ]
          : []),
      ]
    }

    const finder = async () => {
      const list =
        typed !== ''
          ? await results()
          : place === 'missing'
            ? [<Text dimColor>{t.toAddHint}</Text>, ...grouped(missing)]
            : grouped(place === '' ? skills : skills.filter(s => s.group === place))
      const column = (
        <Box flexDirection="column" flexGrow={1} flexShrink={1} rowGap="lg">
          {forMessage}
          {list}
        </Box>
      )

      return [
        <Input
          key="search"
          placeholder={t.whatToDo}
          submitLabel={t.searchSubmit}
          onInput={text => void update($, searched, () => text)}
          onSubmit={text => void update($, searched, () => text)}
        />,
        ...(isWide
          ? [
              <Box columnGap="xl" alignItems="flex-start">
                {sideNav}
                {column}
              </Box>,
            ]
          : [picker, column]),
      ]
    }

    const notice = (
      key: string,
      title: string,
      does: string | undefined,
      button: ReturnType<typeof act>,
      forget: () => Promise<unknown>,
    ) => (
      <Box
        flexDirection="column"
        rowGap="sm"
        paddingX="md"
        paddingY="md"
        borderStyle="round"
        borderColor="warning"
      >
        <Text size="heading" weight="semibold">
          {title}
        </Text>
        {does && <Text>{does}</Text>}
        <Box columnGap="sm">
          {button}
          <Button key={key} label={t.notNow} onPress={forget} />
        </Box>
      </Box>
    )

    const session = async () => {
      const now = await read($, message)
      const busy = await read($, isWorking)
      const context = await read($, contextTokens)
      const total = tokensOf(uses.reduce((sum, u) => sum + u.characters, 0))

      return [
        ...missing
          .filter(s => absent.includes(s.name))
          .map(s =>
            notice(`later:${s.name}`, t.isMissing(s.name), s.does, act(s, 'absent', true), () =>
              update($, wanted, list => list.filter(n => n !== s.name)),
            ),
          ),
        ...skills
          .filter(s => missed.includes(shortName(s.name)))
          .map(s =>
            notice(`forget:${s.name}`, t.skipped(shortName(s.name)), undefined, act(s, 'missed', true), () =>
              update($, skipped, list => list.filter(n => n !== shortName(s.name))),
            ),
          ),
        ...uses.map(u => {
          const tokens = tokensOf(u.characters)
          const share = context > total ? (100 * tokens) / context : undefined
          const isNow = busy && u.message === now
          const does = entryNamed(u.name)?.[spoken].does

          return (
            <Box
              flexDirection="column"
              rowGap="sm"
              paddingX="md"
              paddingY="md"
              borderStyle="round"
              borderColor={isNow ? 'success' : 'subtle'}
            >
              <Box justifyContent="space-between" alignItems="center" columnGap="md">
                <Text size="heading" weight="semibold">
                  {u.name}
                </Text>
                <Text color={isNow ? 'success' : 'text'} dimColor={!isNow}>
                  {t.when(busy, now - u.message)}
                </Text>
              </Box>
              {does && <Text>{does}</Text>}
              <Box flexDirection="column" rowGap="xs">
                <Box justifyContent="space-between" columnGap="md">
                  <Text dimColor>{t.weight}</Text>
                  <Text dimColor>{t.weightText(count(tokens, spoken), share)}</Text>
                </Box>
                {share !== undefined && (
                  <Svg source={bar(share)} alt={t.weightText(count(tokens, spoken), share)} />
                )}
              </Box>
              {u.files.length > 0 && <Text dimColor>{t.filesOf(u.files.join(', '))}</Text>}
              <Box justifyContent="space-between" alignItems="center" columnGap="md">
                <Text dimColor>{t.calledBy(u.by)}</Text>
                <Button
                  key={`ask:${u.name}`}
                  label={t.ask}
                  onPress={async () => {
                    await $.prompt.fill({ text: t.question(u.name) })
                  }}
                />
              </Box>
            </Box>
          )
        }),
        ...(uses.length === 0
          ? [
              <Box flexDirection="column" rowGap="xs">
                <Text size="heading" weight="semibold">
                  {t.emptyTitle}
                </Text>
                <Text dimColor>{t.emptyHint}</Text>
              </Box>,
            ]
          : []),
      ]
    }

    const body = isSession ? await session() : await finder()
    const isOn = await read($, isSuggesting)

    return (
      <Box flexDirection="column" rowGap="md" paddingX="sm" paddingY="sm">
        <Box columnGap="sm" rowGap="sm" flexWrap="wrap">
          {tab('find', t.viewFind)}
          {tab('session', t.viewSession(uses.length))}
        </Box>
        {body}
        <Box columnGap="md" flexWrap="wrap" paddingTop="sm">
          <Button
            key="suggestions"
            plain
            dimColor
            label={t.suggestions(isOn)}
            onPress={async () => {
              await $.store.set('suggestions', isOn ? 'off' : 'on')
              await update($, isSuggesting, () => !isOn)
              await update($, suggested, () => [])
            }}
          />
          <Button
            key="language"
            plain
            dimColor
            label={t.otherLanguage}
            onPress={() => setLanguage($, spoken === 'fr' ? 'en' : 'fr')}
          />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: TAB }, async ($, e) => {
    const { Box, Text, Button, Input, Link } = $.ui.resolve(e)
    const spoken = await read($, language)
    const t = STRINGS[spoken]
    const uses = heaviestFirst(await read($, used))
    const now = await read($, message)
    const busy = await read($, isWorking)
    const context = await read($, contextTokens)
    const total = tokensOf(uses.reduce((sum, u) => sum + u.characters, 0))
    // Skills loaded since the last measure can outweigh it: then no share.
    const share = (tokens: number) => (context > total ? (100 * tokens) / context : undefined)

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column">
          <Text weight="semibold">{t.session}</Text>
          {uses.length === 0 && <Text dimColor>{t.noneUsed}</Text>}
          {uses.map(u => (
            <Text>
              {u.name} <Text dimColor>{t.when(busy, now - u.message)}</Text>
            </Text>
          ))}
        </Box>
      )
    }

    const skills = await readSkills($)
    const missing = missingFrom(skills, spoken)
    const asked = (await read($, searched)).trim()
    const group = await read($, openGroup)
    const open = await read($, openSkill)
    const isOn = await read($, isSuggesting)

    const row = (s: Skill) => {
      const isOpen = s.name === open
      const source = sourceOf(s)

      return (
        <Box flexDirection="column">
          <Button
            key={`skill:${s.name}`}
            plain
            label={shortName(s.name)}
            onPress={() => update($, openSkill, n => (n === s.name ? '' : s.name))}
          >
            <Text weight="semibold" color={isOpen ? 'suggestion' : 'text'}>
              {shortName(s.name)}
            </Text>
          </Button>
          <Box paddingLeft={2} flexDirection="column">
            <Text maxLines={isOpen ? 12 : 2}>{s.does}</Text>
            {isOpen && s.say !== '' && <Text dimColor>{t.example(s.say)}</Text>}
            {isOpen && s.isManual && <Text dimColor>{t.manual}</Text>}
            {isOpen && (
              <Box>
                {s.isInstalled ? (
                  <Button
                    key={`use:${s.name}`}
                    variant="primary"
                    label={t.use}
                    onPress={() => putInChat($, s.name)}
                  />
                ) : (
                  source && (
                    <Button
                      key={`add:${s.name}`}
                      variant="primary"
                      label={t.install}
                      onPress={press => putInstall($, source.install, press.surface)}
                    />
                  )
                )}
              </Box>
            )}
            {isOpen && !s.isInstalled && source && (
              <Link href={`https://github.com/${source.repo}`} label={`${t.see}: ${source.repo}`} />
            )}
          </Box>
        </Box>
      )
    }

    const useRow = (u: (typeof uses)[number]) => {
      const key = `used:${u.name}`
      const isOpen = open === key
      const tokens = tokensOf(u.characters)
      const does = entryNamed(u.name)?.[spoken].does
      const isNow = busy && u.message === now

      return (
        <Box flexDirection="column">
          <Button
            key={key}
            plain
            label={u.name}
            onPress={() => update($, openSkill, n => (n === key ? '' : key))}
          >
            <Text weight="semibold" color={isNow ? 'success' : isOpen ? 'suggestion' : 'text'}>
              {u.name}
            </Text>
            <Text dimColor={!isNow} color={isNow ? 'success' : 'text'}>
              {' '}
              {t.when(busy, now - u.message)}
            </Text>
          </Button>
          <Box paddingLeft={2} flexDirection="column">
            <Text>{t.use1(u, count(tokens, spoken), share(tokens))}</Text>
            {isOpen && does && <Text dimColor>{does}</Text>}
            {isOpen && u.files.length > 0 && <Text dimColor>{t.filesOf(u.files.join(', '))}</Text>}
            {isOpen && (
              <Box>
                <Button
                  key={`ask:${u.name}`}
                  variant="primary"
                  label={t.ask}
                  onPress={async () => {
                    await $.prompt.fill({ text: t.question(u.name) })
                  }}
                />
              </Box>
            )}
          </Box>
        </Box>
      )
    }

    const offerRow = (o: Offer) => (
      <Box flexDirection="column">
        <Text weight="semibold">{o.name}</Text>
        <Box paddingLeft={2} flexDirection="column">
          <Text maxLines={2}>{o.does}</Text>
          {o.home && <Link href={o.home} label={o.home.replace('https://', '')} />}
          <Box>
            <Button
              key={`offer:${o.install}`}
              label={t.install}
              onPress={press => putInstall($, o.install, press.surface)}
            />
          </Box>
        </Box>
      </Box>
    )

    const groupHead = (key: string, label: string, size: number) => (
      <Button
        key={`group:${key}`}
        plain
        label={label}
        onPress={() => update($, openGroup, open => (open === key ? '' : key))}
      >
        <Text weight="semibold">
          {key === group ? '- ' : '+ '}
          {label}
        </Text>
        <Text dimColor> {String(size)}</Text>
      </Button>
    )

    const found = asked === '' ? [] : search(skills, asked, g => t.groups[g])
    const foundMissing = asked === '' ? [] : search(missing, asked, g => t.groups[g])
    const { value: plugins } = await $.state.get({ plugin: 'engine', key: 'plugins' } as const)
    const offers =
      asked === ''
        ? []
        : searchOffers(await loadOffers($).catch(() => []), asked, new Set(plugins?.map(p => p.name)))

    return (
      <Box flexDirection="column" gap={1}>
        <Input
          key="search"
          label={t.search}
          placeholder={t.searchExample}
          submitLabel={t.searchSubmit}
          autoFocus
          onInput={text => void update($, searched, () => text)}
          onSubmit={text => void update($, searched, () => text)}
        />
        {asked !== '' && (
          <Box flexDirection="column" gap={1}>
            <Text dimColor>
              {found.length === 0 ? t.nothing(asked) : t.found(found.length, asked)}
            </Text>
            {found.map(row)}
            {foundMissing.length > 0 && <Text weight="semibold">{t.toAdd}</Text>}
            {foundMissing.map(row)}
            {offers.length > 0 && <Text weight="semibold">{t.offers}</Text>}
            {offers.map(offerRow)}
          </Box>
        )}
        {asked === '' && (
          <Box flexDirection="column">
            <Text weight="semibold">{t.session}</Text>
            {uses.length === 0 && <Text dimColor>{t.noneUsed}</Text>}
            {uses.length > 1 && (
              <Text dimColor>{t.total(uses.length, count(total, spoken), share(total))}</Text>
            )}
            {uses.length > 0 && (
              <Box flexDirection="column" gap={1} paddingLeft={2} paddingTop={1}>
                {uses.map(useRow)}
              </Box>
            )}
          </Box>
        )}
        {asked === '' && (
          <Box flexDirection="column">
            {GROUPS.map(g => {
              const its = skills.filter(s => s.group === g)
              if (its.length === 0) return null

              return (
                <Box flexDirection="column">
                  {groupHead(g, t.groups[g], its.length)}
                  {g === group && (
                    <Box flexDirection="column" gap={1} paddingLeft={2} paddingTop={1} paddingBottom={1}>
                      {its.map(row)}
                    </Box>
                  )}
                </Box>
              )
            })}
          </Box>
        )}
        {asked === '' && missing.length > 0 && (
          <Box flexDirection="column">
            {groupHead('missing', t.toAdd, missing.length)}
            {group === 'missing' && (
              <Box flexDirection="column" gap={1} paddingLeft={2} paddingTop={1} paddingBottom={1}>
                <Text dimColor>{t.toAddHint}</Text>
                {missing.map(row)}
              </Box>
            )}
          </Box>
        )}
        {asked === '' && <Text dimColor>{t.hint}</Text>}
        {asked === '' && (
          <Box flexDirection="column">
            <Button
              key="suggestions"
              plain
              label={t.suggestions(isOn)}
              onPress={async () => {
                await $.store.set('suggestions', isOn ? 'off' : 'on')
                await update($, isSuggesting, () => !isOn)
                await update($, suggested, () => [])
              }}
            />
            <Button
              key="language"
              plain
              dimColor
              label={t.otherLanguage}
              onPress={() => setLanguage($, spoken === 'fr' ? 'en' : 'fr')}
            />
          </Box>
        )}
      </Box>
    )
  })
}
