# mechbench

Lightweight interactive battle workbench and Antigravity MCP App shell driven
by `mechcore rpc`.

`mechbench` is a single standalone Rust package (with zero Cargo
dependencies on any `mechcore-*` crate) plus a React + TypeScript + Vite web
frontend. `mechbench` spawns and supervises a `mechcore rpc` child process—
automatically restarting it whenever the `mechcore` binary is rebuilt on disk—
and fetches profile metadata, catalogs, `ModPack` visual/i18n assets, document
conversions, and combat timelines exclusively over JSON-RPC.

## Structure

| Path | Role |
| --- | --- |
| `src/rpc_client.rs` | Managed `mechcore rpc` JSON-RPC 2.0 child process client (`initialize`, `catalog`, `assets`, `convert`, `timeline`) with `PATH` resolution and automatic binary `mtime` hot-restart |
| `src/service.rs` | RPC-backed session store, bounded pre-serialized timeline cache, background round prefetcher, and fail-closed `ModPack` visual asset reader |
| `src/api.rs` | Local Axum HTTP `/api/*` adapter and static SPA host |
| `src/mcp.rs` | Built-in Antigravity MCP App (`aux_pane`) stdio server (`mechbench mcp`) serving `ui://mechbench/host.html` and the `show_battle` tool |
| `src/link.rs` | `mechbench link <file \| ->` CLI subcommand encoding layout/fight/match YAML into `#doc=` URLs |
| `src/library.rs` | Safe read-only `.yaml`/`.yml` replay directory scanning |
| `src/embedded.rs` | Optional compile-time embedding of `web/dist` |
| `package.nix` | Nix package building `web/` into a standalone `mechbench` binary with embedded UI (`nix build .`) |
| `web/` | React + TypeScript + Vite frontend (Replay Player + Hangar-style 3D/2D Unit Codex, EN/ZH toggle, `#doc=` hash deep-links, `?session=` and `mechbench:focus` postMessage focus, and Node visual/3D regression tests under `tests/*.test.mjs`) |

## Usage

Use a separate `mechcore` executable with RPC and timeline support. The
handshake requires `catalog`, `convert`, and `timeline`, plus `assets` for
profiles that advertise assets. Set an active profile with
`mechcore pack profile use` or set `MECHCORE_PROFILE` to a profile or pack path.

Build the web UI first so the release binary embeds it. Alternatively run
`nix build .` and use `./result/bin/mechbench`.

```sh
pnpm --dir web install --frozen-lockfile
pnpm --dir web typecheck
pnpm --dir web build
pnpm --dir web test
cargo build --locked --release --bin mechbench
```

### Nix binary cache

Run `nix build --accept-flake-config .` to use the signed binary cache at
`https://qbisi.cachix.org` with the public key declared in `flake.nix`.
Only pushes to `master` run the Nix builds and publish to Cachix for
x86_64 Linux, ARM64 Linux and Apple Silicon. The GitHub environment
`cachix` allows only `master` and supplies the variable `CACHIX_CACHE_NAME`
and secret `CACHIX_AUTH_TOKEN`. Pull requests run Rust and web checks.

### 1. Local HTTP Workbench

```sh
./target/release/mechbench --port 3100
```

Open `http://127.0.0.1:3100` in any browser or IDE preview pane. `mechbench`
resolves `mechcore` in strict order: `--mechcore <path>`, `MECHCORE_BIN`, then
`PATH`. Rebuilding that binary automatically restarts `mechcore rpc` and
invalidates stale cached timelines on the next request.

### 2. Antigravity Side-Pane MCP App (`mechbench mcp`)

Register `mechbench mcp` in a plugin's `mcp_config.json` (Antigravity manages
its lifecycle with zero background agent daemon tasks):

```json
{
  "mcpServers": {
    "mechbench": {
      "command": "/path/to/mechbench",
      "args": ["mcp", "--profile", "/path/to/profile.json", "--mechcore", "/path/to/mechcore"]
    }
  }
}
```

Calling `show_battle` with `{ "path": "...", "round": 0, "autoplay": true }` or
inline `{ "content": "<yaml>", "name": "debug.yaml" }` opens or hot-switches
the battle directly inside Antigravity's right-hand `aux_pane`.

### 3. Opening a Layout, Fight, or Match by URL (`#doc=`)

```sh
mechbench link path/to/layout.yaml --round 0 --autoplay 1
mechbench link - --name debug.yaml < layout.yaml
```

Supported hash parameters: `doc` (required, auto-detects `gzip`, raw deflate,
or UTF-8 / `raw=1`), `name`, `seed`, `round` (0-based index), `autoplay`
(`0`/`1`), and `raw` (`1`).

For hot-reloading Vite development against `mechbench`:

```sh
# Run in separate terminals
cargo run -- --port 3100 --no-static
pnpm --dir web dev
```

## Boundaries

- **Zero `mechcore` crate linkage**: `mechbench` has zero Cargo
  dependencies on any `mechcore-*` crate and delegates profile resolution,
  catalog export, visual asset manifest/file reading, document conversion, and
  combat timeline simulation exclusively to `mechcore rpc`.
- **Standard YAML inputs only**: accepts `layout`, `fight`, and `match` YAML
  documents (binary replay formats must be converted to YAML externally).
- Format Rust changes with
  `cargo fmt --all`.
- Run frontend checks via `pnpm --dir web typecheck`, `build`,
  and `test`.
