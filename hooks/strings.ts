import type { Language, Use } from '../types'
import type { Group } from './catalogue'

type Strings = {
  title: string
  opened: string
  noPlace: string
  groups: Record<Group, string>
  search: string
  searchExample: string
  searchSubmit: string
  found: (count: number, search: string) => string
  nothing: (search: string) => string
  example: (say: string) => string
  manual: string
  use: string
  typeIt: (name: string) => string
  hint: string
  suggestions: (isOn: boolean) => string
  otherLanguage: string
  session: string
  noneUsed: string
  total: (skills: number, tokens: string, share: number | undefined) => string
  when: (isWorking: boolean, messagesAgo: number) => string
  use1: (use: Use, tokens: string, share: number | undefined) => string
  filesOf: (files: string) => string
  ask: string
  question: (name: string) => string
  skipped: (name: string) => string
  using: (names: string) => string
  usedSoFar: (names: string) => string
  toAdd: string
  toAddHint: string
  notInstalled: string
  see: string
  install: string
  copied: (command: string) => string
  offers: string
  // The app's panel.
  viewSession: string
  viewMine: (size: number) => string
  viewAdd: (size: number) => string
  isMissing: (name: string) => string
  installIt: string
  installShort: string
  useShort: string
  notNow: string
  weight: string
  weightText: (tokens: string, share: number | undefined) => string
  calledBy: (by: Use['by']) => string
  emptyTitle: string
  emptyHint: string
  someOfYours: string
  noneOfYours: (search: string) => string
  lookInAdd: string
  // Put in the chat for the person to send: apps don't run /plugin.
  askInstall: (command: string) => string
  // Read by Claude: see `prompt.submit` in register.tsx.
  missingNote: (name: string, command: string) => string
  ignore: string
  // Read by Claude, not by the person: see `prompt.submit` in register.tsx.
  mention: (skills: string) => string
}

const percent = (share: number, language: Language) => {
  const gap = language === 'fr' ? ' ' : ''

  return share < 1 ? `< 1${gap}%` : `${Math.round(share)}${gap}%`
}

export const count = (tokens: number, language: Language) =>
  tokens < 1000
    ? String(tokens)
    : `${(tokens / 1000).toFixed(1).replace('.', language === 'fr' ? ',' : '.')}k`

