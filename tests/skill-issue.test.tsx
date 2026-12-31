import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { CATALOGUE } from '../hooks/catalogue'

const PANE = {
  plugin: 'skill-issue',
  component: 'Pane',
  requestId: 'skill-issue',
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
  plugin: 'skill-issue',
  component: 'AbovePrompt',
  requestId: 'skill-issue',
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
  { name: 'skill-issue', description: 'this one', source: 'plugin' },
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

  for (const surface of ['terminal'] as const) {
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
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'group:other' })
  expect(await ui.find({ type: 'Text', text: /A brand new skill/ })).toBeDefined()
  expect(await ui.find({ key: 'skill:clear' })).toBe(undefined)
  expect(await ui.find({ key: 'skill:skill-issue' })).toBe(undefined)
  await ui.press({ key: 'group:documents' })
  expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBeDefined()
  expect(await ui.find({ key: 'skill:other-plugin:pdf' })).toBe(undefined)
  await ui.unmount()
})

test('the tab is in English first; search ignores accents, and the language switch is kept', async ($, on) => {
  mock.store(on)
  on('command.list', () => ({ value: [...FEW] }))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ key: 'group:animate' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Used in this session/ })).toBeDefined()
  await ui.press({ key: 'language' })
  expect(await ui.find({ type: 'Text', text: /Animer/ })).toBeDefined()
  await ui.input({ key: 'search', text: 'zero' })
  expect(await ui.find({ key: 'skill:animate' })).toBeDefined()
  expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBe(undefined)
  await ui.input({ key: 'search', text: 'zzz' })
  expect(await ui.find({ type: 'Text', text: /Rien pour/ })).toBeDefined()
  await ui.unmount()
})

// The engine beneath, for a session with turns.
const engine = (on: On, commands: readonly object[], hasStore = true) => {
  const status: (string | undefined)[] = []
  if (hasStore) mock.store(on)
  on('session.id', () => ({ value: 'one' }))
  on('command.list', () => ({ value: [...commands] }) as never)
  on('ui.status', (_, e) => {
    status.push(e.text)

    return { value: undefined } as never
  })
  on('session.surface', () => ({ value: null }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000, tokens: 20000 }, rateLimits: [] } }) as never)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: {}, text: 'y'.repeat(4000) }) as never)

  return status
}

test('the tab shows what was used, by whom, how much and when', async ($, on) => {
  const status = engine(on, FEW)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /None yet/ })).toBeDefined()

  await $.turn.start({ text: 'animate the menu', turnId: '1' })
  await $.tool.call({ tool: 'Skill', skill: 'animate' })
  await $.skill.prompt({ skill: 'animate', text: 'x'.repeat(8000) })
  await $.tool.call({ tool: 'Read', file_path: '/home/me/.claude/skills/animate/springs.md' })
  expect(status.at(-1)).toBe('Skills in use: animate')
  expect(await ui.find({ type: 'Text', text: /in use now/ })).toBeDefined()
  await $.turn.complete({ text: 'done', answer: 'done', turnId: '1', reason: 'answer' } as never)
  expect(status.at(-1)).toBe('Skills used: animate')

  // Typed as /name: loaded before its message starts.
  await $.skill.prompt({ skill: 'anthropic-skills:pdf', text: 'x'.repeat(400) })
  await $.turn.start({ text: '/pdf', turnId: '2' })
  expect(status.at(-1)).toBe('Skills used: animate, pdf')
  expect(await ui.find({ type: 'Text', text: /Claude called it, about 3.0k tokens \(15%\), 1 of its files read/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /You called it, about 100 tokens \(< 1%\)/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /1 message ago/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /2 skills, about 3.1k tokens, 16% of the conversation/ })).toBeDefined()
  await ui.press({ key: 'used:animate' })
  expect(await ui.find({ type: 'Text', text: /springs.md/ })).toBeDefined()
  await ui.unmount()
})

