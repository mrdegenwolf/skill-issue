# skills-tab

**English** · [Français](README.fr.md)

You installed dozens of Claude Code skills. You use the same five, because nobody remembers the names of the rest.

![A wall of 79 skill names. Someone types "there are too many animations on this page": every name goes dark except remove-animations. Then "merge these two PDFs" lights up pdf, and "the button doesn't work" lights up systematic-debugging.](docs/hero-en.gif)

skills-tab remembers them for you. Say what you want in your own words, and the skill that fits comes up before you press Enter.

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

## It speaks up while you type

![Typing "there are too many animations on this page" in Claude Code. Two skills come up above the prompt, and a click on /remove-animations puts it in front of the request.](docs/suggest-en.gif)

One click puts the skill in front of your request. You get two suggestions at most, and none when nothing fits. **ignore** hides a skill until the end of the session.

It matches keywords on your machine, so it is instant and costs no tokens.

## And there's a tab for when you're browsing

![The tab opens beside the chat. The Animate group unfolds, the choreograph skill shows an example, and Put in chat writes /choreograph in the prompt.](docs/tab-en.gif)

Type `/skills-tab`. Your skills are grouped by what you want to get done, each explained in one sentence, with an example of what to ask. Search by need rather than by name: `bug`, `pdf`, `tweet`.

Some skills never start by themselves, and you have to call them. The tab tells you which.

## Skills worth meeting

skills-tab explains 79 skills, but installs none. If your tab looks empty, these are good places to start:

| When you think | Try | From |
| --- | --- | --- |
| “This screen is ugly” | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| “My landing page looks AI-made” | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) |
| “This menu needs to feel better” | `animate`, `emil-design-eng` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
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

It follows your system's language at first. `/skills-tab fr` switches to French and `/skills-tab en` back to English. To turn suggestions off for good, click **Suggestions while I type** at the bottom of the tab.

## What it does with your text

What you type is compared with a list of keywords on your machine. It is not saved, sent anywhere, or passed to a model.

There is one exception. From a phone or the web (Remote Control), the plugin can't see your message before you send it. When a skill matches, it adds a short note to that message, asking Claude to name the skill at the end of its reply if it is useful. That happens at most once per skill and per session, and turning suggestions off stops it.

## Add a skill

The tab lists only the skills you have. A skill it doesn't know shows under **Other** with its own description, and is not suggested. To add it, write an entry in [`hooks/catalogue.ts`](hooks/catalogue.ts) and open a pull request:

```ts
'my-skill': {
  group: 'code',
  en: { does: 'What it does, in one short sentence', say: 'a request that calls for it' },
  fr: { does: 'Ce qu’il fait, en une phrase courte', say: 'une demande qui l’appelle' },
  words: ['keyword', 'another keyword'],
},
```

Then run the checks. One of them makes sure that each example brings up its own skill.

```
claude plugin validate .
claude plugin test .
```

## Good to know

- Tested in a real terminal with Claude Code 2.1.358 on macOS. The desktop app, VS Code and mobile are only covered by simulated tests.
- The tab needs a terminal at least 110 columns wide to sit beside the chat. In a narrower one it opens above the prompt.
- It uses Claude Code's plugin interface for hooks modules, which is in early access and may change between versions.

## License

[MIT](LICENSE)
