// Everything the tab says about a skill. To add one, or fix a sentence, edit
// this file: one entry per skill, in English and French.
//
// The key is the skill's name without its plugin's prefix ("pdf" for
// "anthropic-skills:pdf"). Skills are listed in this file's order, so put the
// most useful ones of a group first. An installed skill with no entry still
// shows, under "Other", with its own description.

export type Group =
  | 'design'
  | 'critique'
  | 'animate'
  | 'plan'
  | 'code'
  | 'documents'
  | 'web'
  | 'video'
  | 'claude'
  | 'other'

export const GROUPS: readonly Group[] = [
  'design',
  'critique',
  'animate',
  'plan',
  'code',
  'documents',
  'web',
  'video',
  'claude',
  'other',
]

// The plugins the skills come from. `install` is what `/plugin install` takes.
export const SOURCES = {
  superpowers: { install: 'superpowers@claude-plugins-official', repo: 'obra/superpowers' },
  anthropic: { install: 'frontend-design@claude-plugins-official', repo: 'anthropics/claude-plugins-official' },
  ralph: { install: 'ralph-loop@claude-plugins-official', repo: 'anthropics/claude-plugins-official' },
  creator: { install: 'skill-creator@claude-plugins-official', repo: 'anthropics/claude-plugins-official' },
  supabase: { install: 'supabase@claude-plugins-official', repo: 'supabase-community/supabase-plugin' },
  vercel: { install: 'vercel@claude-plugins-official', repo: 'vercel/vercel-plugin' },
  documents: { install: 'document-skills --marketplace anthropics/skills', repo: 'anthropics/skills' },
  emil: { install: 'emil --marketplace emilkowalski/skills', repo: 'emilkowalski/skills' },
  impeccable: { install: 'impeccable --marketplace pbakaus/impeccable', repo: 'pbakaus/impeccable' },
  taste: { install: 'taste-skill --marketplace Leonxlnx/taste-skill', repo: 'Leonxlnx/taste-skill' },
  reach: { install: 'agent-reach --marketplace Panniantong/Agent-Reach', repo: 'Panniantong/Agent-Reach' },
} as const

export type SourceName = keyof typeof SOURCES

export type Entry = {
  group: Group
  // `does`: one short sentence. `say`: a request that calls for the skill.
  en: { does: string; say: string }
  fr: { does: string; say: string }
  // Other names the same skill is installed under.
  aliases?: readonly string[]
  // Where to get it, a key of SOURCES. Left out for the ones that come with
  // Claude, or that no plugin offers.
  source?: SourceName
  // Its author merged it into another skill, named here: copies already
  // installed still work, new ones can't be. Without a copy, its `words` count
  // for that other skill.
  mergedInto?: string
  // Claude never starts it by itself: it has to be called with /name.
  isManual?: true
  // It fits almost anything in its field, so more precise skills go first.
  isBroad?: true
  // What makes the skill come up while you type: regular expressions, each
  // matched from the start of a word, in any language. They read the request in
  // lower case, without accents, with apostrophes turned into spaces ("doesn't"
  // is "doesn t"). Without any, the skill stays in the tab and is never
  // suggested.
  words?: readonly string[]
}