test('files are recognised on Windows too', async ($, on) => {
  engine(on, FEW)
  await $.turn.start({ text: 'animate the menu', turnId: '1' })
  await $.skill.prompt({ skill: 'animate', text: 'x'.repeat(4000) })
  const folder = 'C:\\Users\\Jo Doe\\.claude\\skills\\animate'
  await $.tool.call({ tool: 'Read', file_path: `${folder}\\springs.md` })
  await $.tool.call({ tool: 'PowerShell', command: `Get-Content "${folder}\\guides\\exits.md"` } as never)
  await $.tool.call({ tool: 'PowerShell', command: `Remove-Item "${folder}\\old.md"` } as never)
  await $.tool.call({ tool: 'Bash', command: 'cat ~/.claude/skills/animate/curves.md' })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /3 of its files read/ })).toBeDefined()
  await ui.press({ key: 'used:animate' })
  expect(await ui.find({ type: 'Text', text: /springs\.md, guides\/exits\.md, curves\.md/ })).toBeDefined()
  await ui.unmount()
})

test('the line above the prompt says what is in use, then what was', async ($, on) => {
  engine(on, FEW)
  const ui = async () => {
    const band = await $.ui.mount({ ...BAND, surface: 'terminal' }).catch(() => undefined)
    const text = (await band?.find({ key: 'line' }))?.text
    await band?.unmount()

    return text
  }
  expect(await ui()).toBe(undefined)
  await $.turn.start({ text: 'animate the menu', turnId: '1' })
  await $.skill.prompt({ skill: 'animate', text: 'x' })
  expect(await ui()).toMatch(/Skills in use: animate/)
  await $.turn.complete({ text: 'done', answer: 'done', turnId: '1', reason: 'answer' } as never)
  expect(await ui()).toMatch(/Skills used: animate/)
})

test('a session picked up again keeps its skills, and nothing that was written', async ($, on) => {
  const saved = new Map<string, unknown>()
  engine(on, FEW, false)
  on('store.get', (_, e) => ({ value: saved.get(e.key) }) as never)
  on('store.set', (_, e) => {
    saved.set(e.key, e.value)

    return { value: undefined } as never
  })
  on('command.register', () => ({ value: { command: 'skill-issue' } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  saved.set('sessions', [
    'left by another version',
    { id: 'one', message: 4, used: [{ name: 'animate', by: 'claude', loads: 1, characters: 12000, files: ['springs.md'], message: 3 }] },
  ])
  await $.session.start({ cwd: '/', surface: null, isInteractive: false })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Claude called it, about 3.0k tokens, 1 of its files read/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /1 message ago/ })).toBeDefined()
  await ui.unmount()

  await $.turn.start({ text: 'a secret request', turnId: '1' })
  await $.skill.prompt({ skill: 'anthropic-skills:pdf', text: 'secret text of the skill' })
  await $.turn.complete({ text: 'a secret answer', answer: 'a secret answer', turnId: '1', reason: 'answer' } as never)
  const kept = JSON.stringify(saved.get('sessions'))
  expect(kept).toMatch(/"pdf"/)
  expect(kept).not.toMatch(/secret/)
})

test('with nowhere to draw, the command answers briefly, and in full on request', async ($, on) => {
  engine(on, FEW)
  on('env.get', () => ({ value: undefined }))
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no-surface' } }))
  on('ui.panes', () => ({ value: [] }))
  on('clock.sleep', () => ({ value: undefined }) as never)
  const run = async (args: string) =>
    (await $.command.run({ command: 'skill-issue', args } as never)) as { text: string }
  expect((await run('')).text).toMatch(/None yet[^]*nowhere to draw/)
  expect((await run('')).text).not.toMatch(/animate:/)
  expect((await run('all')).text).toMatch(/animate: Builds an animation/)
})

const APPS = ['desktop', 'vscode', 'mobile'] as const

test('an app that places the tab late still says it opened', async ($, on) => {
  engine(on, FEW)
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no-surface' } }))
  let asked = 0
  on('ui.panes', () => ({ value: (asked += 1) < 3 ? [] : [{ id: 'skill-issue', isPlaced: true }] }) as never)
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('env.get', () => ({ value: undefined }))
  const { text } = (await $.command.run({ command: 'skill-issue', args: '' } as never)) as { text: string }
  expect(text).toBe('Tab opened.')
})

