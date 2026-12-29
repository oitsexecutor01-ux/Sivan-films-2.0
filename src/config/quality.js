// What to draw on strong and on weak devices. 'low' is also chosen when the first seconds run slowly.
const TIERS = {
  high: { dpr: 2, shadow: 4096, grass: 52000, farTrees: 170, ao: 'medium', halfAO: false, samples: 4 },
  medium: { dpr: 1.5, shadow: 2048, grass: 16000, farTrees: 110, ao: 'performance', halfAO: true, samples: 4 },
  low: { dpr: 1, shadow: 2048, grass: 5000, farTrees: 80, ao: 'performance', halfAO: true, samples: 0 },
}
const asked = new URLSearchParams(location.search).get('quality') // ?quality=high to force one
const small = matchMedia('(max-width: 700px), (pointer: coarse)').matches

export const fixed = Boolean(TIERS[asked])
export const firstTier = fixed ? asked : small ? 'medium' : 'high'
export const quality = (tier) => TIERS[tier]
