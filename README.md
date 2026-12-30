# skills-tab

**English** · [Français](README.fr.md)

You installed dozens of Claude Code skills. You use the same five, because nobody remembers the names of the rest. And when you do ask for one, you can't tell whether Claude used it.

![A wall of 77 skill names. Someone types "this page jumps while it loads": every name goes dark except fix-layout-shift. Then "merge these two PDFs" lights up pdf, and "the button doesn't work" lights up systematic-debugging.](docs/hero-en.gif)

skills-tab shows which skills are at work, suggests the right one while you type, and points to the ones you're missing.

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

## See what Claude is really using

![Someone asks Claude to use the frontend-design skill. The line above the prompt says "Skills in use: frontend-design", and the tab shows that Claude called it, that it weighs about 2.3k tokens, or 4% of the conversation. A click on "Ask Claude what it applied" writes the question in the prompt.](docs/use-en.gif)

A line above the prompt names the skills in use, in green while Claude works. Type `/skills-tab` for the details of each one:

- who called it, you or Claude, and how many messages ago
- its weight: how much text Claude read from it, and its share of the conversation
- which of its files Claude opened

If you name a skill and Claude answers without loading it, you are told, with a button to call it yourself.

These are facts, not guesses, but they have a limit: a loaded skill was read, not necessarily followed. **Ask Claude what it applied** puts that question in the chat for you.

## Get the right one while you type

![Typing "the button doesn't work" in Claude Code. The systematic-debugging skill comes up above the prompt, and a click puts it in front of the request.](docs/suggest-en.gif)

One click puts the skill in front of your request. You get two suggestions at most, and none when nothing fits. **ignore** hides a skill until the end of the session.

When none of your skills fits but one you don't have would, that one comes up, marked *not installed*.

It matches keywords on your machine, so it is instant and costs no tokens.

## Browse them all

![The tab opens beside the chat. The "Code, fix, verify" group unfolds, the systematic-debugging skill shows an example, and Put in chat writes its name in the prompt.](docs/tab-en.gif)

Your skills are grouped by what you want to get done, each explained in one sentence, with an example of what to ask. Some never start by themselves, and the tab tells you which.

Search by need rather than by name: `bug`, `pdf`, `payments`. The search also covers the plugin marketplaces your Claude Code already knows. For a skill you don't have, a button puts the install command in the chat. Nothing is installed until you send it.

## Skills worth meeting

skills-tab explains 82 skills. If your tab looks empty, these are good places to start:

| When you think | Try | From |
| --- | --- | --- |
| “This screen is ugly” | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| “My landing page looks AI-made” | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) |
| “This menu needs to feel better” | `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| “This page jumps while it loads” | `fix-layout-shift` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| “What if the name is 60 characters long?” | `break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| “Why does this keep crashing?” | `systematic-debugging` | [obra/superpowers](https://github.com/obra/superpowers) |
| “Let's think before we code” | `brainstorming` | [obra/superpowers](https://github.com/obra/superpowers) |
| “This React page is slow” | `react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) |
| “What are people saying on X?” | `agent-reach` | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) |

A skill tells Claude what to do on your machine, so read it before you install it.

## Install

In a terminal session of Claude Code, run the line below, answer `y` to add the marketplace, then pick a scope. The user scope covers every project.

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

From a shell:

```
claude plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `mrdegenwolf/skills-tab`, and **Add plugin**.

The plugin starts in English. `/skills-tab fr` switches to French and `/skills-tab en` back. To turn suggestions off for good, click **Suggestions while I type** at the bottom of the tab.

## What it does with your text

What you type is compared with a list of keywords on your machine. It is not saved, sent anywhere, or passed to a model. To count what a skill weighs, the plugin reads the conversation where it is, on your machine too.

There is one exception. From a phone or the web (Remote Control), the plugin can't see your message before you send it. When a skill matches, it adds a short note to that message, asking Claude to name the skill at the end of its reply if it is useful. That happens at most once per skill and per session, and turning suggestions off stops it.

## Add a skill

The tab lists only the skills you have. A skill it doesn't know shows under **Other** with its own description, and is not suggested. To add it, write an entry in [`hooks/catalogue.ts`](hooks/catalogue.ts) and open a pull request:

```ts
'my-skill': {
  group: 'code',
  en: { does: 'What it does, in one short sentence', say: 'a request that calls for it' },
  fr: { does: 'Ce qu’il fait, en une phrase courte', say: 'une demande qui l’appelle' },
  source: 'emil', // where to get it, if it is in SOURCES
  words: ['keyword', 'another keyword'],
},
```

Then run the checks. One of them makes sure that each example brings up its own skill.

```
claude plugin validate .
claude plugin test .
```

## Good to know

- Weights are estimates, at four characters to a token. Skills loaded by a subagent count too, although its conversation is separate from yours.
- Tested in a real terminal with Claude Code 2.1.358 on macOS. The desktop app, VS Code and mobile are only covered by simulated tests.
- The tab needs a terminal at least 110 columns wide to sit beside the chat. In a narrower one it opens above the prompt.
- It uses Claude Code's plugin interface for hooks modules, which is in early access and may change between versions.

## Support the project

skills-tab is free and stays free. A star on this repository helps other people find it.

If you want to go further, I also make [$WOLF, The White Wolf](https://bankr.bot/launches/0x73ac2806c40ab4741ea7a35b7328aca957755ba3), a memecoin on Base. I created it and I receive its trading fees, so trading it supports my work. It gives you nothing more in the plugin, it is not an investment, and you can lose everything you put in. Other tokens use the same name, so check the address:

```
0x73ac2806c40ab4741ea7a35b7328aca957755ba3
```

## License

[MIT](LICENSE)
