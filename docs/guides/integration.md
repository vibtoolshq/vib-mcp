# CLI integration and advanced usage

The public developer boundary is the process interface, not a TypeScript import. Execute one process per operation, check exit status before parsing, and avoid shell interpolation. Example Node ESM adapter (from a trusted project root):

```js
import { spawnSync } from 'node:child_process';
const args = ['.vib-mcp/vib-mcp.mjs', '--json', 'call', 'local', 'echo',
  JSON.stringify({ value: 'hello' })];
const r = spawnSync(process.execPath, args, {
  encoding: 'utf8', timeout: 90000, maxBuffer: 4 * 1024 * 1024
});
if (r.error) throw r.error;
if (r.status !== 0) throw new Error(r.stderr || 'Vib MCP failed');
const result = JSON.parse(r.stdout);
console.log(result.output);
```

Prerequisite: the synthetic local server in [quickstart](../getting-started/quickstart.md). The adapter pattern is source-reviewed; the equivalent argv call was executed in the smoke harness, not this exact snippet. Use asynchronous spawn for nonblocking application integrations, and apply your own bounded output capture and process watchdog. Never pass untrusted executable/config path or raw credentials in arguments.

## Capability map

| Operation | Inputs | Output and integration note |
| --- | --- | --- |
| servers | local definitions | array of name/type/target/auth; no network |
| add/remove | name and remote URL or existing name | awaited file mutation; exit 1 when remove missing |
| ping | selected server | ok, latencyMs, optional serverInfo; ping fallback only when method unavailable |
| list | selected server | name/description array from every page |
| describe | server + exact tool name | complete sanitized tool object; always JSON |
| call | server + tool + optional JSON object | output string, truncation metadata; isError exits 1 |

Use `--config /path/to/servers.json` for explicit isolation; sibling .env follows the config. Per-server timeout overrides global timeout for connect and operation. List/describe traverse at most 1000 pages under one operation deadline; invalid/repeated cursors fail without partial results. The client does not validate arbitrary tool arguments against inputSchema before call; the remote server validates its tool contract. There is no persistent session API, resources/prompts discovery command, OAuth login flow, server-side tool registration, automatic transport negotiation, streaming output event hook or framework plugin in this implementation. HTTP/SSE header authentication and local process env are configured explicitly. No API guarantees for imported internals.

For terminal-capable IDEs/agents, use the same argv protocol: servers → list → describe → call, only authorized actions, no secret reads/prints. Commands are not implicitly safe or idempotent: tool execution may have side effects even if a timeout is reported. See [CLI reference](../cli-commands.md) and [security](security.md).
