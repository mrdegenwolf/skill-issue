import { expect, mock, test } from 'claude-code/testing'

import { CATALOGUE } from '../hooks/catalogue'

const PANE = {
  plugin: 'skills-tab',
  component: 'Pane',
  requestId: 'skills-tab',
  props: {
    title: 'Skills',
    isFocused: true,
    bodyColumns: 52,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const BAND = {
  plugin: 'skills-tab',
  component: 'AbovePrompt',
  requestId: 'skills-tab',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const FEW = [
  { name: 'animate', description: 'Build an animation', source: 'user' },
  { name: 'review-animations', description: 'Reviews', source: 'user' },
  { name: 'anthropic-skills:pdf', description: 'PDF', source: 'plugin' },
  { name: 'other-plugin:pdf', description: 'PDF again', source: 'plugin' },
  { name: 'brand-new', description: 'A brand new skill', source: 'user' },
  { name: 'clear', description: 'Clear', source: 'builtin' },
  { name: 'skills-tab', description: 'this one', source: 'plugin' },
] as const

const ALL = Object.keys(CATALOGUE).map(name => ({ name, description: '', source: 'user' }) as const)

test('a group opens, and a skill goes in the chat with what was typed', async ($, on) => {
  const filled: string[] = []
  on('command.list', () => ({ value: [...FEW] }))
  on('prompt.read', () => ({ value: { text: 'the menu', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: 0 }
  })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ key: 'group:animate' })).toBeDefined()
    expect(await ui.find({ key: 'group:video' })).toBe(undefined)
    expect(await ui.find({ key: 'skill:animate' })).toBe(undefined)

    await ui.press({ key: 'group:animate' })
    expect(await ui.find({ type: 'Text', text: /Builds an animation from scratch/ })).toBeDefined()

    await ui.press({ key: 'skill:review-animations' })
    expect(await ui.find({ type: 'Text', text: /you have to call it/ })).toBeDefined()
    await ui.press({ key: 'use:review-animations' })
    expect(filled.pop()).toBe('/review-animations the menu')

    await ui.press({ key: 'skill:review-animations' })
    await ui.press({ key: 'group:animate' })
    expect(await ui.find({ key: 'skill:animate' })).toBe(undefined)
    await ui.unmount()
  }
})

test('unknown skills are listed, commands and doubles are not', async ($, on) => {
  on('command.list', () => ({ value: [...FEW] }))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'group:other' })
  expect(await ui.find({ type: 'Text', text: /A brand new skill/ })).toBeDefined()
  expect(await ui.find({ key: 'skill:clear' })).toBe(undefined)
  expect(await ui.find({ key: 'skill:skills-tab' })).toBe(undefined)
  await ui.press({ key: 'group:documents' })
  expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBeDefined()
  expect(await ui.find({ key: 'skill:other-plugin:pdf' })).toBe(undefined)
  await ui.unmount()
})

test('search ignores accents, and the language switch is kept', async ($, on) => {
  mock.store(on)
  on('command.list', () => ({ value: [...FEW] }))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'language' })
  expect(await ui.find({ type: 'Text', text: /Animer/ })).toBeDefined()
  await ui.input({ key: 'search', text: 'zero' })
  expect(await ui.find({ key: 'skill:animate' })).toBeDefined()
  expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBe(undefined)
  await ui.input({ key: 'search', text: 'zzz' })
  expect(await ui.find({ type: 'Text', text: /Rien pour/ })).toBeDefined()
  await ui.unmount()
})

// A request, and the skill that comes first, or none.
const REQUESTS: [string, string | undefined][] = [
  ['animate the opening of this menu', 'animate'],
  ['there are too many animations, tone it down', 'remove-animations'],
  ["the button doesn't work", 'systematic-debugging'],
  ['merge these two PDFs', 'pdf'],
  ['read this tweet https://x.com/abc/status/1', 'agent-reach'],
  ['this animation is janky', 'animation-performance'],
  ['write this Solidity contract', 'ethereum-wingman'],
  ['improve this page', 'impeccable'],
  ['check the deploy every 5 minutes', 'loop'],
  ['write a plan before you start', 'writing-plans'],
  ['thanks, go on', undefined],
  ['can you show me the file again', undefined],
  ['look at https://example.com/bug-bounty/pdf', undefined],
  ['anime l’ouverture de ce menu', 'animate'],
  ['il y a trop d’animations, allège', 'remove-animations'],
  ['le bouton marche pas', 'systematic-debugging'],
  ['vérifie le déploiement toutes les 5 minutes', 'loop'],
  ['merci, continue', undefined],
  ['le logo en format compatible pour twitter', undefined],
  ['@"/tmp/storyboard.pdf" je suis pas convaincu', undefined],
  ['/animate the menu', undefined],
  ['', undefined],
]

test('each request gets the right skill, or none', async ($, on) => {
  const contexts: (readonly string[] | undefined)[] = []
  on('command.list', () => ({ value: [...ALL] }))
  on('env.get', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => {
    contexts.push(e.context)

    return { text: e.text }
  })
  for (const [text, expected] of REQUESTS) {
    await $.prompt.submit({ text, wait: false, origin: { kind: 'bridge' } } as never)
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' }).catch(() => undefined)
    const first = await ui?.find({ type: 'Button' })
    expect([text, first?.key]).toEqual([text, expected && `suggest:${expected}`])
    await ui?.unmount()
  }
  // Claude is asked to mention a skill once a session.
  expect(contexts[0]?.[0]).toMatch(/\/animate /)
  expect(contexts[13]).toBe(undefined)
  expect(contexts[10]).toBe(undefined)
})

test('every example in the catalogue brings up its own skill or a near one', async ($, on) => {
  on('command.list', () => ({ value: [...ALL] }))
  on('env.get', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const missed: string[] = []
  for (const [name, entry] of Object.entries(CATALOGUE)) {
    if (!entry.words) continue
    for (const text of [entry.en.say, entry.fr.say]) {
      await $.prompt.submit({ text, wait: false, origin: { kind: 'bridge' } } as never)
      const ui = await $.ui.mount({ ...BAND, surface: 'desktop' }).catch(() => undefined)
      if (!(await ui?.find({ key: `suggest:${name}` }))) missed.push(`${name}: ${text}`)
      await ui?.unmount()
    }
  }
  expect(missed).toEqual([])
})