test('the app panel finds a skill by group, by search, and among those to add', async ($, on) => {
  engine(on, FEW)
  on('env.get', () => ({ value: undefined }))
  const filled: string[] = []
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: 0 }
  })
  for (const surface of APPS) {
    for (const bodyColumns of [135, 60]) {
      const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, bodyColumns }, surface })
      const pick = (to: string) =>
        bodyColumns === 135 ? ui.press({ key: `group:${to}` }) : ui.select({ key: 'place', value: to || 'all' })
      await pick('')
      expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBeDefined()
      await pick('animate')
      expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBe(undefined)
      await ui.press({ key: 'quick:animate' })
      expect(filled.pop()).toBe('/animate ')
      await ui.press({ key: 'skill:animate' })
      expect(await ui.find({ type: 'Text', text: /Example: “animate the opening of this menu”/ })).toBeDefined()
      await ui.press({ key: 'act:animate' })
      expect(filled.pop()).toBe('/animate ')
      await ui.press({ key: 'skill:animate' })

      await pick('missing')
      expect(await ui.find({ key: 'skill:animate' })).toBe(undefined)
      await ui.press({ key: 'quick:impeccable' })
      expect(filled.pop()).toMatch(/running: claude plugin install impeccable --marketplace pbakaus\/impeccable/)

      await ui.input({ key: 'search', text: 'pdf' })
      expect(await ui.find({ key: 'skill:anthropic-skills:pdf' })).toBeDefined()
      await ui.input({ key: 'search', text: 'crash' })
      expect(await ui.find({ key: 'skill:systematic-debugging' })).toBeDefined()
      await ui.input({ key: 'search', text: 'zzz' })
      expect(await ui.find({ type: 'Text', text: /Nothing for “zzz”/ })).toBeDefined()
      await ui.input({ key: 'search', text: '' })
      await pick('')
      await ui.unmount()
    }
  }
})

test('the app panel follows a skill while Claude uses it', async ($, on) => {
  engine(on, FEW)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'view:session' })
  expect(await ui.find({ type: 'Text', text: /No skill used yet/ })).toBeDefined()
  await $.turn.start({ text: 'animate the menu', turnId: '1' })
  await $.tool.call({ tool: 'Skill', skill: 'animate' })
  await $.skill.prompt({ skill: 'animate', text: 'x'.repeat(8000) })
  expect(await ui.find({ type: 'Text', text: /in use now/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Claude called it/ })).toBeDefined()
  await $.turn.complete({ text: 'done', answer: 'done', turnId: '1', reason: 'answer' } as never)
  expect(await ui.find({ type: 'Text', text: /last message/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /2.0k tokens, 10% of the conversation/ })).toBeDefined()
  await ui.unmount()
})

test('a skill the message names but that is not installed can be added', async ($, on) => {
  engine(on, FEW)
  on('env.get', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  const filled: string[] = []
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: 0 }
  })
  on('prompt.submit', (_, e) => ({ text: e.text, context: e.context }))
  const text = 'Use the frontend-design skill and tell me which palettes to avoid'
  const send = () => $.prompt.submit({ text, wait: false, origin: { kind: 'sdk' } } as never)
  const first = await send()
  expect(first.context?.[0]).toMatch(/frontend-design skill, which is not installed.*claude plugin install frontend-design@claude-plugins-official/)
  expect((await send()).context).toBe(undefined)

  await $.turn.start({ text, turnId: '1' })
  await $.turn.complete({ text: 'done', answer: 'done', turnId: '1', reason: 'answer' } as never)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /For your message/ })).toBeDefined()
  await ui.press({ key: 'fit:frontend-design' })
  expect(filled.pop()).toMatch(/frontend-design@claude-plugins-official/)
  await ui.press({ key: 'view:session' })
  expect(await ui.find({ type: 'Text', text: /frontend-design isn’t installed/ })).toBeDefined()
  await ui.press({ key: 'absent:frontend-design' })
  expect(filled.pop()).toMatch(/claude plugin install frontend-design@claude-plugins-official/)
  await ui.press({ key: 'later:frontend-design' })
  expect(await ui.find({ key: 'absent:frontend-design' })).toBe(undefined)
  await ui.unmount()

  await $.turn.start({ text, turnId: '2' })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await band.press({ key: 'absent:frontend-design' })
  expect(filled.pop()).toBe('/plugin install frontend-design@claude-plugins-official')
  await band.unmount()
})

