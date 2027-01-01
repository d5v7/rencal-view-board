# renCal Board view

A board view for [renCal](https://rencal.org) with columns for yesterday, today, tomorrow and the rest of the week.

![Board view in renCal](preview.png)

## Installation

Add the repository to `~/.config/rencal/plugins.toml`:

```toml
plugins = ["d5v7/rencal-view-board"]
```

## Development

Use Node 24, pnpm 12 and the NSH 0.10.1 CLI. The build runs the pinned renCal SDK with pnpm and stages its sources in `.nsh/`. `nsh/App.tsx` starts the NSH view. The original React entry in `src/index.tsx` still builds for Tauri.

```sh
pnpm install
pnpm check
pnpm build
```

The default SDK is `@rencomputer/rencal-sdk@0.5.0`. Until it is published, run `pnpm pack` in renCal’s `packages/sdk/` and set `RENCAL_SDK` to the resulting absolute `file:/path/to/package.tgz` before checking or building. CI packs the SDK from a pinned renCal revision.

Add the absolute path of this checkout to the `plugins` array in `~/.config/rencal/plugins.toml`. After a rebuild, switch to another view and back to reload the bundle.

## Releasing

The [release workflow](.github/workflows/release.yml) attaches `dist/board.nsh.js` for NSH on Linux and macOS and `dist/board.js` and `dist/board.css` for Tauri to every `v*` release. Keep all three filenames in sync with `rencal-plugin.toml`.

## Board details

Event titles wrap to use the available column width. Select a card in the NSH view to open event details and join a meeting. In the Tauri view, select the meeting icon and time to open a recognized link from the event URL, location or description in your browser.
