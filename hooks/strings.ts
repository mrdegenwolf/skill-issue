import type { Language } from '../types'
import type { Group } from './catalogue'

type Strings = {
  title: string
  opened: string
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
  ignore: string
  // Read by Claude, not by the person: see `prompt.submit` in register.tsx.
  mention: (skills: string) => string
}

export const STRINGS: Record<Language, Strings> = {
  en: {
    title: 'Skills',
    opened: 'Skills tab opened.',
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
    ignore: 'ignore',
    mention: skills =>
      `The user's skills-tab extension, which helps them remember their skills, matched these by keyword: ${skills}. ` +
      'If one of them is truly useful for this request, end your reply with a single line: “Useful skill: /name, what it does”. Otherwise do not mention them.',
  },
  fr: {
    title: 'Mes skills',
    opened: 'Onglet « Mes skills » ouvert.',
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
    ignore: 'ignorer',
    mention: skills =>
      `L'extension skills-tab de l'utilisateur, qui l'aide à retenir ses skills, a repéré par mots-clés : ${skills}. ` +
      "Si l'un d'eux est vraiment utile à cette demande, termine ta réponse par une seule ligne en français : « Skill utile : /nom, ce qu'il fait ». Sinon, n'en parle pas.",
  },
}
