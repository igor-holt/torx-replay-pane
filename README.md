# TORX Replay Pane

A Claude Code mod that keeps the TORX Replay benchmark beside your chat. The benchmark is a 30-seed CPU experiment comparing two evolutionary searches over a fixed HyperNEAT architecture: one where offspring inherit and mutate weights, and a "restart" control that keeps the same elites but replaces every other genome with a fresh draw. Both had the same evaluation budget and the same starting populations.

Type `/torx-replay` to open the pane. It has three views:

- **Results**: mean held-out error for each method, with the paired statistics.
- **Seeds**: the improvement on each of the 30 seeds, largest first.
- **Claims**: what the data supports, contradicts and leaves open.

## What the data says

Inheritance beat restart on 28 of 30 seeds, with a mean improvement of 0.0129 MSE. A hand-wired uniform-block baseline, which is given the module labels, still has about half the error of either evolved network. Seed 24 is an outlier; without it the mean improvement is 0.0112.

The pane recomputes both search means, the win count and the sign test from the bundled seed pairs. The uniform-block and zero baselines and the confidence interval are the values the experiment reported. Recomputing statistics is not an independent replay of the training.

## Data and privacy

The data is a fixed snapshot of the [published experiment file](https://torx-replay.igorholt.chatgpt.site/experiment.json), taken on 1 January 2027. The mod makes no network requests, reads no files, and collects nothing. It only remembers which view is open, for the current session.

## Install

At the prompt of a terminal session:

```
/plugin install torx-replay-pane --marketplace igor-holt/torx-replay-pane
```

From a shell:

```
claude plugin install torx-replay-pane --marketplace igor-holt/torx-replay-pane
```

In the desktop app, click + next to the prompt box, then Plugins, Add marketplace with `igor-holt/torx-replay-pane`, then Add plugin.

Answer `y` to add the marketplace, then choose a scope.

## Troubleshooting and support

If no pane can open where you are, `/torx-replay` answers with a one-line text summary instead. If the command is missing, check that the plugin is enabled, then start a new session.

Report problems on the [issues page](https://github.com/igor-holt/torx-replay-pane/issues).

TORX Replay is a software research project. It is not connected with the TORX brand of fasteners and tools.

## License

MIT
