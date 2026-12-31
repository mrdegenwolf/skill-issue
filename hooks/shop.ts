import type { EngineInterface } from 'claude-code'

import { plain } from './names'

// A plugin of a marketplace this Claude Code already knows.
export type Offer = { name: string; does: string; install: string; home?: string }

const MAX_OFFERS = 8

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

async function parse($: EngineInterface, path: string): Promise<unknown> {
  try {
    return JSON.parse(await $.fs.read(path))
  } catch {
    return undefined
  }
}

let offers: Offer[] | undefined

// Read from the copies Claude Code keeps on this machine: no request is made.
export async function loadOffers($: EngineInterface): Promise<readonly Offer[]> {
  if (offers) return offers
  // Windows sets USERPROFILE, and HOME only sometimes.
  const user = (await $.env.get('HOME')) || (await $.env.get('USERPROFILE'))
  const home = (await $.env.get('CLAUDE_CONFIG_DIR')) || `${user}/.claude`
  const known = await parse($, `${home}/plugins/known_marketplaces.json`)
  const found: Offer[] = []
  for (const [marketplace, entry] of Object.entries(isRecord(known) ? known : {})) {
    if (!isRecord(entry) || typeof entry.installLocation !== 'string') continue
    const listing = await parse($, `${entry.installLocation}/.claude-plugin/marketplace.json`)
    if (!isRecord(listing) || !Array.isArray(listing.plugins)) continue
    for (const plugin of listing.plugins as unknown[]) {
      if (!isRecord(plugin) || typeof plugin.name !== 'string') continue
      found.push({
        name: plugin.name,
        does: typeof plugin.description === 'string' ? plugin.description : '',
        install: `${plugin.name}@${marketplace}`,
        ...(typeof plugin.homepage === 'string' && plugin.homepage.startsWith('https://')
          ? { home: plugin.homepage }
          : {}),
      })
    }
  }
  offers = found

  return found
}

// Offers whose name or description holds every word, names first.
export const searchOffers = (
  all: readonly Offer[],
  asked: string,
  installed: ReadonlySet<string>,
): Offer[] => {
  const words = plain(asked).split(/\s+/).filter(word => word.length > 1)
  if (words.length === 0) return []
  const holds = (text: string) =>
    words.every(word => ` ${plain(text).replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${word}`))

  return all
    .filter(o => !installed.has(o.name) && holds(`${o.name} ${o.does}`))
    .sort((a, b) => Number(holds(b.name)) - Number(holds(a.name)))
    .slice(0, MAX_OFFERS)
}
