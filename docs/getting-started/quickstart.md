# First successful execution

After portable installation, replace the example `servers.json` with a configuration appropriate to your trusted MCP server. An empty local config, `{"servers":{}}`, is valid and `node .vib-mcp/vib-mcp.mjs servers --json` returns `[]`.

## Deterministic developer smoke

From a source checkout, copy the verified released bundle and config into a disposable project; copy the repository's [synthetic mock](../../tests/baseline/fixtures/mock-mcp.mjs) as `mock-mcp.mjs` at its root. Set `.vib-mcp/servers.json`:

```json
{"servers":{"local":{"type":"stdio","command":"node","args":["./mock-mcp.mjs","stdio"]}}}
```

From that project root (Node on PATH):

```sh
node .vib-mcp/vib-mcp.mjs --version
node .vib-mcp/vib-mcp.mjs servers --json
node .vib-mcp/vib-mcp.mjs list local --json
node .vib-mcp/vib-mcp.mjs describe local echo
node .vib-mcp/vib-mcp.mjs call local echo '{"value":"hello"}' --json
node .vib-mcp/vib-mcp.mjs ping local --json
```

Expected: version 1.0.0, local server entry, mock tools including echo, a tool object with inputSchema, `{"output":"hello","truncated":false,"originalLength":5}`, and a ping object with ok true and measured latency. The quoted call is POSIX shell syntax; pass JSON as a single argv element from Node or use shell-appropriate quoting on Windows. The mock is test-only and not an installed server. In this audit, the exact bundle on Windows Node 24.22.1 executed these logical operations using an absolute executable and mock path, plus help/add/remove/truncation (10/10 assertions). This is a narrow smoke, not full Node 24 qualification.

## Remote integration

```sh
node .vib-mcp/vib-mcp.mjs add demo https://example.invalid/mcp --token-env DEMO_TOKEN --json
node .vib-mcp/vib-mcp.mjs servers --json
node .vib-mcp/vib-mcp.mjs remove demo --json
```

The placeholder is deliberately non-live; add validates and writes configuration, not reachability. For real calls use a trusted real endpoint and local credentials. Set DEMO_TOKEN in sibling .env or process environment; never include the token in argv. Use ping, list, describe, then call the real tool. Remote examples are conditional on your server; no external live endpoint was tested for this docs audit. See [configuration](../configuration.md).
