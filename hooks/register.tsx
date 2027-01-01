import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { View } from '../types'
import { REPORTED } from './data'
import { seeds, stats } from './stats'

const ID = 'torx-replay-pane'
const TITLE = 'TORX Replay'
const view = atom({ plugin: 'torx-replay-pane', key: 'view' } as const, 'results')

const VIEWS: { id: View; label: string }[] = [
  { id: 'results', label: 'Results' },
  { id: 'seeds', label: 'Seeds' },
  { id: 'claims', label: 'Claims' },
]

const ARMS = [
  { name: 'Uniform block, as reported', mse: REPORTED.uniform, color: 'success' },
  { name: 'Inheritance', mse: stats.inherit, color: 'claude' },
  { name: 'Restart', mse: stats.restart, color: 'inactive' },
  { name: 'Zero, as reported', mse: REPORTED.zero, color: 'inactive' },
] as const

const CLAIMS = [
  { mark: 'Supported', color: 'success', text: 'Inheritance beats restart on this task, at equal evaluation budgets.' },
  { mark: 'Verified', color: 'success', text: 'Both search means, the win count and the sign test, recomputed here from all 30 seed pairs. Baseline means and the interval are as reported.' },
  { mark: 'Contradicted', color: 'error', text: 'HyperNEAT beats hand-wired structure. The uniform block has about half the error, though it is given the module labels.' },
  { mark: 'Unverified', color: 'warning', text: 'Generalization to other task families, and lower compute cost.' },
  { mark: 'Pending', color: 'warning', text: 'Independent replay. Recomputing statistics does not re-run the training.' },
] as const

const NEXT = [
  'Direct genetic algorithm, to isolate the CPPN encoding',
  'Optimized uniform-block baseline',
  'Independent seed-level replay',
]

const mse = (x: number) => x.toFixed(4)
const signed = (x: number) => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(4)}`
const percent = (x: number) => `${Math.round(Math.max(0, Math.min(1, x)) * 100)}%`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'torx-replay',
      description: 'Show the TORX Replay 30-seed benchmark in a pane',
    })

    return next(e)
  })

  on('command.run', { command: 'torx-replay' }, async $ => {
    const { isPlaced } = await $.ui.open({ id: ID, title: TITLE })

    return {
      text: isPlaced
        ? 'TORX Replay pane opened.'
        : `TORX Replay: inheritance won ${stats.wins} of ${seeds.length} seeds (mean improvement ${mse(stats.delta)}), but the uniform block is still best at ${mse(REPORTED.uniform)} MSE.`,
    }
  })

  on('ui.render', { component: 'Pane', requestId: ID }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const current = await read($, view)
    const isTerminal = e.surface === 'terminal'
    const track = isTerminal ? 'userMessageBackground' : 'promptBorder'
    const thick = isTerminal ? 1 : 0.3

    const bar = (share: number, color: 'success' | 'claude' | 'inactive' | 'error') => (
      <Box width="100%" height={thick} backgroundColor={track}>
        <Box width={percent(share)} height={thick} backgroundColor={color} />
      </Box>
    )

    const fact = (name: string, value: string) => (
      <Box justifyContent="space-between" gap={2}>
        <Text dimColor>{name}</Text>
        <Box flexShrink={0}>
          <Text tabular>{value}</Text>
        </Box>
      </Box>
    )

    const results = () => (
      <Box flexDirection="column" gap={1}>
        <Text weight="semibold">Inheritance beats restart. Neither beats the uniform block.</Text>
        <Box flexDirection="column" gap={isTerminal ? 0 : 1}>
          <Text dimColor>Mean held-out MSE, lower is better</Text>
          {ARMS.map(arm => (
            <Box flexDirection="column">
              {fact(arm.name, mse(arm.mse))}
              {bar(arm.mse / REPORTED.zero, arm.color)}
            </Box>
          ))}
        </Box>
        <Box flexDirection="column">
          <Text weight="semibold">Inheritance vs. restart</Text>
          {fact('Seeds won', `${stats.wins} of ${seeds.length}`)}
          {fact('Mean improvement', mse(stats.delta))}
          {fact('95% interval, as reported', `${mse(REPORTED.ci[0])} to ${mse(REPORTED.ci[1])}`)}
          {fact('Median improvement', mse(stats.median))}
          {fact(`Mean without seed ${stats.outlier.seed}`, mse(stats.deltaWithoutOutlier))}
          {fact('Sign test, two-sided p', stats.p.toExponential(1))}
        </Box>
      </Box>
    )

    const seedList = () => (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>
          Improvement in MSE from inheritance, largest first. Seed {stats.outlier.seed} alone is{' '}
          {percent(stats.outlier.delta / (stats.delta * seeds.length))} of the total.
        </Text>
        <Box flexDirection="column">
          {[...seeds]
            .sort((a, b) => b.delta - a.delta)
            .map(s => (
              <Box gap={1} alignItems="center">
                <Box width={8} flexShrink={0}>
                  <Text tabular dimColor>Seed {s.seed}</Text>
                </Box>
                <Box flexGrow={1}>
                  {bar(Math.abs(s.delta) / stats.outlier.delta, s.delta > 0 ? 'claude' : 'error')}
                </Box>
                <Box width={8} flexShrink={0} justifyContent="flex-end">
                  <Text tabular color={s.delta > 0 ? undefined : 'error'}>{signed(s.delta)}</Text>
                </Box>
              </Box>
            ))}
        </Box>
      </Box>
    )

    const claims = () => (
      <Box flexDirection="column" gap={1}>
        {CLAIMS.map(c => (
          <Box flexDirection="column">
            <Text color={c.color} weight="semibold">{c.mark}</Text>
            <Text>{c.text}</Text>
          </Box>
        ))}
        <Box flexDirection="column">
          <Text weight="semibold">Next experiments (P0)</Text>
          {NEXT.map(n => (
            <Text>• {n}</Text>
          ))}
        </Box>
      </Box>
    )

    return (
      <Box flexDirection="column" gap={1}>
        <Box gap={1} flexWrap="wrap">
          {VIEWS.map(v => (
            <Button
              key={v.id}
              label={v.id === current ? `• ${v.label}` : v.label}
              variant={v.id === current ? 'primary' : 'secondary'}
              onPress={() => update($, view, () => v.id)}
            />
          ))}
        </Box>
        {current === 'seeds' ? seedList() : current === 'claims' ? claims() : results()}
        <Text dimColor size="caption">Bundled snapshot, 1 Jan 2027. One synthetic task, CPU.</Text>
      </Box>
    )
  })
}
