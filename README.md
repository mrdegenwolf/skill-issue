# skill issue

**English** · [Français](README.fr.md)

You installed dozens of Claude Code skills. You use the same five, because nobody remembers the names of the rest, or when to use them. And when you do ask for one, you can't tell whether Claude used it.

That's a skill issue.

![A wall of 77 skill names. Someone types "this page jumps while it loads": every name goes dark except fix-layout-shift. Then "merge these two PDFs" lights up pdf, and "the button doesn't work" lights up systematic-debugging.](docs/hero-en.gif)

This plugin fixes it. It suggests the right skill while you type, shows which ones Claude is really using, and points to the ones you're missing.

```
/plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

## Get the right one while you type

![Typing "the button doesn't work" in Claude Code. The systematic-debugging skill comes up above the prompt, and a click puts it in front of the request.](docs/suggest-en.gif)

One click puts the skill in front of your request. You get two suggestions at most, and none when nothing fits. **ignore** hides a skill until the end of the session.

When none of your skills fits but one you don't have would, that one comes up, marked *not installed*.

It matches keywords on your machine, so it is instant and costs no tokens.

## See what Claude is really using

![Someone asks Claude to use the frontend-design skill. The line above the prompt says "Skills in use: frontend-design", and the tab shows that Claude called it, that it weighs about 2.3k tokens, or 4% of the conversation. A click on "Ask Claude what it applied" writes the question in the prompt.](docs/use-en.gif)

A line above the prompt names the skills in use, in green while Claude works. Type `/skill-issue` for the details of each one:

- who called it, you or Claude, and how many messages ago
- its weight: how much text Claude read from it, and its share of the conversation
- which of its files Claude opened

If you name a skill and Claude answers without loading it, you are told, with a button to call it yourself. If the skill isn't installed, you get a button to add it.

These are facts, not guesses, but they have a limit: a loaded skill was read, not necessarily followed. **Ask Claude what it applied** puts that question in the chat for you.

## Browse them all

![The tab opens beside the chat. The "Code, fix, verify" group unfolds, the systematic-debugging skill shows an example, and Put in chat writes its name in the prompt.](docs/tab-en.gif)

Your skills are grouped by what you want to get done, each explained in one sentence, with an example of what to ask. Some never start by themselves, and the tab tells you which.

In the Claude app, the groups stand on the left and the list on the right, with the skill that fits your message on top.

Search by need rather than by name: `bug`, `pdf`, `payments`. The search also covers the plugin marketplaces your Claude Code already knows. For a skill you don't have, a button puts the install command in the chat. Nothing is installed until you send it.

## Skills worth meeting

skill issue explains 83 skills. If your tab looks empty, these are good places to start:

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
/plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

From a shell:

```
claude plugin install skill-issue --marketplace mrdegenwolf/skill-issue
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `mrdegenwolf/skill-issue`, and **Add plugin**.

The plugin starts in English. `/skill-issue fr` switches to French and `/skill-issue en` back. To turn suggestions off for good, click **Suggestions while I type** at the bottom of the tab.

## What it does with your text

What you type is compared with a list of keywords on your machine. It is not saved, sent anywhere, or passed to a model. To show what a session used when you resume it, the plugin keeps the names, sizes and file names of its skills for your last 20 sessions, on your machine too. It never keeps what you or Claude wrote.

In two cases it adds a short note for Claude to your message, at most once per skill and per session. Turning suggestions off stops both.

- You name a skill that isn't installed: the note tells Claude which command adds it, and to ask you first.
- You write from a phone or the web (Remote Control), where the plugin can't see your message before you send it: the note asks Claude to name the skill that fits at the end of its reply, if it is useful.

## Why Claude Code warns you at install

Claude Code says this plugin can approve or change what Claude does, because it listens to the tools Claude runs. It does so to see which skills are loaded and which of their files are read. It approves, blocks and changes none of these actions, and makes no network request. Its only change to a message is the notes described above. The code is short: [`hooks/register.tsx`](hooks/register.tsx) holds every hook.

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
- Tested in a real terminal with Claude Code 2.1.358 on macOS, and opened in the Claude app on Windows. VS Code and mobile are only covered by simulated tests.
- Over Remote Control (the Claude app driving another computer), the tab needs a recent Claude Code on that computer. Without it, `/skill-issue` answers in the chat with the skills used in the session.
- The tab needs a terminal at least 110 columns wide to sit beside the chat. In a narrower one it opens above the prompt.
- It uses Claude Code's plugin interface for hooks modules, which is in early access and may change between versions.

## License

[MIT](LICENSE)
