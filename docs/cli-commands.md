# CLI Commands Reference

Verified against the frozen runtime implementation and published v1.0.0 on 2026-12-01. See [baseline and QA](baseline.md).

Invoke the portable client as:

```sh
node .vib-mcp/vib-mcp.mjs [global options] <command> [arguments]
```

Version: `1.0.0`. Requirements: Node.js 20+.

## Global options

| Flag | Default | Behavior |
| ---- | ------- | -------- |
| `--json` | off | Emit machine-readable JSON to stdout (errors as JSON to stderr). |
| `--max-chars <n>` | `8000` | Cap call output text; `0` disables truncation. Truncated output ends with `... [truncated: showing N of M chars. Use --max-chars <n> to adjust]`. Also accepts `--max-chars=<n>`. |
| `--timeout <ms>` | `30000` | Bound each connection/operation phase; Per-server `timeout` in `servers.json` overrides it. Also accepts `--timeout=<ms>`. |
| `--config <path>` | `.vib-mcp/servers.json` | Custom `servers.json` path. Resolution order without it: `servers.json` beside the running script first, then `./.vib-mcp/servers.json` under the cwd. Also accepts `--config=<path>`. |
| `-h`, `--help` | — | Standalone: print help, exit 0. |
| `-v`, `--version` | — | Standalone: print `1.0.0`, exit 0. |

`--max-chars` accepts non-negative safe integers; `--timeout` accepts integer milliseconds 1–2147483647. Missing or invalid values are usage errors (exit 2).

## Commands

### `servers`

Lists configured servers. No command-specific arguments or options; global options are permitted.

- Text: one line per server — `name [type] target (auth: true|false)`.
- `target` is the command for `stdio`, or the URL for remote servers with
  credentials stripped and token-like query params replaced by
  `***REDACTED***`.
- `--json`: array of `{ name, type, target, auth }`.
- Empty config prints `No servers configured.`

Uses local server definitions; no MCP connection. Known credential context is collected from sibling `.env` and configured references before validation.

### `add <name> <url> [--type http|sse] [--token-env VAR_NAME]`

Adds or updates a **remote** server in `servers.json`.

- `--type` defaults to `http`; `sse` selects the legacy SSE transport.
- URL must be absolute `http:` or `https:`.
- `--token-env` must match `^[A-Za-z_][A-Za-z0-9_]*$`. It stores
  `headers.Authorization = "Bearer ${VAR_NAME}"` — the env var **name**, never
  a token value. Prints a reminder to add the variable to `.vib-mcp/.env`.
- Without `--token-env`, no headers are stored (no-auth server).
- `--json` output: `{ ok, name, type, configPath, tokenEnv?, reminder? }`.
- Creates parent directories of the config file if needed; preserves root and unrelated server fields and atomically writes pretty-printed JSON under a lock. Same-name upsert replaces that entry.

### `remove <name>`

Removes a server definition. Fails (exit 1) if the server does not exist.
`--json` output: `{ ok: true, removed: name }`.

### `list <server>`

Lists all pages of a server's tools: name + short description per line. Connects to the
server. `--json` outputs the array of `{ name, description }`. Prints
`No tools available.` when empty.

### `describe <server> <tool>`

Prints the full JSON tool object (name, description, inputSchema) for one
tool. Fails with `Tool "<tool>" not found on server.` if absent. Output is
pretty-printed JSON regardless of `--json`.

### `call <server> <tool> [json_args]`

Executes a tool.

- `json_args` must be a single JSON **object** argument; omit for no args.
- Text output: extracted text content blocks joined by newlines; falls back to
  `structuredContent` or raw JSON when no text blocks exist.
- `--json` output: `{ output, truncated, originalLength }`.
- If the tool result has `isError`, the text goes to **stderr** and the exit
  code is **1** (`--json` emits `{ error, truncated, originalLength }` to
  stderr).
- Output is truncated per `--max-chars`.

### `ping <server>`

Health check. Text: `OK <server> (<latency> ms)[ - <server name> <version>]`.
`--json`: `{ server, ok, latencyMs, serverInfo? }`; an undefined server version is omitted by JSON serialization. Latency measures ping or its fallback after connection, not startup/cleanup.

Internally tries `client.ping` first; if the server returns JSON-RPC `-32601`
(method not found), it falls back to `listTools`.

## Exit codes

| Code | Meaning |
| ---- | ------- |
| `0` | Success. |
| `1` | Runtime or connection error (bad server name, unreachable server, tool error, missing env var, etc.). |
| `2` | Invalid CLI usage (`UsageError`): unknown command/option, wrong arity, bad flag values, invalid JSON args. |

## Security notes

- Known configured credentials, including short values and supported encoded variants, are masked. JSON values and dynamic keys are sanitized before serialization; fixed contract keys and primitive types are preserved. Key collisions fail closed.
- Tool output is sanitized before truncation. Unknown remote secrets or credentials embedded in arbitrary arguments cannot be inferred reliably; do not put secrets in command arguments or arbitrary URL paths.
- Stdio child stderr is suppressed so raw diagnostics cannot bypass the CLI output boundary.
- `add --token-env` stores only the variable name.

### Timeout and cleanup (LIFE-01 accepted)

`--timeout` is the default for each connect/initialization and operation phase, not the entire CLI process. The server override takes precedence for both the SDK and wrapper. Ping fallback shares the operation deadline. Cancellation is requested on expiry; local transport cleanup is attempted within a separate maximum 5000 ms budget. Cleanup failure is a runtime error; remote cancellation is cooperative. Process startup and shutdown add overhead. See [LIFE-01 evidence](../project/LIFE-01-EVIDENCE.md) for actual acceptance.

### CORE-01 correctness rules (accepted)

List and describe traverse all pages within the same operation deadline, with at most 1000 pages and rejection of invalid/repeated cursors; no partial success output. Timeout accepts integer milliseconds 1 through 2147483647. Invalid usage (including blank required names, unknown options and mixed help/version) exits 2. Invalid stored configuration and runtime errors exit 1. Global flag forms and JSON argument handling are retained. Add/remove await locked atomic mutation; see configuration recovery instructions.

Build and dependency qualification status: [REL-QA-01 evidence](../project/REL-QA-01-EVIDENCE.md).

## Integration contract

Use one argv element for the JSON object; `--json` does not turn the returned tool content into a structured object: `output` is a string. `--max-chars` affects only `call` and counts UTF-16 code units; the appended notice makes the complete string longer than the requested cap. It is not a network or memory limit. `describe` exposes the complete sanitized SDK tool object, not just inputSchema. Do not assume a tool exists or a call is read-only: inspect the server-provided schema and authorize side effects. The CLI is a one-shot process, not a persistent MCP server or an importable SDK.
