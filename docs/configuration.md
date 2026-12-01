# Configuration Reference

Verified against `src/config.ts`, `src/types.ts`, `project/SPEC.md`, and
`templates/` at the [2026-12-01 frozen baseline](baseline.md).

## Portable layout

A dropped-in project contains:

```text
project-root/
└── .vib-mcp/
    ├── vib-mcp.mjs      # bundled CLI (from npm run build)
    ├── servers.json     # server definitions
    ├── .env.example     # shipped placeholder
    └── .env             # optional local secrets; never committed
```

The bundle is self-contained (no `node_modules/` needed) and requires
Node.js 20+.

## `servers.json`

Top-level shape: `{ "servers": { "<name>": <config> } }`. Each server has
exactly one `type`.

### `http` — Streamable HTTP (recommended remote)

```json
{
  "type": "http",
  "url": "https://mcp.example.com/mcp",
  "headers": { "Authorization": "Bearer ${VPS_MCP_TOKEN}" }
}
```

- Required: `url` (absolute HTTP or HTTPS URL, validated by `isHttpUrl`).
- Optional: `headers` (string→string map), `timeout` (integer 1..2147483647 ms;
  overrides global `--timeout` for this server).
- Uses `StreamableHTTPClientTransport`; headers go into `requestInit`.

### `sse` — legacy Server-Sent Events

Same fields as `http`; uses `SSEClientTransport`. Choose only for servers
that require the legacy SSE transport.

### `stdio` — local process

```json
{
  "type": "stdio",
  "command": "node",
  "args": ["./mcp-server.mjs"],
  "env": { "NODE_ENV": "production" }
}
```

- Required: `command` (non-empty string).
- Optional: `args` (string array), `env` (string→string map), `timeout`.
- Uses `StdioClientTransport`. `env` values may contain `${VAR}` interpolations. At spawn time only the SDK platform default environment plus explicitly configured `env` values are forwarded; explicit values win. Windows keys are normalized case-insensitively. Raw child stderr is suppressed.
- Explicitly configure any additional variables the trusted child requires. This reduces environment exposure but is not an OS sandbox; only run trusted stdio commands/configurations.

### `${VAR}` interpolation

Any string inside `headers` (remote) or `env` (stdio) may reference
`${ENV_VAR}`. Resolution order: values from the sibling `.env` file first,
then `process.env`. Missing or empty variables throw:

```
Missing required environment variable: <NAME>. Add it to .vib-mcp/.env or set it in the process environment.
```

## `.env` file

- Lives next to `servers.json` (i.e. `.vib-mcp/.env`).
- Parsed line-by-line: `KEY=value`; blank lines and `#` comments skipped;
  `KEY` must be non-empty; surrounding whitespace trimmed.
- Values may be single- or double-quoted (quotes stripped; `\"`, `\\`, `\'`
  escapes honored inside double processing). Unquoted values may have an
  inline ` # comment` stripped.
- A UTF-8 BOM is tolerated.
- Missing file is fine — all variables then come from `process.env`.
- **Never commit it.** `.gitignore` already covers `.env` and
  `.vib-mcp/.env`; ensure target projects do too.

## Config path resolution

Without `--config`:

1. If `servers.json` exists beside the running `vib-mcp.mjs` script, use it.
2. Otherwise use `./.vib-mcp/servers.json` relative to the current working
   directory.

`.env` is always looked up as a sibling of the resolved `servers.json`.
`--config <path>` overrides `servers.json` (resolved against cwd); `.env`
still resolves next to it.

## Validation rules (config load fails → exit 1)

- File must be valid JSON with a top-level `servers` object.
- Server names must be non-empty.
- `type` must be `http`, `sse`, or `stdio`.
- `http`/`sse`: absolute HTTP/HTTPS URL; raw whitespace/control characters, backslashes, missing host or unsupported scheme are rejected. `headers` string→string if present.
- `stdio`: `command` non-empty string; `args` string array; `env`
  string→string.
- `timeout` (optional number): integer 1..2147483647 ms if present.

## Templates

`templates/servers.json` ships three examples:

- `private-vps` — http + `Authorization: Bearer ${VPS_MCP_TOKEN}`.
- `public` — http, no auth.
- `local-files` — stdio `npx -y @modelcontextprotocol/server-filesystem .`.

`templates/.env.example` is copied into builds as `.env.example` — a
placeholder template only; real values never ship.

### Lifecycle deadlines (LIFE-01 accepted)

Per-server `timeout` takes precedence over the global setting for SDK request options and phase deadlines. Connect and operation each receive their own budget. Ping fallback shares the operation budget. Bounded client close and transport fallback have a separate maximum 5000 ms cleanup budget. CORE-01 adds shared safe timer bounds and absolute HTTP/HTTPS URL validation. The stdio environment and stderr boundary remains unchanged. This does not guarantee cancellation of remote side effects or arbitrary child descendants.

### CORE-01 mutation and recovery (accepted)

Add/remove preserve unknown root fields and unrelated server entries. Same-name add replaces the target entry. Writers acquire `<config>.lock` exclusively, wait at most about 5 seconds, reread and validate the raw file, then flush a same-directory exclusive temporary file and rename it over the original. Existing POSIX permissions are preserved; new files use owner-only mode. Non-regular and multiply linked targets are rejected. This protects cooperating local writers; direct editors, hostile directory changes, filesystem/power-loss durability and network filesystem locking are not guaranteed. A killed writer can leave a lock and temporary file. Do not remove a lock while a writer is active. Confirm all writers are stopped, validate/back up the original config, then manually remove only the abandoned sibling lock/temp and retry. No automatic stale takeover. Never publish config or temp contents.

### CORE-01-A01 Windows compatibility (accepted)

Mutation-only security reads and checked stat/read/rename/owned lock cleanup tolerate bounded EBUSY retries and Windows EPERM/EACCES sharing/access errors. Each such operation has about 750 ms retry budget; acquisition remains about 5 seconds. The lock remains held across the asynchronous mutation. Retry the same flushed temporary file, not the entire mutation; do not delete the original as a rename workaround. If lock cleanup fails after a possible commit, inspect the configuration and confirm no writer remains before manual recovery; do not blindly repeat the mutation. Persistent errors are not masked as success. No claim of all filesystem or crash durability. Native frozen Windows CLI reproduced EPERM at rename; corrected CI passed 400/400. Earlier failed run's exact errno remains unknown; see project/CORE-01-EVIDENCE.md.

### Build staging safety

Only the three regular staged files are accepted. A build rejects unexpected files/directories or linked outputs; inspect and remove stale entries manually. Do not store real `.env` in build staging. See [release rules](../project/RELEASE.md) for qualification and licensing gates.

## Parser and runtime nuances

`loadServerDefinitions` validates all definitions without interpolation. Network commands validate all definitions and resolve only the selected server; missing credentials for an unrelated server do not prevent selection. `.env` values take precedence even when empty (empty references fail), duplicate keys are last-wins, and malformed/no-equals lines are skipped. The parser is not a shell, does not expand `export`, variables recursively or multiline values, and does not mutate `process.env`. Only header/env values interpolate, not keys, URLs, executable names or arguments. Unknown raw fields are ignored by typed loads and retained on unrelated raw entries by mutation. Stdio `args` default to `[]`, explicit env overlays the SDK platform allowlist; `timeout` defaults to the global timeout. The template's remote URLs are placeholders and its `npx` server may require npm/network and external package trust; those are not bundled servers. See [security and recovery](guides/security.md).
