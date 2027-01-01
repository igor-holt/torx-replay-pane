import { PAIRS } from './data'

export type Seed = { seed: number; inherit: number; restart: number; delta: number }

// delta = restart - inheritance, so a positive value favors inheritance.
export const seeds: Seed[] = PAIRS.map(([inherit, restart], seed) => ({
  seed,
  inherit,
  restart,
  delta: restart - inherit,
}))

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

export const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)

  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2
}

// Exact two-sided sign test; ties are left out.
export const signTest = (wins: number, losses: number) => {
  const n = wins + losses
  let term = 1
  let tail = 1
  for (let k = 1; k <= Math.min(wins, losses); k++) {
    term = (term * (n - k + 1)) / k
    tail += term
  }

  return Math.min(1, (2 * tail) / 2 ** n)
}

const deltas = seeds.map(s => s.delta)
const outlier = seeds.reduce((a, b) => (b.delta > a.delta ? b : a))
const wins = deltas.filter(d => d > 0).length
const losses = deltas.filter(d => d < 0).length

export const stats = {
  inherit: mean(seeds.map(s => s.inherit)),
  restart: mean(seeds.map(s => s.restart)),
  delta: mean(deltas),
  median: median(deltas),
  wins,
  losses,
  ties: seeds.length - wins - losses,
  p: signTest(wins, losses),
  outlier,
  deltaWithoutOutlier: mean(seeds.filter(s => s !== outlier).map(s => s.delta)),
}
