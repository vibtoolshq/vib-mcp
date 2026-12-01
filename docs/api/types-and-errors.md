# Types and failure contracts

Source: [src/types.ts](../../src/types.ts). These six declarations are erased from the portable JavaScript bundle. No generated declaration package exists.

```ts
export interface HttpServerConfig {
  type: "http" | "sse";
  url: string;
  headers?: Record<string, string>;
  timeout?: number;
}
export interface StdioServerConfig {
  type: "stdio";
  command: string;
  args?: string[];
  env?: Record<string, string>;
  timeout?: number;
}
export type ServerConfig = HttpServerConfig | StdioServerConfig;
export interface ServersFile {
  servers: Record<string, ServerConfig>;
}
export interface GlobalOptions {
  json: boolean;
  maxChars: number;
  timeout: number;
  configPath?: string;
}
export interface ResolvedConfig {
  configPath: string;
  envPath: string;
  servers: Record<string, ServerConfig>;
  secrets: string[];
}
```

Runtime rules beyond TypeScript: nonblank server names/stdio command, absolute HTTP/S URLs, optional integer timeout 1..2147483647, string-valued headers/env, string args; see [configuration](../configuration.md). ResolvedConfig.secrets is sensitive and must never be serialized/logged. Defaults for CLI options: json false, maxChars 8000, timeout 30000, configPath omitted.

## Errors

| Boundary | Behavior |
| --- | --- |
| Invalid CLI command/arity/flag/JSON object | private UsageError; exit 2, stderr |
| Invalid stored config, missing server/variable, filesystem/lock failure | native Error, exit 1 |
| SDK initialize/request/protocol/pagination/deadline error | redacted Error, exit 1 |
| SDK tool result isError | exit 1; sanitized extracted output on stderr with truncation envelope in JSON mode |
| Cleanup failure after success | runtime error, not success |
| Success | exit 0; stdout (describe always JSON) |

Private LifecycleTimeout extends Error; private LifecycleClient extends SDK Client and joins one close promise. No exported exception types or custom event callbacks. Error output with --json usually is {error:string}; tool-level errors additionally include truncated/originalLength. Use exit status first, do not pattern-match untrusted raw messages as a stable typed error hierarchy. See [CLI](../cli-commands.md).
