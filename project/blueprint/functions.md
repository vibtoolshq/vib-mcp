# Functions

Function-level map: what each function does, where it is defined, and where it
is called. Verified against `src/` on 2026-11-26.

## `src/types.ts`

Type-only module — no functions.

## `src/config.ts`

| Function | Defined | Called by | Purpose |
| -------- | ------- | --------- | ------- |
| `isRecord` | config.ts (symbol) | `isStringRecord`, `validateServerConfig`, `parseRawServersFile`, `parseEnvFile` consumers | Type guard: non-null, non-array object. |
| `isStringRecord` | config.ts (symbol) | `validateServerConfig` | Type guard: object whose values are all strings (for `headers`/`env`). |
| `validateTimeout` | config.ts (symbol) | `validateServerConfig` | Optional timeout is an integer 1..2147483647 ms. |
| `validateServerConfig` | config.ts (symbol) | `parseRawServersFile`, `saveServer` | Validates one server entry by `type`; returns typed `ServerConfig`. |
| `parseRawServersFile` | config.ts (symbol) | `readServersFile` | `JSON.parse` + root/servers shape check; raw fields retained. |
| `readServersFile` | config.ts (symbol) | `loadServerDefinitions`, `loadConfig`, `saveServer`, `removeServer` | Reads raw file → validate known fields; ENOENT → friendly error. |
| `writeServersFile` | config.ts (symbol) | `saveServer`, `removeServer` | Writes raw JSON to exclusive same-directory temp, flushes, closes, renames; cleans owned temp on failure. |
| `resolveConfigPaths` | config.ts (symbol) | `loadServerDefinitions`, `loadConfig`, `saveServer`, `removeServer` | Resolves `configPath` (`--config` > script-adjacent > `./.vib-mcp/`) and sibling `envPath`. |
| `loadServerDefinitions` | config.ts (symbol) | `cli.ts` (`servers`, `list`, `describe`, `call`, `ping`) | Un-interpolated read for existence checks and `servers` listing. |
| `parseEnvFile` | config.ts (symbol) | `loadConfig` | Parses `.env` into key/value map; missing file → `{}`. |
| `interpolateEnv` | config.ts (symbol) | `loadConfig` | `${VAR}` substitution from envMap then `process.env`; throws on missing; collects secret values. |
| `loadConfig` | config.ts (symbol) | `cli.ts` `loadConfigured` | Full config pipeline → `ResolvedConfig` (paths, interpolated servers, secrets). |
| `saveServer` | config.ts (symbol) | `cli.ts` `add` | Async locked raw read/validate/upsert/replace. |
| `removeServer` | config.ts (symbol) | `cli.ts` `remove` | Async locked raw read/validate/remove/replace; false if absent. |
| `maskSecrets` | config.ts (symbol) | `client.ts` `withMcpClient`; `cli.ts` `writeJson`, `writeError`, `servers`, `list`, `describe`, `call`, `ping` | Masks nonempty known secrets, longest first at each match; avoids reprocessing inserted markers. |

## `src/client.ts`

| Function | Defined | Called by | Purpose |
| -------- | ------- | --------- | ------- |
| `createTransport` | client.ts (symbol) | `withMcpClient` | Maps `ServerConfig` to SDK transport; stdio platform defaults plus explicit env and stderr suppression. |
| `withTimeout` | client.ts (symbol) | `withMcpClient` | Phase deadline races against work, aborts SDK request signal on timeout, clears timer on completion. |
| `LifecycleClient.close` | client.ts (symbol) | SDK and cleanup | Join one public SDK close promise, observe rejected auto-close. |
| `closeBounded` | client.ts (symbol) | `withMcpClient` | Bound client close and remaining-budget transport fallback; uncertain cleanup is error. |
| `errorMessage` | client.ts (symbol) | `withMcpClient` | `Error.message` or `String(error)`. |
| `isMethodNotFound` | client.ts (symbol) | `pingServer` | Detects JSON-RPC `-32601`. |
| `withMcpClient` | client.ts (symbol) | `pingServer`, `listServerTools`, `describeServerTool`, `callServerTool` | Resolve effective timeout → bounded connect → bounded operation → mask primary error → bounded cleanup, surface cleanup failure. |
| `pingServer` | client.ts (symbol) | `cli.ts` `ping` | Health check; `client.ping` with `listTools` fallback; returns `{ ok, latencyMs, serverInfo }`. |
| `listServerTools` | client.ts (symbol) | `cli.ts` `list` | All pages projected to `[{ name, description }]`. |
| `describeServerTool` | client.ts (symbol) | `cli.ts` `describe` | Full tool object by name after complete traversal; throws `Tool "X" not found on server.` |
| `callServerTool` | client.ts (symbol) | `cli.ts` `call` | `client.callTool` under timeout; returns raw result (cli checks `isError`). |
| `truncateText` | client.ts (symbol) | `cli.ts` `call` | Caps text at `maxChars` with truncation notice. |

## `src/cli.ts`

