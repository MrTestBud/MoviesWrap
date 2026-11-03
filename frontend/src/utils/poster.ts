const TMDB = 'https://image.tmdb.org/t/p/w500'

// Curated TMDB poster paths. The app also accepts posterUrl from MongoDB.
const POSTERS: Record<string, string> = {
  'Interstellar': `${TMDB}/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg`,
  'Inception': `${TMDB}/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg`,
  'The Dark Knight': `${TMDB}/qJ2tW6WMUDux911r6m7haRef0WH.jpg`,
  'Fight Club': `${TMDB}/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg`,
  'Pulp Fiction': `${TMDB}/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg`,
  'Forrest Gump': `${TMDB}/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg`,
  'The Matrix': `${TMDB}/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg`,
  'The Shawshank Redemption': `${TMDB}/lyQBXzOQTgLie9S7ABXWJH4k6GQ.jpg`,
  'Gladiator': `${TMDB}/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg`,
  'Avengers: Endgame': `${TMDB}/or06FN3Dka5tukK1e9sl16pB3iy.jpg`,
  'Avengers: Infinity War': `${TMDB}/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg`,
  'Spider-Man: No Way Home': `${TMDB}/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg`,
  'The Godfather': `${TMDB}/3bhkrj58Vtu7enYsRolD1fZdja1.jpg`,
  'Titanic': `${TMDB}/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg`,
  'Joker': `${TMDB}/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg`,
  'Parasite': `${TMDB}/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg`,
  'The Lord of the Rings: The Return of the King': `${TMDB}/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg`,
  'The Lord of the Rings: The Fellowship of the Ring': `${TMDB}/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg`,
  'The Lord of the Rings: The Two Towers': `${TMDB}/5VTN0pR8gcqV3EPUHHfMGnJYNk.jpg`,
}

const PALETTES = [
  ['#16082a', '#6d28d9', '#c084fc'],
  ['#090b16', '#312e81', '#818cf8'],
  ['#18070f', '#9f1239', '#fb7185'],
  ['#071b20', '#0f766e', '#5eead4'],
  ['#171006', '#92400e', '#fbbf24'],
]

function normalized(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function getPosterUrl(title: string): string | undefined {
  if (POSTERS[title]) return POSTERS[title]
  const key = Object.keys(POSTERS).find((name) => normalized(name) === normalized(title))
  return key ? POSTERS[key] : undefined
}

export function getPosterCandidates(title: string, posterUrl?: string): string[] {
  const direct = posterUrl?.trim()
  const mapped = getPosterUrl(title)
  return Array.from(new Set([direct, mapped].filter(Boolean) as string[]))
}

export function getPosterPalette(title: string): [string, string, string] {
  let hash = 0
  for (let i = 0; i < title.length; i += 1) hash = title.charCodeAt(i) + ((hash << 5) - hash)
  const p = PALETTES[Math.abs(hash) % PALETTES.length]
  return [p[0], p[1], p[2]]
}

export function getPosterInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return 'MW'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}
