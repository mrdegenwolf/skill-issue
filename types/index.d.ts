export type Language = 'en' | 'fr'

declare module 'claude-code' {
  interface PluginState {
    'skills-tab': {
      language: Language
      search: string
      openGroup: string
      openSkill: string
      suggested: string[]
      ignored: string[]
      mentioned: string[]
      isSuggesting: boolean
    }
  }
}