export const CATALOGUE: Record<string, Entry> = {
  // design
  impeccable: {
    group: 'design',
    en: { does: 'Designs, critiques and polishes any screen', say: 'improve this screen' },
    fr: { does: 'Conçoit, critique et polit n’importe quel écran', say: 'améliore cet écran' },
    source: 'impeccable',
    isBroad: true,
    words: [
      'ameliore[a-z]* (cet |cette |l |le |la |mon |ma )?(ecran|page|interface|design|ui)\\b',
      'redesign',
      'refonte',
      'ui ?/ ?ux',
      'c est moche',
      'plus beau',
      '(improve|polish) (this|the|my) (screen|page|interface|design|ui)\\b',
      'looks? (ugly|bad)',
    ],
  },
  'frontend-design': {
    group: 'design',
    en: { does: 'Gives a new interface a real visual direction', say: 'build a page with its own style' },
    fr: { does: 'Donne une vraie direction visuelle à une nouvelle interface', say: 'crée une page avec un style à elle' },
    source: 'anthropic',
    isBroad: true,
    words: [
      '(cree|creer|fais|faire) (une|la) (nouvelle )?(page|interface)\\b',
      'nouvelle (page|interface)\\b',
      '(build|create|design|make) (me )?a (new )?(page|interface)\\b',
    ],
  },
  'taste-skill': {
    group: 'design',
    en: { does: "Builds a polished site that doesn't look AI-made", say: 'redo this landing page, it looks like a template' },
    fr: { does: 'Construit un site vitrine soigné, sans l’air « fait par une IA »', say: 'refais cette landing page, elle fait trop template' },
    source: 'taste',
    aliases: ['design-taste-frontend'],
    words: [
      'landing',
      'site vitrine',
      'page d accueil',
      'ai slop',
      'fait (trop )?(ia|template)',
      'trop generique',
      'looks? (ai|like a template|generic)',
      'home ?page',
    ],
  },
  prototype: {
    group: 'design',
    en: { does: 'Builds several versions of a piece of UI to compare live', say: 'three versions of this menu' },
    fr: { does: 'Fait plusieurs versions d’un élément, à comparer en direct', say: 'trois versions de ce menu' },
    source: 'emil',
    isManual: true,
    words: [
      '(plusieurs|deux|trois|quatre|[2-5]) (versions|variantes)',
      'variantes',
      '(several|two|three|four) (versions|variants)',
      'variants',
    ],
  },
  'logo-design': {
    group: 'design',
    en: { does: 'Designs a logo, from the first ideas to the final files', say: 'make a logo for my project' },
    fr: { does: 'Dessine un logo, des premières idées aux fichiers finaux', say: 'fais un logo pour mon projet' },
    words: [
      '(make|design|create|draw|need|redo) (me )?(a |the |my |our )?(new )?logo',
      '(fais|fait|faire|cree|creer|dessine|refais|genere)[a-z]* (moi )?(un |le |mon |des )?(nouveau )?logos?\\b',
      'logo (for|pour)',
      'wordmark',
      'logotype',
    ],
  },
  'apple-design': {
    group: 'design',
    en: { does: "Applies Apple's principles: gestures, springs, depth", say: 'a fluid panel, like on iPhone' },
    fr: { does: 'Applique les principes d’Apple : gestes, ressorts, profondeur', say: 'un panneau fluide comme sur iPhone' },
    source: 'emil',
    words: [
      'comme (sur |un )?(iphone|ios|apple)',
      'style apple',
      'effet ressort',
      'like (on )?(an |the )?(iphone|ios|apple)',
      'apple[- ]style',
    ],
  },
  'emil-design-eng': {
    group: 'design',
    en: { does: 'Builds animations and refines the details: hover, press, menus', say: 'polish this button and its menu' },
    fr: { does: 'Crée des animations et soigne les détails : survol, clic, menus', say: 'peaufine ce bouton et son menu' },
    source: 'emil',
    words: [
      'peaufine',
      'survol',
      'hover',
      'infobulle',
      'tooltip',
      'micro-?interaction',
      'polish (this|the|my) (button|menu|component)',
    ],
  },
  'pick-ui-library': {
    group: 'design',
    en: { does: 'Picks the right library for a component', say: 'which library for drag and drop?' },
    fr: { does: 'Choisit la bonne librairie pour un composant', say: 'quelle librairie pour un glisser-déposer ?' },
    source: 'emil',
    isManual: true,
    words: [
      'quelle (librairie|lib|bibliotheque)\\b',
      'which (ui )?(library|lib)\\b',
    ],
  },
  'mobile-native': {
    group: 'design',
    en: { does: 'Makes a web app feel native on a phone', say: 'on my phone it feels like a website, fix it' },
    fr: { does: 'Fait qu’un site ressemble à une vraie app sur téléphone', say: 'sur mon téléphone ça fait site web, corrige' },
    source: 'emil',
    words: [
      'responsive',
      'pwa\\b',
      'version mobile',
      'encoche',
      'comme une (vraie )?app\\b',
      'mobile version',
      'feels? like a website',
      'like a (real|native) app\\b',
      'fait (trop )?site web',
    ],
  },
  'ui-research': {
    group: 'design',
    en: { does: 'Studies how the best apps solve a UI problem before you build', say: 'how do the best apps do this?' },
    fr: { does: 'Étudie comment les meilleures apps font, avant de construire', say: 'comment font les meilleures apps ?' },
    source: 'emil',
    words: [
      'how do (the best|other|good) (apps|sites|products)',
      'comment font (les|d) ?(meilleures?|autres?) (apps?|sites?)',
      'ui (research|references|inspiration)',
    ],
  },
  'ask-emil': {
    group: 'design',
    en: { does: "Tells you which of Emil's skills fits your situation", say: 'which Emil skill for this menu?' },
    fr: { does: 'Te dit quel skill d’Emil utiliser dans ta situation', say: 'quel skill d’Emil pour ce menu ?' },
    source: 'emil',
    isManual: true,
    words: [
      'quel skill d emil',
      'which emil skill',
    ],
  },

  // critique
  'web-design-guidelines': {
    group: 'critique',
    en: { does: 'Checks an interface for accessibility and best practices', say: 'check the accessibility of my site' },
    fr: { does: 'Vérifie accessibilité et bonnes pratiques d’une interface', say: 'vérifie l’accessibilité de mon site' },
    words: [
      'accessibilite',
      'a11y',
      'accessibility',
    ],
  },
  'break-ui': {
    group: 'critique',
    en: { does: 'Tries to break a screen with the worst possible data', say: 'test this card with very long names' },
    fr: { does: 'Essaie de casser un écran avec les pires données possibles', say: 'teste cette carte avec des noms très longs' },
    source: 'emil',
    words: [
      'noms? (tres |trop )?longs?',
      'cas limites?',
      'edge cases?',
      'pires? donnees',
      '(very |too )?long names?',
      'worst[- ]case',
    ],
  },
  'fix-layout-shift': {
    group: 'critique',
    en: { does: 'Fixes pages and buttons that jump around while loading', say: 'this page jumps while it loads' },
    fr: { does: 'Répare une page ou un bouton qui bouge pendant le chargement', say: 'cette page saute pendant le chargement' },
    source: 'emil',
    words: [
      'layout shift',
      'cls\\b',
      '(page|content|button|text|layout|bouton|contenu|texte)s? (jumps?|jumping|shifts?|moves?|sautent?|bougent?)',
      '(jumps?|shifts?|saute|bouge) (while|when|pendant|quand)',
    ],
  },
  'learn-taste': {
    group: 'critique',
    en: { does: 'Turns your design corrections into lasting rules', say: 'remember my corrections from this session' },
    fr: { does: 'Transforme tes corrections de design en règles à garder', say: 'retiens mes corrections de cette session' },
    source: 'emil',
    isManual: true,
    words: [
      'retiens mes (gouts|corrections)',
      'remember my (taste|corrections)',
    ],
  },

  // animate
  animate: {
    group: 'animate',
    en: { does: 'Builds an animation from scratch, tuned to feel right', say: 'animate the opening of this menu' },
    fr: { does: 'Crée une animation de zéro, bien réglée', say: 'anime l’ouverture de ce menu' },
    source: 'emil',
    mergedInto: 'emil-design-eng',
    isBroad: true,
    words: [
      'anime[rsz]?\\b',
      'animations?\\b',
      'transitions?\\b',
      'animat(e|ed|ion)\\b',
    ],
  },
  choreograph: {
    group: 'animate',
    en: { does: 'Coordinates several elements that move together', say: 'bring the cards in one after another' },
    fr: { does: 'Coordonne plusieurs éléments qui bougent ensemble', say: 'fais entrer les cartes l’une après l’autre' },
    source: 'emil',
    words: [
      'l une? apres l autre',
      'en cascade',
      'stagger',
      'one after (another|the other)',
    ],
  },
  gestures: {
    group: 'animate',
    en: { does: 'Builds drags and swipes that follow the finger', say: 'a panel you close by swiping' },
    fr: { does: 'Crée des glissers et balayages qui suivent le doigt', say: 'un panneau qu’on ferme en glissant' },
    source: 'emil',
    words: [
      'gliss(er|ant|e)\\b',
      'swip',
      'drag',
      'balay',
      'dragg',
    ],
  },
  'animate-expo': {
    group: 'animate',
    en: { does: 'Animates a React Native or Expo app', say: 'animate this screen of my Expo app' },
    fr: { does: 'Anime une app mobile React Native ou Expo', say: 'anime cet écran de mon app Expo' },
    source: 'emil',
    words: [
      'react native',
      'app expo',
      'avec expo',
      'expo app',
    ],
  },
  'review-animations': {
    group: 'animate',
    en: { does: 'Reviews existing animations against a strict bar', say: 'review the animations on this page' },
    fr: { does: 'Juge sévèrement des animations déjà faites', say: 'juge les animations de cette page' },
    source: 'emil',
    mergedInto: 'improve-animations',
    isManual: true,
    words: [
      '(juge|critique|note)[a-z]* (les |mes |ces |cette |l )?animations?',
      '(review|critique|judge) (the |my |these |this )?animations?',
    ],
  },
  'improve-animations': {
    group: 'animate',
    en: { does: 'Reviews, audits and fixes the animations you already have', say: 'audit the animations on the site' },
    fr: { does: 'Relit, audite et corrige les animations déjà en place', say: 'fais un audit des animations du site' },
    source: 'emil',
    words: [
      '(ameliore|audit)[a-z]* (les |des |mes |ces )?animations',
      '(improve|audit) (the |my |all )?animations',
    ],
  },
  'find-animation-opportunities': {
    group: 'animate',
    en: { does: 'Finds what would gain from moving, changes nothing', say: 'what could we animate here?' },
    fr: { does: 'Repère ce qui gagnerait à bouger, sans rien modifier', say: 'qu’est-ce qu’on pourrait animer ici ?' },
    source: 'emil',
    mergedInto: 'improve-animations',
    words: [
      '(quoi|pourrait|peut) animer',
      'plus vivant',
      '(what|could|should) (we |i |be )?(could |should )?animated? here',
      'more alive',
    ],
  },
  'remove-animations': {
    group: 'animate',
    en: { does: "Removes the animations you don't need", say: 'there are too many animations, tone it down' },
    fr: { does: 'Retire les animations inutiles', say: 'il y a trop d’animations, allège' },
    source: 'emil',
    mergedInto: 'improve-animations',
    words: [
      'trop d animations?',
      '(enleve|retire|supprime)[a-z]* (les |des |ces |cette |l )?animations?',
      '(too many|too much|remove|tone down)( the| these)? (animations?|motion)',
    ],
  },
  'animation-performance': {
    group: 'animate',
    en: { does: 'Fixes an animation that stutters', say: 'this animation is janky' },
    fr: { does: 'Répare une animation qui saccade', say: 'cette animation rame' },
    source: 'emil',
    mergedInto: 'improve-animations',
    words: [
      'saccad',
      'pas fluide',
      '(animation|scroll|defilement)[a-z ]{0,20}(rame|lag)',
      'janky',
      'stutter',
      'drops? frames',
      'choppy',
    ],
  },
  'animation-vocabulary': {
    group: 'animate',
    en: { does: 'Finds the exact name of an effect you describe', say: "what's that rubber-band effect on scroll called?" },
    fr: { does: 'Retrouve le nom exact d’un effet que tu décris', say: 'comment s’appelle l’effet élastique en fin de scroll ?' },
    source: 'emil',
    words: [
      'comment (s appelle|on appelle) (cet |l |cette )?(effet|animation)',
      'what s (it|that|the)[a-z -]{0,40} called',
    ],
  },

  // plan
  brainstorming: {
    group: 'plan',
    en: { does: 'Clarifies an idea with you before anything is built', say: "let's think this idea through before coding" },
    fr: { does: 'Clarifie une idée avec toi avant de construire', say: 'réfléchissons à cette idée avant de coder' },
    source: 'superpowers',
    isBroad: true,
    words: [
      'idee ?:',
      'brainstorm',
      'j ai une idee',
      'reflechi(r|ssons)\\b',
      'i have an idea',
      'idea:',
      'think (this|it)( idea)? through',
    ],
  },
  'writing-plans': {
    group: 'plan',
    en: { does: 'Writes a step-by-step plan', say: 'write a plan before you start' },
    fr: { does: 'Écrit un plan étape par étape', say: 'fais un plan avant de commencer' },
    source: 'superpowers',
    words: [
      '(fais|ecris|prepare) (moi )?(un|le) plan',
      'plan (detaille|d action)',
      '(write|make|draft) (me )?a plan',
    ],
  },
  'executing-plans': {
    group: 'plan',
    en: { does: 'Carries out a written plan in this session', say: 'execute the plan' },
    fr: { does: 'Exécute un plan déjà écrit, dans la session', say: 'exécute le plan' },
    source: 'superpowers',
    words: [
      '(execute|suis|applique)[a-z]* (le|ce) plan',
      '(execute|follow|run) the plan',
    ],
  },
  'subagent-driven-development': {
    group: 'plan',
    en: { does: 'Carries out a plan, one agent per task', say: 'execute the plan with agents' },
    fr: { does: 'Exécute un plan en confiant chaque tâche à un agent', say: 'exécute le plan avec des agents' },
    source: 'superpowers',
    words: [
      'plan avec des agents',
      'plan with (sub)?agents',
    ],
  },
  'dispatching-parallel-agents': {
    group: 'plan',
    en: { does: 'Runs several agents at once on separate tasks', say: 'handle these three bugs in parallel' },
    fr: { does: 'Lance plusieurs agents en même temps sur des tâches séparées', say: 'traite ces trois bugs en parallèle' },
    source: 'superpowers',
    words: [
      'en parallele',
      'plusieurs agents',
      'in parallel',
      '(several|multiple) agents',
    ],
  },
  'using-git-worktrees': {
    group: 'plan',
    en: { does: 'Works in a separate copy, leaving yours alone', say: 'do this in a worktree' },
    fr: { does: 'Travaille dans une copie à part, sans toucher à l’actuelle', say: 'fais ça dans un worktree' },
    source: 'superpowers',
    words: [
      'worktree',
    ],
  },
  'finishing-a-development-branch': {
    group: 'plan',
    en: { does: 'Wraps up a branch: merge, pull request or discard', say: "it's done, let's integrate the branch" },
    fr: { does: 'Termine une branche : fusion, pull request ou abandon', say: 'c’est fini, on intègre la branche' },
    source: 'superpowers',
    words: [
      '(fusionne|merge|integre)[a-z]* (la |cette |ma )?branche',
      '(merge|integrate|finish) (the|this|my) branch',
    ],
  },
  loop: {
    group: 'plan',
    en: { does: 'Repeats a request at a regular interval', say: 'check the deploy every 5 minutes' },
    fr: { does: 'Répète une demande à intervalle régulier', say: 'vérifie le déploiement toutes les 5 minutes' },
    words: [
      'toutes les [0-9]+ ?(m|h|s)',
      'every [0-9]+ ?(m|h|s)',
    ],
  },
  'ralph-loop': {
    group: 'plan',
    en: { does: 'Keeps Claude working in a loop on one task', say: 'start a Ralph loop on this task' },
    fr: { does: 'Fait travailler Claude en boucle sur une même tâche', say: 'lance une boucle Ralph sur cette tâche' },
    source: 'ralph',
    words: [
      'ralph',
    ],
  },
  'cancel-ralph': {
    group: 'plan',
    en: { does: 'Stops the running Ralph loop', say: 'stop the Ralph loop' },
    fr: { does: 'Arrête la boucle Ralph en cours', say: 'arrête la boucle Ralph' },
    source: 'ralph',
    words: [
      'arrete[a-z]* (la )?(boucle )?ralph',
      '(stop|cancel) (the )?ralph',
    ],
  },
  'ralph-loop:help': {
    group: 'plan',
    en: { does: 'Explains the Ralph loop and its commands', say: 'how does the Ralph loop work?' },
    fr: { does: 'Explique la boucle Ralph et ses commandes', say: 'comment marche la boucle Ralph ?' },
    source: 'ralph',
  },
  schedule: {
    group: 'plan',
    en: { does: 'Schedules a cloud task, once or on repeat', say: 'do it every morning at 9' },
    fr: { does: 'Programme une tâche dans le cloud, une fois ou régulièrement', say: 'fais-le tous les matins à 9 h' },
    words: [
      'tous les (jours|matins|soirs|lundis|mardis|mercredis|jeudis|vendredis|samedis|dimanches)',
      'chaque (jour|matin|soir|semaine)\\b',
      'rappelle[ -]moi',
      'every (day|morning|evening|week|monday|tuesday|wednesday|thursday|friday)\\b',
      'remind me',
    ],
  },

  // code
  'systematic-debugging': {
    group: 'code',
    en: { does: 'Finds the real cause of a bug before fixing it', say: 'find out why it crashes' },
    fr: { does: 'Cherche la vraie cause d’un bug avant de corriger', say: 'trouve pourquoi ça plante' },
    source: 'superpowers',
    words: [
      '(marche|fonctionne|s affiche|s ouvre) (pas|plus)\\b',
      'bugs?\\b(?!.?bount)',
      'bugg?ue',
      'plante\\b',
      'crash',
      'message d erreur',
      '(doesn t|does not|isn t|not|stopped) work(ing)?\\b',
      'broken\\b',
      'error message',
    ],
  },
  'test-driven-development': {
    group: 'code',
    en: { does: 'Writes the tests before the code', say: 'do it test-first' },
    fr: { does: 'Écrit les tests avant le code', say: 'fais-le en commençant par les tests' },
    source: 'superpowers',
    words: [
      'tdd\\b',
      'tests? (avant|d abord)',
      'ecri[a-z]* (les |des )tests',
      'tests? first',
      'write (the |some )?tests',
      'test-first',
      'commen[a-z]* par les tests',
    ],
  },
  'code-review': {
    group: 'code',
    en: { does: 'Looks for bugs in the current changes', say: 'review my changes' },
    fr: { does: 'Cherche les bugs dans les changements en cours', say: 'relis mes changements' },
    words: [
      'reli[a-z]* (mes |les |le |ce |mon )?(changements|code|diff)',
      'code review',
      'review (le|mon|ce) code',
      'review (my|the|this|these) (changes|code|diff|pr)\\b',
    ],
  },
  simplify: {
    group: 'code',
    en: { does: 'Simplifies the code that was just changed', say: 'simplify what we just wrote' },
    fr: { does: 'Simplifie le code qui vient d’être modifié', say: 'simplifie ce qu’on vient d’écrire' },
    words: [
      '(simplifie|nettoie)[a-z]* (le |ce |mon )?code',
      'refactor',
      '(simplify|clean up) (the |this |my )?code',
      'simplify what we',
      'simplifie ce qu',
    ],
  },
  'security-review': {
    group: 'code',
    en: { does: "Looks for vulnerabilities in the branch's changes", say: 'check this branch for security issues' },
    fr: { does: 'Cherche les failles dans les changements de la branche', say: 'vérifie la sécurité de cette branche' },
    words: [
      'failles? (dans|de) (mon|notre|le|ce) (code|projet|site|app)',
      'securite (de|du) (la |cette |ce |mon )?(branche|code)',
      'security (review|issues?)',
    ],
  },
  'verification-before-completion': {
    group: 'code',
    en: { does: 'Makes Claude prove it works before saying "done"', say: 'prove to me that it works' },
    fr: { does: 'Oblige à prouver que ça marche avant de dire « fini »', say: 'prouve-moi que ça marche' },
    source: 'superpowers',
    words: [
      'prouve',
      'verifie que (ca|tout) (marche|fonctionne)',
      'prove (to me )?(that )?it',
      '(verify|check|make sure) (that )?(it|everything) works',
    ],
  },
  'requesting-code-review': {
    group: 'code',
    en: { does: 'Gets the work reviewed before it is merged', say: 'get it reviewed before merging' },
    fr: { does: 'Fait relire le travail avant de l’intégrer', say: 'fais relire avant de fusionner' },
    source: 'superpowers',
    words: [
      'fais relire',
      'avant de (fusionner|merger)',
      'before (merging|we merge|i merge)',
    ],
  },
  'receiving-code-review': {
    group: 'code',
    en: { does: 'Checks review comments before applying them', say: 'handle the comments from this review' },
    fr: { does: 'Vérifie les remarques d’une relecture avant de les appliquer', say: 'traite les remarques de cette relecture' },
    source: 'superpowers',
    words: [
      '(remarques|commentaires) (de |d une )(la |cette |l )?(relecture|review|pr)\\b',
      'review (comments|feedback)',
      'comments from (this|the|a) review',
    ],
  },
  run: {
    group: 'code',
    en: { does: 'Starts the app to see the change for real', say: 'run the app and show me' },
    fr: { does: 'Lance l’app pour voir le changement en vrai', say: 'lance l’app et montre-moi' },
    words: [
      'lance[rz]? (l |mon |le |ton )?(app|appli|application|site)\\b',
      '(run|start|launch) (the|my) (app|site)\\b',
    ],
  },
  init: {
    group: 'code',
    en: { does: 'Writes the CLAUDE.md that introduces a project to Claude', say: "create this project's CLAUDE.md" },
    fr: { does: 'Écrit le CLAUDE.md qui présente un projet à Claude', say: 'crée le CLAUDE.md de ce projet' },
    words: [
      '(cree|creer|ecris|genere|fais)[a-z ]{0,8} claude ?\\.?md\\b',
      '(create|write|generate)[a-z ]{0,20} claude ?\\.?md\\b',
    ],
  },
  'ethereum-wingman': {
    group: 'code',
    en: { does: 'Guides smart contract work and its security checks', say: 'write this Solidity contract' },
    fr: { does: 'Guide l’écriture de smart contracts et ses contrôles de sécurité', say: 'écris ce contrat Solidity' },
    words: [
      'solidity',
      'smart ?contract',
      'erc-?(20|721|1155)',
      'foundry',
      '(deploie|deployer|audite|auditer|ecris|modifie) (le |un |ce |mon )?(contrat|token)\\b',
      '(deploy|audit|write) (the |a |an |this |my )?(smart |erc-?20 )?(contract|token)\\b',
    ],
  },
  supabase: {
    group: 'code',
    en: { does: 'Everything Supabase: database, sign-in, functions', say: 'add sign-in with Supabase' },
    fr: { does: 'Tout ce qui touche à Supabase : base, connexion, fonctions', say: 'ajoute la connexion avec Supabase' },
    source: 'supabase',
    words: [
      'supabase',
    ],
  },
  'supabase-postgres-best-practices': {
    group: 'code',
    en: { does: 'Designs and speeds up a Postgres database', say: 'this query is slow' },
    fr: { does: 'Conçoit et accélère une base Postgres', say: 'cette requête est lente' },
    source: 'supabase',
    words: [
      'postgres',
      'requete[a-z ]{0,15}lente',
      'sql\\b',
      'rls\\b',
      '(query|queries) (is|are) slow',
      'slow quer',
    ],
  },
  'react-best-practices': {
    group: 'code',
    en: { does: 'Makes React or Next.js code faster', say: 'this Next.js page is slow, optimize it' },
    fr: { does: 'Rend du code React ou Next.js plus rapide', say: 'cette page Next.js est lente, optimise-la' },
    source: 'vercel',
    aliases: ['vercel-react-best-practices'],
    words: [
      'next\\.?js\\b',
      're-?render',
      'react[a-z ]{0,20}(lent|rame|optimis)',
      'react[a-z ]{0,20}(slow|optimi)',
    ],
  },
  'composition-patterns': {
    group: 'code',
    en: { does: 'Untangles React components that got too complex', say: 'this component has too many options, simplify it' },
    fr: { does: 'Range des composants React devenus trop compliqués', say: 'ce composant a trop d’options, simplifie-le' },
    aliases: ['vercel-composition-patterns'],
    words: [
      'trop de props',
      'trop d options',
      'composant[a-z ]{0,25}(complique|enorme)',
      'too many (props|options)',
    ],
  },
  'ask-sonner': {
    group: 'code',
    en: { does: 'Sets up and fixes Sonner toasts', say: "my toasts don't show up" },
    fr: { does: 'Installe et répare les notifications Sonner', say: 'mes toasts n’apparaissent pas' },
    source: 'emil',
    words: [
      'sonner',
      'toasts?\\b',
    ],
  },
  'write-swift': {
    group: 'code',
    en: { does: 'Writes modern, safe Swift', say: 'fix this Swift concurrency error' },
    fr: { does: 'Écrit du Swift moderne et sûr', say: 'corrige cette erreur de concurrence Swift' },
    source: 'emil',
    words: [
      'swift(ui)?\\b',
    ],
  },
  'claude-api': {
    group: 'code',
    en: { does: 'Gives current Claude API models, prices and code', say: 'how much does this Claude call cost?' },
    fr: { does: 'Donne modèles, prix et code de l’API Claude à jour', say: 'combien coûte cet appel à Claude ?' },
    words: [
      'api (de )?(claude|anthropic)',
      '(claude|anthropic) api',
      'sdk anthropic',
      'claude (api )?call',
      'appel a claude',
    ],
  },

  // documents
  docs: {
    group: 'documents',
    en: { does: 'Creates an online document to share and comment on', say: 'write this report as a doc' },
    fr: { does: 'Crée un document en ligne, à partager et commenter', say: 'écris ce rapport dans un doc' },
    words: [
      '(ecris|redige|fais)( moi)? (un|le|ce) (rapport|document|doc|memo)\\b',
      '(write|draft)( me)? (a|the|this) (report|document|doc|memo)\\b',
    ],
  },
  docx: {
    group: 'documents',
    en: { does: 'Creates, reads or edits a Word file', say: 'edit this .docx' },
    fr: { does: 'Crée, lit ou modifie un fichier Word', say: 'modifie ce .docx' },
    source: 'documents',
    words: [
      'docx',
      '(fichier|document|doc) word',
      'sous word',
      'word (file|document|doc)\\b',
    ],
  },
  pdf: {
    group: 'documents',
    en: { does: 'Reads, merges, splits, fills or creates a PDF', say: 'merge these two PDFs' },
    fr: { does: 'Lit, fusionne, découpe, remplit ou crée un PDF', say: 'fusionne ces deux PDF' },
    source: 'documents',
    words: [
      'pdfs?\\b',
    ],
  },
  pptx: {
    group: 'documents',
    en: { does: 'Creates or edits a PowerPoint presentation', say: 'make a 5-slide PowerPoint' },
    fr: { does: 'Crée ou modifie une présentation PowerPoint', say: 'fais un PowerPoint de 5 slides' },
    source: 'documents',
    words: [
      'pptx',
      'power ?point',
      'diapos?\\b',
      'slides?\\b',
      'slide ?deck',
    ],
  },
  xlsx: {
    group: 'documents',
    en: { does: 'Creates, cleans or computes an Excel or CSV table', say: 'clean this CSV' },
    fr: { does: 'Crée, nettoie ou calcule un tableau Excel ou CSV', say: 'nettoie ce CSV' },
    source: 'documents',
    words: [
      'xlsx',
      'excel\\b',
      'csv\\b',
      'tableur',
      'spreadsheet',
    ],
  },
  'google-workspace': {
    group: 'documents',
    en: { does: 'Edits your Google Docs, Sheets and Slides', say: 'update this Google Sheet' },
    fr: { does: 'Modifie tes fichiers Google Docs, Sheets et Slides', say: 'mets à jour ce Google Sheet' },
    words: [
      'google (docs?|sheets?|slides?|drive)\\b',
    ],
  },
  dataviz: {
    group: 'documents',
    en: { does: 'Draws readable charts and dashboards', say: 'chart these numbers' },
    fr: { does: 'Dessine des graphiques et tableaux de bord lisibles', say: 'fais un graphique de ces chiffres' },
    words: [
      'graphiques?\\b',
      'courbes?\\b',
      'dashboard',
      'tableau de bord',
      'camembert',
      'charts?\\b',
    ],
  },
  'taste-copywriting': {
    group: 'documents',
    en: { does: 'Writes website and interface copy in plain words', say: 'rewrite the copy on this landing page' },
    fr: { does: 'Écrit les textes d’un site ou d’une interface avec des mots simples', say: 'réécris les textes de cette landing page' },
    source: 'taste',
    words: [
      '(rewrite|write|fix|improve) (the |this |my )?(copy|wording|microcopy)\\b',
      'copywriting',
      '(reecris|ecris|ameliore) (les |mes )textes',
    ],
  },
  'writing-guidelines': {
    group: 'documents',
    en: { does: 'Reviews a text for style and clarity', say: 'review the writing on this page' },
    fr: { does: 'Relit le style et la clarté d’un texte', say: 'relis le style de cette page' },
    words: [
      'reli[a-z]* (le |ce |mon |cet )?(texte|style|article)',
      '(review|proofread) (the|this|my) (text|writing|copy|article)',
    ],
  },

  // web
  'agent-reach': {
    group: 'web',
    en: { does: 'Reads X, Reddit, YouTube, Instagram and more, never posts', say: 'read this tweet and its replies' },
    fr: { does: 'Lit X, Reddit, YouTube, Instagram et d’autres, sans publier', say: 'lis ce tweet et ses réponses' },
    source: 'reach',
    words: [
      'tweets?\\b',
      '(sur|de|depuis) (twitter|reddit|youtube|instagram)\\b',
      '(https?://)?(www\\.)?(x|twitter|reddit|youtube|instagram)\\.com/',
      'youtu\\.be/',
      '(on|from) (twitter|reddit|youtube|instagram)\\b',
    ],
  },
  'deep-research': {
    group: 'web',
    en: { does: 'Researches many sources and writes a report', say: 'do in-depth research on this' },
    fr: { does: 'Recherche dans plusieurs sources et rédige un rapport', say: 'fais une recherche complète sur ce sujet' },
    words: [
      'recherche (complete|approfondie)',
      'etude de marche',
      'compare[a-z]* les (offres|options|solutions)',
      '(deep|in-depth|thorough) research',
      'market research',
    ],
  },
  'chrome-browser': {
    group: 'web',
    en: { does: 'Acts in your Chrome, with your signed-in accounts', say: 'do it in my Chrome' },
    fr: { does: 'Agit dans ton Chrome, avec tes comptes connectés', say: 'fais-le dans mon Chrome' },
    words: [
      '(dans|sur|avec) (mon )?chrome\\b',
      '(in|on|with) (my )?chrome\\b',
    ],
  },
  'built-in-browser': {
    group: 'web',
    en: { does: "Acts in the Claude app's built-in browser", say: 'open the site in your browser' },
    fr: { does: 'Agit dans le navigateur intégré à l’app Claude', say: 'ouvre le site dans ton navigateur' },
    words: [
      'navigateur integre',
      'ton navigateur',
      '(your|built-in) browser',
    ],
  },
  'computer-use': {
    group: 'web',
    en: { does: "Sees your screen and controls your computer's apps", say: 'change it in System Settings' },
    fr: { does: 'Voit ton écran et contrôle les apps du Mac', say: 'règle ça dans les Réglages du Mac' },
    words: [
      'reglages (du mac|systeme)',
      'finder\\b',
      'system settings',
    ],
  },
  morning: {
    group: 'web',
    en: { does: 'Prepares your morning brief', say: 'show me my morning brief' },
    fr: { does: 'Prépare ton brief du matin', say: 'montre-moi mon brief du matin' },
    words: [
      'brief du matin',
      'morning brief',
    ],
  },

  // video
  'seedance-prompt-structure': {
    group: 'video',
    en: { does: 'Writes shot-by-shot video prompts for Seedance', say: 'turn this script into video prompts' },
    fr: { does: 'Écrit des prompts vidéo plan par plan pour Seedance', say: 'transforme ce script en prompts vidéo' },
    words: [
      'seedance',
      'prompts? (de |pour (la |une )?)?video',
      'storyboard',
      'shot ?list',
      'plan par plan',
      'video prompts?',
      'shot by shot',
    ],
  },

  // claude
  'plugin-authoring': {
    group: 'claude',
    en: { does: 'Adds a tab, a theme or a command to Claude Code', say: 'add a panel to Claude Code' },
    fr: { does: 'Ajoute un onglet, un thème ou une commande à Claude Code', say: 'ajoute un panneau à Claude Code' },
    words: [
      '(onglet|panneau|theme|commande) (a|dans|pour) claude',
      '(tab|panel|theme|command) (to|in|for) claude',
    ],
  },
  'skill-creator': {
    group: 'claude',
    en: { does: 'Creates a skill, tests it and improves it', say: 'turn this method into a skill' },
    fr: { does: 'Crée un skill, le teste et l’améliore', say: 'fais un skill de cette méthode' },
    source: 'creator',
    words: [
      '(cree|creer|fais|faire)[a-z ]{0,12} skill\\b',
      '(create|make|build|into) a (new )?skill\\b',
    ],
  },
  'writing-skills': {
    group: 'claude',
    en: { does: 'Writes a skill and checks that it is followed', say: 'fix this skill, Claude ignores it' },
    fr: { does: 'Écrit un skill et vérifie qu’il est bien suivi', say: 'corrige ce skill, il est mal suivi' },
    source: 'superpowers',
    words: [
      'corrige[a-z]* (ce|le|mon) skill',
      '(fix|edit) (this|the|my) skill',
    ],
  },
  'update-config': {
    group: 'claude',
    en: { does: "Changes Claude Code's settings and automations", say: 'play a sound each time you finish' },
    fr: { does: 'Change les réglages et les automatismes de Claude Code', say: 'à chaque fois que tu finis, joue un son' },
    words: [
      'settings\\.json',
      'a chaque fois que tu',
      'reglages? (de )?claude',
      '(each|every) time you',
      'claude settings',
    ],
  },
  'fewer-permission-prompts': {
    group: 'claude',
    en: { does: 'Cuts down on permission prompts', say: 'stop asking me for permission' },
    fr: { does: 'Réduit les demandes d’autorisation', say: 'arrête de me demander la permission pour tout' },
    words: [
      '(demande|demander)[a-z ]{0,12} (permission|autorisation)',
      '(stop )?asking( me)?( for)? permission',
      'permission prompts?',
    ],
  },
  'keybindings-help': {
    group: 'claude',
    en: { does: 'Changes keyboard shortcuts', say: 'change the shortcut for sending' },
    fr: { does: 'Change les raccourcis clavier', say: 'change le raccourci pour envoyer' },
    words: [
      'raccourcis? (clavier|pour)',
      '(keyboard )?shortcuts?\\b',
      'keybinding',
    ],
  },
  'claude-approvals': {
    group: 'claude',
    en: { does: 'Sets which pull requests Claude may approve', say: 'set up approvals for this repo' },
    fr: { does: 'Règle quelles pull requests Claude peut approuver', say: 'configure les approbations de ce dépôt' },
    words: [
      'approbations?\\b',
      'approvals?\\b',
    ],
  },
  'using-superpowers': {
    group: 'claude',
    en: { does: 'Makes Claude look for the right skill before answering', say: 'which skill does this?' },
    fr: { does: 'Oblige Claude à chercher le bon skill avant de répondre', say: 'quel skill sert à ça ?' },
    source: 'superpowers',
  },
  'diagnosing-superpowers': {
    group: 'claude',
    en: { does: 'Explains why a session went wrong', say: 'why did that take so long?' },
    fr: { does: 'Explique pourquoi une session s’est mal passée', say: 'pourquoi ça a pris autant de temps ?' },
    source: 'superpowers',
    words: [
      'pourquoi (ca|tu) (a|as) (pris|mis)',
      'session[a-z ]{0,15}mal passe',
      'why did (that|this|it|you) take',
    ],
  },
  'import-memory': {
    group: 'claude',
    en: { does: "Imports another AI assistant's memory", say: 'import my memory from ChatGPT' },
    fr: { does: 'Importe la mémoire d’un autre assistant IA', say: 'importe ma mémoire de ChatGPT' },
    words: [
      'memoire de (chatgpt|gemini)',
      'importe[a-z]* (ma |la )?memoire',
      '(chatgpt|gemini) memory',
      'import (my )?memory',
    ],
  },
  'iphone-widget-builder': {
    group: 'claude',
    en: { does: 'Makes a Claude widget for iPhone', say: 'make me an iPhone widget' },
    fr: { does: 'Crée un widget Claude pour iPhone', say: 'fais-moi un widget iPhone' },
    words: [
      'widget[a-z ]{0,12}(iphone|ios|ipad)',
      '(iphone|ios|ipad) widget',
    ],
  },
  'android-widget-builder': {
    group: 'claude',
    en: { does: 'Makes a Claude widget for Android', say: 'make me an Android widget' },
    fr: { does: 'Crée un widget Claude pour Android', say: 'fais-moi un widget Android' },
    words: [
      'widget[a-z ]{0,12}android',
      'android widget',
    ],
  },
}