test('a skill the message names and Claude leaves out is pointed at', async ($, on) => {
  const all = [...FEW, { name: 'frontend-design:frontend-design', description: '', source: 'plugin' }]
  engine(on, all)
  const shown = async () => {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' }).catch(() => undefined)
    const row = await ui?.find({ type: 'Text', text: /did not load it/ })
    await ui?.unmount()

    return row?.text
  }
  let turn = 0
  const say = async (text: string, loads?: string) => {
    const turnId = String(++turn)
    await $.turn.start({ text, turnId })
    if (loads) await $.skill.prompt({ skill: loads, text: 'x' })
    await $.turn.complete({ text: 'done', answer: 'done', turnId, reason: 'answer' } as never)
  }
  await say('utilise bien le front end design pour cette page')
  expect(await shown()).toBe('You named frontend-design, but Claude did not load it.')
  await say('animate this and run it')
  expect(await shown()).toBe(undefined)
  await say('do it without the frontend-design skill')
  expect(await shown()).toBe(undefined)
  await say('use the animate skill')
  expect(await shown()).toBe('You named animate, but Claude did not load it.')
  await say('use the frontend-design skill', 'frontend-design:frontend-design')
  expect(await shown()).toBe(undefined)
  await say('use the frontend-design skill again')
  expect(await shown()).toBe(undefined)
})

test('a skill to install comes up only when none of yours fits', async ($, on) => {
  engine(on, FEW)
  on('env.get', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => ({ text: e.text, context: e.context }))
  const first = async (text: string) => {
    const sent = await $.prompt.submit({ text, wait: false, origin: { kind: 'bridge' } } as never)
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' }).catch(() => undefined)
    const key = (await ui?.find({ type: 'Button' }))?.key
    const isMissing = Boolean(await ui?.find({ type: 'Text', text: /not installed/ }))
    await ui?.unmount()

    return [key, isMissing, sent.context?.length ?? 0]
  }
  expect(await first('merge these PDFs')).toEqual(['suggest:anthropic-skills:pdf', false, 1])
  expect(await first('this page jumps while it loads')).toEqual(['suggest:fix-layout-shift', true, 0])
  // Merged into another skill by its author: the new one is offered.
  expect(await first('there are too many animations')).toEqual(['suggest:animate', false, 1])
  expect(await first('this scroll is janky')).toEqual(['suggest:improve-animations', true, 0])
  expect(await first('thanks')).toEqual([undefined, false, 0])
})

test('search also looks in the marketplaces on this machine', async ($, on) => {
  engine(on, FEW)
  // As on Windows, where HOME is often unset.
  on('env.get', (_, e) => ({
    value: e.name === 'USERPROFILE' ? 'C:\\Users\\Jo Doe' : undefined,
  }))
  const paths: string[] = []
  on('fs.read', (_, e) => (paths.push(e.path), {
    value: e.path.endsWith('known_marketplaces.json')
      ? JSON.stringify({ official: { installLocation: '/m' } })
      : JSON.stringify({ plugins: [{ name: 'stripe', description: 'Payments with Stripe', homepage: 'https://stripe.com' }] }),
  }) as never)
  const filled: string[] = []
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: 0 }
  })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.input({ key: 'search', text: 'payments' })
  await ui.press({ key: 'offer:stripe@official' })
  expect(filled).toEqual(['/plugin install stripe@official'])
  expect(paths[0]).toMatch(/C:.Users.Jo Doe\/\.claude\/plugins/)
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
      if (!(await ui?.find({ key: `suggest:${name}` })) && !entry.mergedInto) missed.push(`${name}: ${text}`)
      await ui?.unmount()
    }
  }
  expect(missed).toEqual([])
})
