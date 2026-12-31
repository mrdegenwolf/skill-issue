export type Language = 'en' | 'fr'

// What a session made of one skill. Counted, never guessed: Claude Code says
// when a skill's text is handed to the model, and which files are read.
export type Use = {
  // The name without its plugin's prefix.
  name: string
  // Who asked for it first: the person with /name, or Claude by itself.
  by: 'you' | 'claude'
  // How many times its text was handed to the model.
  loads: number
  // Characters of the skill the model has read: its text and its files.
  characters: number
  // The files of its folder that were read or run, SKILL.md aside.
  files: string[]
  // The last message it was used for, counted from 1.
  message: number
}

declare module 'claude-code' {
  interface PluginState {
    'skill-issue': {
      language: Language
      search: string
      openGroup: string
      openSkill: string
      suggested: string[]
      ignored: string[]
      mentioned: string[]
      isSuggesting: boolean
      used: Use[]
      message: number
      isWorking: boolean
      skipped: string[]
      wanted: string[]
      view: 'session' | 'mine' | 'add'
      contextTokens: number
    }
  }
}
