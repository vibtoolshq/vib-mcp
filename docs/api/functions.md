# Source module and function reference

All signatures are transcribed from the frozen source; return types marked inferred are described semantically rather than invented package declarations. These are internal maintenance interfaces (not package APIs). In TS signatures `?` means optional; a default applies when the argument is omitted. Errors are native Error/rejected promises unless noted. Type predicates return boolean at runtime.

## src/config.ts

[Source](../../src/config.ts). Uses Node fs, path, URL, crypto and timers. File errors, invalid JSON/shape, invalid config, missing variables and unsafe mutation conditions propagate. Paths are strings.

| Signature | Purpose / return / failure |
| --- | --- |
| `MAX_TIMEOUT_MS = 2_147_483_647` | Exported timer bound constant. |
| `isSafeTimeout(value: unknown): value is number` | True for integer 1..MAX_TIMEOUT_MS, false otherwise. |
| `isHttpUrl(value: unknown): value is string` | True for accepted absolute HTTP/S URL with host; false for invalid input. |
| `resolveConfigPaths(customConfigPath?: string): ConfigPaths` | Returns configPath and sibling envPath; explicit path relative to cwd, else script then cwd fallback. ConfigPaths is internal. |
| `loadServerDefinitions(customConfigPath?: string): { configPath: string; servers: Record<string, ServerConfig> }` | Reads/validates all definitions; no interpolation; missing/invalid file throws. |
| `parseEnvFile(envPath: string): Record<string, string>` | Parses simple dotenv; missing file yields empty map; IO errors propagate. |
| `interpolateEnv(value: string, envMap: Record<string, string>, collectedSecrets: Set<string>): string` | Replaces valid references using envMap then process env; mutates secret set; missing/empty variable throws. |
| `loadConfig(customConfigPath?: string, serverName?: string): ResolvedConfig` | Resolves all or selected server after whole-file validation; interpolates only header/env values, returns paths/server map/secret strings. Missing server or credential throws. |
| `saveServer(name: string, serverConfig: ServerConfig, customConfigPath?: string): Promise<string>` | Validates, locks, atomically upserts; returns resolved config path. Blank name or invalid/unavailable file/lock rejects. |
| `removeServer(name: string, customConfigPath?: string): Promise<boolean>` | Locked removal; false for missing file/name, true on successful replacement; invalid/unsafe file rejects. |
| `addSecret(secrets: Set<string>, value: string): void` | Adds nonempty value and supported variants to set; catches encoding failures, retains original. |
| `collectUrlSecrets(url: string, secrets: Set<string>): void` | Adds userinfo and sensitive query values; ignores invalid URL without reflecting it. |
| `collectConfigSecrets(customConfigPath?: string, strictRead = false): string[]` | Collects known credentials before validation; malformed JSON not echoed; missing file tolerated, other read failures propagate. strictRead reads directly and tolerates ENOENT. |
| `collectMutationConfigSecrets(customConfigPath?: string): Promise<string[]>` | Bounded retry of strict read on transient FS errors; never skips security collection. |
| `maskSecrets(text: string, secrets: string[]): string` | Replaces known nonempty spans with safe marker; returns unchanged text when no match. |

## src/client.ts

[Source](../../src/client.ts). SDK Client plus StreamableHTTPClientTransport, SSEClientTransport, StdioClientTransport. LifecycleOptions is internal RequestOptions intersected with required timeout:number and signal:AbortSignal.

| Signature | Purpose / return / failure |
| --- | --- |
| `createTransport(serverConfig: ServerConfig)` | Inferred union of SDK transport instances; remote URL construction can throw, stdio sets safe env + ignored stderr. Use validated config; do not rely on unreachable fallback for invalid type. |
| `withTimeout<T>(fn: (options: LifecycleOptions) => Promise<T>, timeoutMs: number, label = "MCP operation"): Promise<T>` | Supplies timeout and AbortSignal, races work against timer, clears timer; rejects on deadline or callback error. Callers validate timer bound. |
| `closeBounded(closeClient: () => Promise<void>, closeTransport: () => Promise<void>, budgetMs = 5000): Promise<void>` | Bounded primary close and fallback; throws if deadline/transport failure or timed-out primary completion unconfirmed. |
| `withMcpClient<T>(serverConfig: ServerConfig, timeoutMs: number, secrets: string[], fn: (client: Client, options: LifecycleOptions) => Promise<T>): Promise<T>` | Creates/owns client and transport, connects, runs callback with effective timeout, closes; returns callback result or redacted Error with cleanup context. |
| `pingServer(serverConfig: ServerConfig, timeoutMs: number, secrets: string[])` | Inferred promise of ok:true, latencyMs:number, SDK getServerVersion result (may be undefined); method-not-found fallback to listTools; other errors reject. |
| `collectToolPages(client: Client, options: LifecycleOptions)` | Inferred promise of SDK listTools result tools array; all pages with shared deadline, invalid/repeated cursor or 1000-page exhaustion rejects; no partial array. |
| `listServerTools(serverConfig: ServerConfig, timeoutMs: number, secrets: string[])` | Inferred promise of name/description strings array; description defaults empty; connection/pagination errors reject. |
| `describeServerTool(serverConfig: ServerConfig, toolName: string, timeoutMs: number, secrets: string[])` | Inferred promise of SDK Tool object found by exact name; not found rejects. |
| `callServerTool(serverConfig: ServerConfig, toolName: string, args: Record<string, unknown>, timeoutMs: number, secrets: string[])` | Inferred SDK callTool result promise, supplies arguments and lifecycle options; SDK/protocol errors reject; tool isError is a returned result handled by CLI. |
| `truncateText(text: string, maxChars: number): { text: string; truncated: boolean; originalLength: number }` | Pure string operation; positive cap slices UTF-16 code units and appends notice, zero disables; caller validates numeric input. |

## src/cli.ts and build.mjs

[CLI](../../src/cli.ts) has no exported names: private parse/dispatch, security context, safe JSON and text output, top-level await main. [Build](../../build.mjs) has no public exports; stages esbuild bundle and exact templates, embeds legal notices. Run them through documented CLI/npm scripts.

Internal functions are not redaction boundaries for all return data. In particular the CLI sanitizes tool results and dynamic JSON keys before output; a source-level caller must independently protect any data it receives. See [types](types-and-errors.md), [architecture](../architecture/overview.md) and [security](../guides/security.md).
