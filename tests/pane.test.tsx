import { expect, test } from 'claude-code/testing'

import { PAIRS, REPORTED } from '../hooks/data'
import { signTest, stats } from '../hooks/stats'

const PANE = {
  plugin: 'torx-replay-pane',
  component: 'Pane',
  requestId: 'torx-replay-pane',
  props: {
    title: 'TORX Replay',
    isFocused: false,
    bodyColumns: 48,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const near = (a: number, b: number) => expect(Math.abs(a - b) < 1e-12).toBe(true)

test('the seed pairs reproduce the reported summary', () => {
  expect(PAIRS.length).toBe(30)
  near(stats.inherit, REPORTED.inherit)
  near(stats.restart, REPORTED.restart)
  near(stats.delta, REPORTED.delta)
  expect(stats.wins).toBe(REPORTED.wins)
  expect(stats.losses).toBe(2)
  expect(stats.ties).toBe(0)
  expect(stats.p.toExponential(2)).toBe('8.68e-7')
  expect(signTest(1, 1)).toBe(1)
  expect(stats.outlier.seed).toBe(24)
})

test('each view draws on every surface', async $ => {
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    // Results is the first view, before any press.
    for (const shown of ['28 of 30', '0.0377', '0.0767', '0.0896', '0.1452', '0.0129', '0.0100', '0.0112', '0.0086 to 0.0180', '8.7e-7']) {
      expect((await ui.findAll({ type: 'Text' })).map(t => t.text)).toContain(shown)
    }
    expect(await ui.find({ type: 'Button', text: /^• Results$/ })).toBeDefined()

    await ui.press({ key: 'seeds' })
    const rows = (await ui.findAll({ type: 'Text', text: /^Seed \d+$/ })).map(t => t.text)
    expect(rows.length).toBe(30)
    expect(rows[0]).toBe('Seed 24')
    expect(rows[29]).toBe('Seed 16')
    expect(await ui.find({ type: 'Text', text: /^−0\.0126$/ })).toBeDefined()

    await ui.press({ key: 'claims' })
    expect(await ui.find({ type: 'Text', text: /^Contradicted$/ })).toBeDefined()

    // The view is kept in state, so put it back for the next surface.
    await ui.press({ key: 'results' })
    await ui.unmount()
  }
})

test('the command opens the pane, and answers in text where there is none', async ($, on) => {
  let isPlaced = true
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)

    return { value: isPlaced ? { isPlaced } : { isPlaced, reason: 'no panes' } }
  })

  const run = () => $.command.run({
    command: 'torx-replay',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  expect((await run()).text).toBe('TORX Replay pane opened.')
  expect(opened).toEqual([PANE.requestId])
  isPlaced = false
  expect((await run()).text).toMatch(/28 of 30 seeds/)
})