export const STRINGS: Record<Language, Strings> = {
  en: {
    title: 'skill issue',
    opened: 'Tab opened.',
    noPlace:
      'If no tab opened beside the chat, this session has nowhere to draw it. When the app drives another computer, that computer needs a recent Claude Code: update it, then restart its Remote Control. /skill-issue all lists every skill here.',
    groups: {
      design: 'Design an interface',
      critique: 'Critique an interface',
      animate: 'Animate',
      plan: 'Plan and run a project',
      code: 'Code, fix, verify',
      documents: 'Documents and data',
      web: 'Web and computer',
      video: 'Video',
      claude: 'Set up Claude',
      other: 'Other',
    },
    search: 'Search',
    searchExample: 'animate, bug, pdf, tweet',
    searchSubmit: 'search',
    found: (count, search) => `${count} for “${search}”`,
    nothing: search =>
      `Nothing for “${search}”. Try a single word, or clear the field to see the list again.`,
    example: say => `Example: “${say}”`,
    manual: 'Claude never starts it by itself: you have to call it.',
    use: 'Put in chat',
    typeIt: name => `Type /${name} in the chat to run it`,
    hint: 'No need to remember names: say what you want and Claude picks the skill.',
    suggestions: isOn => `Suggestions while I type: ${isOn ? 'on' : 'off'}`,
    otherLanguage: 'Passer en français',
    session: 'Used in this session',
    noneUsed: 'None yet. A skill shows here as soon as Claude loads it.',
    total: (skills, tokens, share) =>
      `${skills} ${skills === 1 ? 'skill' : 'skills'}, about ${tokens} tokens${share === undefined ? '' : `, ${percent(share, 'en')} of the conversation`}`,
    when: (isWorking, ago) =>
      ago > 0 ? `${ago} ${ago === 1 ? 'message' : 'messages'} ago` : isWorking ? 'in use now' : 'last message',
    use1: (use, tokens, share) =>
      [
        use.by === 'you' ? 'You called it' : 'Claude called it',
        `about ${tokens} tokens${share === undefined ? '' : ` (${percent(share, 'en')})`}`,
        ...(use.files.length > 0
          ? [`${use.files.length} of its files read`]
          : []),
      ].join(', '),
    filesOf: files => `Files: ${files}`,
    ask: 'Ask Claude what it applied',
    question: name =>
      `What did you apply from the ${name} skill in this session, and what did you leave out? Point to the exact places.`,
    skipped: name => `You named ${name}, but Claude did not load it.`,
    using: names => `Skills in use: ${names}`,
    usedSoFar: names => `Skills used: ${names}`,
    toAdd: 'Not installed yet',
    toAddHint: 'Skills this plugin knows and you don’t have. Read one before you add it.',
    notInstalled: 'not installed',
    see: 'See it on GitHub',
    install: 'Put the install command in chat',
    copied: command => `Your message is still in the chat, so the command was copied instead: ${command}`,
    offers: 'From your plugin marketplaces',
    viewSession: 'This session',
    viewMine: size => `My skills ${size}`,
    viewAdd: size => `Add more ${size}`,
    isMissing: name => `${name} isn’t installed`,
    installIt: 'Install it',
    installShort: 'Install',
    useShort: 'Use',
    notNow: 'Not now',
    weight: 'Weight',
    weightText: (tokens, share) =>
      `${tokens} tokens${share === undefined ? '' : `, ${percent(share, 'en')} of the conversation`}`,
    calledBy: by => (by === 'you' ? 'You called it' : 'Claude called it'),
    emptyTitle: 'No skill used yet',
    emptyHint: 'When Claude loads one, it shows here, with how much of it was read.',
    someOfYours: 'Some of yours to try',
    noneOfYours: search => `None of your skills matches “${search}”.`,
    lookInAdd: 'Look in the ones to add',
    askInstall: command =>
      `Install this Claude Code plugin for me by running: ${command}\nIf “claude” is not found, use the program named by the CLAUDE_CODE_EXECPATH environment variable. Then tell me to open a new session.`,
    missingNote: (name, command) =>
      `The user named the ${name} skill, which is not installed here. It comes with a plugin they can add with: ${command}. Say so in one sentence and offer to install it; do not install it unless they agree. Then do your best with the request.`,
    ignore: 'ignore',
    mention: skills =>
      `The user's skill issue extension, which helps them remember their skills, matched these by keyword: ${skills}. ` +
      'If one of them is truly useful for this request, end your reply with a single line: “Useful skill: /name, what it does”. Otherwise do not mention them.',
  },
  fr: {
    title: 'skill issue',
    opened: 'Onglet ouvert.',
    noPlace:
      'Si aucun onglet ne s’est ouvert à côté du chat, cette session n’a pas d’endroit où le dessiner. Quand l’app pilote un autre ordinateur, celui-ci doit avoir un Claude Code récent : mets-le à jour, puis redémarre son Remote Control. /skill-issue all donne la liste complète ici.',
    groups: {
      design: 'Dessiner une interface',
      critique: 'Critiquer une interface',
      animate: 'Animer',
      plan: 'Cadrer et mener un projet',
      code: 'Coder, corriger, vérifier',
      documents: 'Documents et données',
      web: 'Web et ordinateur',
      video: 'Vidéo',
      claude: 'Régler Claude',
      other: 'Autres',
    },
    search: 'Chercher ',
    searchExample: 'animer, bug, pdf, tweet',
    searchSubmit: 'chercher',
    found: (count, search) => `${count} pour « ${search} »`,
    nothing: search =>
      `Rien pour « ${search} ». Essaie un seul mot, ou efface pour revoir la liste.`,
    example: say => `Exemple : « ${say} »`,
    manual: 'Claude ne le lance pas seul, il faut l’appeler.',
    use: 'Mettre dans le chat',
    typeIt: name => `Écris /${name} dans le chat pour le lancer`,
    hint: 'Pas besoin de retenir les noms : décris ce que tu veux, Claude choisit le skill.',
    suggestions: isOn => `Suggestions pendant que j’écris : ${isOn ? 'oui' : 'non'}`,
    otherLanguage: 'Switch to English',
    session: 'Utilisés dans cette session',
    noneUsed: 'Aucun pour l’instant. Un skill s’affiche ici dès que Claude le charge.',
    total: (skills, tokens, share) =>
      `${skills} ${skills === 1 ? 'skill' : 'skills'}, environ ${tokens} tokens${share === undefined ? '' : `, ${percent(share, 'fr')} de la conversation`}`,
    when: (isWorking, ago) =>
      ago > 0 ? `il y a ${ago} ${ago === 1 ? 'message' : 'messages'}` : isWorking ? 'en cours' : 'dernier message',
    use1: (use, tokens, share) =>
      [
        use.by === 'you' ? 'Appelé par toi' : 'Appelé par Claude',
        `environ ${tokens} tokens${share === undefined ? '' : ` (${percent(share, 'fr')})`}`,
        ...(use.files.length > 0
          ? [`${use.files.length} ${use.files.length === 1 ? 'fichier lu' : 'fichiers lus'}`]
          : []),
      ].join(', '),
    filesOf: files => `Fichiers : ${files}`,
    ask: 'Demander à Claude ce qu’il en a fait',
    question: name =>
      `Qu’as-tu appliqué du skill ${name} dans cette session, et qu’as-tu laissé de côté ? Montre les endroits exacts.`,
    skipped: name => `Tu as cité ${name}, mais Claude ne l’a pas chargé.`,
    using: names => `Skills en cours : ${names}`,
    usedSoFar: names => `Skills utilisés : ${names}`,
    toAdd: 'Pas encore installés',
    toAddHint: 'Des skills que cette extension connaît et que tu n’as pas. Lis-les avant de les ajouter.',
    notInstalled: 'pas installé',
    see: 'Voir sur GitHub',
    install: 'Mettre la commande d’installation dans le chat',
    copied: command => `Ton message est resté dans le chat, la commande a donc été copiée : ${command}`,
    offers: 'Dans tes sources de plugins',
    viewSession: 'Cette session',
    viewMine: size => `Mes skills ${size}`,
    viewAdd: size => `À ajouter ${size}`,
    isMissing: name => `${name} n’est pas installé`,
    installIt: 'L’installer',
    installShort: 'Installer',
    useShort: 'Utiliser',
    notNow: 'Plus tard',
    weight: 'Poids',
    weightText: (tokens, share) =>
      `${tokens} tokens${share === undefined ? '' : `, ${percent(share, 'fr')} de la conversation`}`,
    calledBy: by => (by === 'you' ? 'Appelé par toi' : 'Appelé par Claude'),
    emptyTitle: 'Aucun skill utilisé pour l’instant',
    emptyHint: 'Dès que Claude en charge un, il s’affiche ici, avec la quantité lue.',
    someOfYours: 'Quelques-uns des tiens à essayer',
    noneOfYours: search => `Aucun de tes skills ne correspond à « ${search} ».`,
    lookInAdd: 'Chercher dans ceux à ajouter',
    askInstall: command =>
      `Installe ce plugin Claude Code pour moi en lançant : ${command}\nSi « claude » est introuvable, utilise le programme indiqué par la variable d’environnement CLAUDE_CODE_EXECPATH. Puis dis-moi d’ouvrir une nouvelle session.`,
    missingNote: (name, command) =>
      `L'utilisateur a cité le skill ${name}, qui n'est pas installé ici. Il vient d'un plugin qui s'ajoute avec : ${command}. Dis-le en une phrase et propose de l'installer ; ne l'installe pas sans son accord. Puis fais au mieux avec sa demande.`,
    ignore: 'ignorer',
    mention: skills =>
      `L'extension skill issue de l'utilisateur, qui l'aide à retenir ses skills, a repéré par mots-clés : ${skills}. ` +
      "Si l'un d'eux est vraiment utile à cette demande, termine ta réponse par une seule ligne en français : « Skill utile : /nom, ce qu'il fait ». Sinon, n'en parle pas.",
  },
}