| Function | Defined | Called by | Purpose |
| -------- | ------- | --------- | ------- |
| `parsePositiveInteger` | cli.ts (symbol) | `parseGlobalArguments` | Validates integer flag values (`--max-chars`, `--timeout`). |
| `requireFlagValue` | cli.ts (symbol) | `parseGlobalArguments`, `parseAddArguments` | Next arg as flag value; rejects missing/`--`-prefixed. |
| `parseGlobalArguments` | cli.ts (symbol) | `main` | Extracts global flags; rest → positionals. |
| `parseAddArguments` | cli.ts (symbol) | `runCommand` `add` | Parses `add` positionals + `--type`/`--token-env`. |
| `configuredSecrets` | cli.ts (symbol) | `loadConfigured` | Union of pre-validation, interpolated and configured secret variants. |
| `safeTarget` | cli.ts (symbol) | `runCommand` `servers` | Safe endpoint display: stdio command, or URL with credentials/query secrets stripped. |
| `writeJson` | cli.ts (symbol) | all JSON output paths | `sanitizeJson` → `JSON.stringify` → stream. |
| `writeError` | cli.ts (symbol) | `main` catch | Masked error to stderr; JSON shape when `--json`. |
| `loadConfigured` | cli.ts (symbol) | `list`, `describe`, `call`, `ping` | `loadConfig` + refresh `context.secrets`. |
| `getServer` | cli.ts (symbol) | all server commands | Resolve named server or throw listing available names. |
| `requireNoOptions` | cli.ts (symbol) | `servers`, `remove`, `list`, `describe`, `call` name positionals, `ping` | Reject stray `-` options for fixed-arity commands. |
| `extractToolText` | cli.ts (symbol) | `runCommand` `call` | Text blocks → masked joined string; structured/raw fallback sanitized before JSON serialization, then truncation. |
| `runCommand` | cli.ts (symbol) | `main` | Dispatch: `servers`, `add`, `remove`, `list`, `describe`, `call`, `ping`. |
| `main` | cli.ts (symbol) | top-level `await` | Standalone `--help`/`--version` shortcuts, parse, dispatch, exit codes (2 usage / 1 runtime). |

## `build.mjs`

| Function | Defined | Called by | Purpose |
| -------- | ------- | --------- | ------- |
| `bundleText` | build.mjs (symbol) | main flow | Extracts `vib-mcp.mjs` output text from esbuild result. |
| `normalizeShebang` | build.mjs (symbol) | main flow | Collapses shebangs to single `#!/usr/bin/env node`. |

Top-level: validateStage / validateTemplates → esbuild build → optional `createRequire` banner rebuild → write
bundle → copy `servers.json` + `.env.example` → log size.

### SEC-01 candidate function additions

| Function | Defined in | Used by | Responsibility |
| --- | --- | --- | --- |
| `addSecret` | config.ts | collectors and CLI | Register raw, URI/form and JSON-escaped variants. |
| `collectUrlSecrets` | config.ts | collector and CLI add | Known userinfo and sensitive query values. |
| `collectValue` | config.ts | `collectConfigSecrets` | Resolve references without aborting collection on missing sibling values. |
| `collectConfigSecrets` | config.ts | CLI main | Collect known context before structural validation. |
| `sanitizeJson` | cli.ts | `writeJson`, `extractToolText` | Sanitize values and dynamic keys, preserve structural keys/types, reject collision. |

Source symbol anchors replace stale line offsets for the three changed modules. Candidate runtime evidence is separate.

| CORE helper | Location | Responsibility |
| --- | --- | --- |
| `isHttpUrl`, `isSafeTimeout` | config.ts | Shared strict validation |
| `validateRawServersFile`, `readRawServersFile` | config.ts | Raw-preserving read with typed validation |
| `mutationPath`, `checkMutationTarget` | config.ts | Resolve parent aliases, reject non-regular/multiply linked target |
| `withMutationLock` | config.ts | Exclusive sibling lock, 5-second acquisition, owner cleanup |
| `collectToolPages` | client.ts | Traverse within existing deadline, 1000-page cap, no partial success |

| A01 helper | Location | Responsibility |
| --- | --- | --- |
| `isTransientFs`, `retryTransientFs` | config.ts | Allowlisted bounded retry of individual filesystem operations |
| `collectMutationConfigSecrets` | config.ts | Retry strict mutation-only pre-lock security read, fail closed |
| `withMutationLock` | config.ts | Await entire mutation and release owned lock; no transaction replay |

| REL helper | Location | Responsibility |
| --- | --- | --- |
| `ensureDirectory` | build.mjs | Require real directory or create missing directory |
| `validateStage` | build.mjs | Reject unexpected entries and linked/nonregular files; repeat around build |
| `validateTemplates` | build.mjs | Require regular, singly linked source templates |
| `inventory` | tests/release/rel-qa01.test.mjs | Exact three-file SHA-256 and byte inventory |

FINAL-01: `bundledNotices(metafile)` maps actual esbuild inputs to lockfile package roots, validates installed identity, gathers named license/notice files via `legalFiles`, and returns deterministic comment text and manifest. `final01-license-audit.mjs` independently reconstructs inputs and checks exact embedded notice content. CLI help clarifies existing describe output; command implementation unchanged.
