import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Language } from '../types'
import { GROUPS } from './catalogue'
import { search, shortName, skillsFrom, suggest } from './skills'
import type { Skill } from './skills'
import { STRINGS } from './strings'

const TAB = 'skills-tab'

const language = atom({ plugin: 'skills-tab', key: 'language' } as const, 'en')
const searched = atom({ plugin: 'skills-tab', key: 'search' } as const, '')
const openGroup = atom({ plugin: 'skills-tab', key: 'openGroup' } as const, '')
const openSkill = atom({ plugin: 'skills-tab', key: 'openSkill' } as const, '')
// The skills suggested above the chat, the ones the person ignored, and the
// ones Claude was already asked to mention in this session.
const suggested = atom({ plugin: 'skills-tab', key: 'suggested' } as const, [])
const ignored = atom({ plugin: 'skills-tab', key: 'ignored' } as const, [])
const mentioned = atom({ plugin: 'skills-tab', key: 'mentioned' } as const, [])
const isSuggesting = atom({ plugin: 'skills-tab', key: 'isSuggesting' } as const, true)

const setLanguage = async ($: EngineInterface, to: Language) => {
  await $.store.set('language', to)
  await update($, language, () => to)
}

const firstLanguage = async ($: EngineInterface): Promise<Language> => {
  const kept = await $.store.get('language')
  if (kept === 'en' || kept === 'fr') return kept
  const locale =
    (await $.env.get('LC_ALL')) || (await $.env.get('LC_MESSAGES')) || (await $.env.get('LANG'))

  return locale?.startsWith('fr') ? 'fr' : 'en'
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

const suggestFor = async ($: EngineInterface, request: string): Promise<Skill[]> => {
  const found = (await read($, isSuggesting))
    ? suggest(await readSkills($), request, await read($, ignored))
    : []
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

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const first = await firstLanguage($)
    await update($, language, () => first)
    const kept = await $.store.get('suggestions')
    await update($, isSuggesting, () => kept !== 'off')
    await $.command.register({
      name: TAB,
      description:
        first === 'fr'
          ? 'Ouvre l’onglet de tes skills, rangés par besoin et expliqués'
          : 'Open the tab of your skills, grouped by need and explained',
      argumentHint: '[en|fr]',
      aliases: ['mes-skills'],
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: 'skills-tab' }, async ($, e) => {
    const asked = e.args.trim()
    if (asked === 'en' || asked === 'fr') await setLanguage($, asked)
    const t = STRINGS[await read($, language)]
    await update($, searched, () => '')
    const { isPlaced } = await $.ui.open({
      id: TAB,
      title: t.title,
      focus: true,
      columns: 56,
      rows: 24,
    })
    if (isPlaced) return { text: t.opened }

    // Nowhere to draw a tab: the list goes in the conversation instead.
    const skills = await readSkills($)
    const lists = GROUPS.flatMap(group => {
      const rows = skills.filter(s => s.group === group).map(s => `  /${s.name}: ${s.does}`)

      return rows.length === 0 ? [] : [[t.groups[group], ...rows].join('\n')]
    })

    return { text: lists.join('\n\n') }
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

  // From a phone or the web (Remote Control) nothing is seen before the message
  // is sent. So Claude is asked to name the skill in its reply, once a session.
  on('prompt.submit', async ($, e, next) => {
    const isRemote =
      e.origin.kind === 'bridge' ||
      (e.origin.kind === 'sdk' &&
        (await $.env.get('CLAUDE_CODE_ENVIRONMENT_KIND')) === 'bridge')
    if (!isRemote || e.isMeta || e.command) return next(e)

    const before = await read($, mentioned)
    const fresh = (await suggestFor($, e.text)).filter(s => !before.includes(s.name))
    if (fresh.length === 0) return next(e)
    await update($, mentioned, names => [...names, ...fresh.map(s => s.name)])
    const list = fresh.map(s => `/${s.name} (${s.does})`).join(', ')
    const note = STRINGS[await read($, language)].mention(list)

    return next({ ...e, context: [...(e.context ?? []), note] })
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const names = await read($, suggested)
    if (e.props.hasSurvey || names.length === 0) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const t = STRINGS[await read($, language)]
    const skills = await readSkills($)

    return (
      <Box flexDirection="column">
        {names.flatMap(name => skills.find(s => s.name === name) ?? []).map(s => (
          <Box gap={1}>
            <Button
              key={`suggest:${s.name}`}
              plain
              label={`/${shortName(s.name)}`}
              onPress={async () => {
                await putInChat($, s.name)
                await update($, suggested, () => [])
              }}
            >
              <Text weight="semibold" color="suggestion">
                /{shortName(s.name)}
              </Text>
            </Button>
            <Box flexShrink={1}>
              <Text wrap="end">{s.does}</Text>
            </Box>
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
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: TAB }, async ($, e) => {
    const { Box, Text, Button, Input } = $.ui.resolve(e)
    const skills = await readSkills($)

    if (e.props.placement === 'widget') {
      return <Text>{skills.length} skills</Text>
    }

    const spoken = await read($, language)
    const t = STRINGS[spoken]
    const asked = (await read($, searched)).trim()
    const group = await read($, openGroup)
    const open = await read($, openSkill)
    const isOn = await read($, isSuggesting)

    const row = (s: Skill) => {
      const isOpen = s.name === open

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
                <Button
                  key={`use:${s.name}`}
                  variant="primary"
                  label={t.use}
                  onPress={() => putInChat($, s.name)}
                />
              </Box>
            )}
          </Box>
        </Box>
      )
    }

    const found = asked === '' ? [] : search(skills, asked, g => t.groups[g])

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
          </Box>
        )}
        {asked === '' && (
          <Box flexDirection="column">
            {GROUPS.map(g => {
              const its = skills.filter(s => s.group === g)
              if (its.length === 0) return null
              const isOpen = g === group

              return (
                <Box flexDirection="column">
                  <Button
                    key={`group:${g}`}
                    plain
                    label={t.groups[g]}
                    onPress={() => update($, openGroup, now => (now === g ? '' : g))}
                  >
                    <Text weight="semibold">
                      {isOpen ? '- ' : '+ '}
                      {t.groups[g]}
                    </Text>
                    <Text dimColor> {String(its.length)}</Text>
                  </Button>
                  {isOpen && (
                    <Box
                      flexDirection="column"
                      gap={1}
                      paddingLeft={2}
                      paddingTop={1}
                      paddingBottom={1}
                    >
                      {its.map(row)}
                    </Box>
                  )}
                </Box>
              )
            })}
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
