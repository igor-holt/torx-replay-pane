export type View = 'results' | 'seeds' | 'claims'

declare module 'claude-code' {
  interface PluginState {
    'torx-replay-pane': { view: View }
  }
}
