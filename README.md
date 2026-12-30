# skills-tab

**English** · [Français](README.fr.md)

You installed dozens of Claude Code skills and can't remember what half of them are called. This plugin suggests the right one while you type, and adds a tab that explains each of them in one sentence.

![Typing "there are too many animations on this page". Two skills come up above the prompt, and a click on /remove-animations puts it in front of the request.](docs/suggest-en.gif)

## Install

In a terminal session of Claude Code:

```
/plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

Answer `y` to add the marketplace, then pick a scope. The user scope makes it available in every project.

From a shell:

```
claude plugin install skills-tab --marketplace mrdegenwolf/skills-tab
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `mrdegenwolf/skills-tab`, and **Add plugin**.

## The tab

Type `/skills-tab`.

![The tab opens beside the chat. The Animate group unfolds, the choreograph skill shows an example, and Put in chat writes /choreograph in the prompt.](docs/tab-en.gif)

- Your installed skills are grouped by what you want to do: design an interface, fix code, handle documents, and so on.
- Click a skill for an example of what to ask. **Put in chat** writes its name in the prompt and keeps what you had typed.
- Search by need rather than by name: `bug`, `pdf`, `tweet`.
- The entry tells you when Claude never starts a skill by itself and you have to call it.

`/skills-tab fr` switches to French, `/skills-tab en` back to English. At first the plugin follows your system's language.

## The suggestions

- At most two at a time, and none when nothing matches.
- **ignore** hides a skill until the end of the session.
- To turn them off for good, click **Suggestions while I type** at the bottom of the tab.

## What it does with your text

What you type is compared with a list of keywords on your machine. It is not saved, sent anywhere, or passed to a model, so suggestions cost no tokens.

There is one exception. From a phone or the web (Remote Control), the plugin can't see your message before you send it. When a skill matches, it adds a short note to that message, asking Claude to name the skill at the end of its reply if it is useful. That happens at most once per skill and per session, and turning suggestions off stops it.

## Add a skill

The plugin describes 79 skills, including the ones from [superpowers](https://github.com/obra/superpowers), [Emil Kowalski](https://github.com/emilkowalski/skills), [Vercel](https://github.com/vercel-labs/agent-skills) and [impeccable](https://github.com/pbakaus/impeccable). It only describes them: it installs none, and the tab lists only the ones you have.

A skill it doesn't know shows under **Other** with its own description, and is not suggested. To add it, write an entry in [`hooks/catalogue.ts`](hooks/catalogue.ts) and open a pull request:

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
