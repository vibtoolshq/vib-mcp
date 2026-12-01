# Architecture and execution flow

Vib MCP is a one-shot local process which bridges terminal/automation callers to the Model Context Protocol via the bundled SDK. No database, account system, web service, server registry network, persistent worker or plugin runtime is implemented.

```mermaid
flowchart TD
  A[Developer or agent argv] --> B[src/cli.ts parse and dispatch]
  B --> C[src/config.ts validate and resolve]
  C --> D[(servers.json and optional .env)]
  B --> E[src/client.ts lifecycle]
  E --> F[SDK client and transport]
  F --> G[Trusted MCP server]
  G --> F
  F --> E
  E --> B
  B --> H[Sanitized stdout or stderr and exit]
```

| Module / area | Responsibility |
| --- | --- |
| src/types.ts | structural config and option declarations |
| src/config.ts | path resolution, validation, dotenv interpolation, credential masking, atomic locked persistence |
| src/client.ts | SDK transport selection, per-phase deadlines, pagination, ping/list/describe/call, cleanup |
| src/cli.ts | argument handling, command dispatch, text/JSON output and error classification |
| build.mjs + templates/ | esbuild bundle, deterministic stage allowlist, actual dependency legal notices |
| tests/ | Node test runner, fixtures, mock MCP transports, fault/timeout/security regression |
| .github/workflows/ | historical phase workflows, current six-matrix PR qualification, version-specific publication |
| release/v1.0.0/ | immutable three-file snapshot; not staging |
| project/ and notes/ | historic specification, baseline, scope and acceptance evidence |

Startup handles standalone help/version without loading config; otherwise parses global flags, collects security context (mutation-aware retry), dispatches command. Servers/add/remove are local operations; remote commands resolve selected config, construct transport, connect/init, execute one operation, close client/transport, then serialize. Connect and operation budgets are separate; all discovery pages share the latter. No partial successful pagination results.

Configuration mutation uses exclusive .lock and read/validate/write/flush/rename while locked. Retry individual transient FS operations only; errors may indicate already-committed mutation if cleanup failed. Stdio receives controlled environment; output masking occurs at CLI boundary. See [security](../guides/security.md).

Build uses esbuild entry src/cli.ts, Node platform, ESM, target node20, no minification, metafile. A createRequire banner is injected if needed, shebang normalized, dependency inputs mapped to lockfile and verified license texts embedded as comments, templates copied. The build refuses unexpected staging files and requires exclusive staging ownership. It never writes release/. See [release process](../development/release-process.md).
