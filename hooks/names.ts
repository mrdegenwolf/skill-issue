export const shortName = (name: string) => name.slice(name.lastIndexOf(':') + 1)

// Lower case, without accents, apostrophes as spaces.
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .toLowerCase()

const squash = (text: string) => plain(text).replace(/[\s_-]+/g, '')

const ASKS = /\b(use|using|skills?|utilis\w*|uitlis\w*)\b/
const REFUSES = /\b(don t|do not|without|sans|pas (le|les|de|d) ?\w* ?skills?|n utilis\w* pas)\b/

// The skills a request names: "/impeccable", "use front end design", "the
// impeccable skill". A one-word name is also an everyday word (animate, run),
// so it only counts next to the word "skill" or after a slash.
export const namedIn = (request: string, names: readonly string[]) => {
  const text = plain(request)
  const tight = squash(request)
  const asks = ASKS.test(text) && !REFUSES.test(text)

  return names.filter(name => {
    if (new RegExp(`(^|\\s)/(\\w[\\w-]*:)?${name}(\\s|$)`).test(text)) return true
    if (!asks) return false

    return name.includes('-')
      ? tight.includes(squash(name))
      : new RegExp(`\\b(skills? ${name}|${name} skills?)\\b`).test(text)
  })
}
