# vib-mcp-client

A portable MCP command-line client that separates tool access from
IDE-specific configuration. Build once, drop `.vib-mcp/` into a repository,
and use the same commands from terminal-capable IDEs, agents, and scripts.
The bundle is a single `.mjs` file, requires Node.js 20+, and needs no
`node_modules/` at runtime.

See the [project mission](project/MISSION.md) for purpose, boundaries,
architecture, and end-to-end workflows. See the [locked specification](project/SPEC.md)
for the exact configuration, CLI, security, and exit-code contract.

## Key Features

- Multiple MCP server definitions in one portable `servers.json`.
- Streamable HTTP, legacy SSE, and local stdio transports.
- Authenticated servers with `.env` interpolation and no-auth endpoints.
- Compact tool discovery (`list` then `describe`), calls, health checks, and
  server management.
- `--json`, bounded output with `--max-chars`, and request timeouts.

## Quick Start

Build the bundle from this repository:

```sh
npm ci
npm run typecheck
npm run build
```

Copy `dist/.vib-mcp/vib-mcp.mjs` to the target project's `.vib-mcp/` folder.
Copy `templates/servers.json` there as `servers.json`; copy
`templates/.env.example` as `.env`, replace placeholders, and add
`.vib-mcp/.env` to the target project's `.gitignore`.

Add these two lines to the target project's `AGENTS.md`:

```markdown
- Use configured MCP tools through `node .vib-mcp/vib-mcp.mjs`.
- Read tool schemas before calling them; never read, print, or commit `.vib-mcp/.env`.
```

## Portable Drop-in Usage

Build the bundle, then place the output and configuration in the target
project:

```text
project-root/
└── .vib-mcp/
    ├── vib-mcp.mjs
    ├── servers.json
    └── .env
```

Copy `templates/servers.json` to `.vib-mcp/servers.json`. Copy
`templates/.env.example` to `.vib-mcp/.env` and replace its placeholder values.
The populated `.env` file contains secrets and must remain untracked.

## CLI Commands

Run the portable client with `node .vib-mcp/vib-mcp.mjs`:

| Command                                                      | Purpose                                      |
| ------------------------------------------------------------ | -------------------------------------------- |
| `servers`                                                    | List configured names, types, and endpoints. |
| `list <server>`                                              | List tool names and short descriptions.      |
| `describe <server> <tool>`                                   | Show the full JSON tool object, including its input schema.        |
| `call <server> <tool> [json_args]`                           | Call a tool with optional JSON arguments.    |
| `ping <server>`                                              | Check a server connection.                   |
| `add <name> <url> [--type http\|sse] [--token-env VAR_NAME]` | Add or update a remote server.               |
| `remove <name>`                                              | Remove a server definition.                  |

Global flags: `--json` for machine-readable output, `--max-chars <number>`
(default `8000`) to truncate large outputs with a notice, `--timeout <ms>`
(default `30000`) to abort hung requests, and `--config <path>` to choose a
custom `servers.json`. The default config path is `.vib-mcp/servers.json`,
resolved relative to the script or current working directory.

Exit codes are `0` for success, `1` for runtime or connection errors, and `2`
for invalid CLI usage.

## Security

Keep credentials in `.vib-mcp/.env` or the process environment. The CLI is designed to redact known configured credentials before output; do not put secrets in arbitrary arguments, URL paths or remote tool results. Unknown secrets cannot be reliably inferred. Never share raw credentials. The repository `.gitignore` excludes `.env` and
`.vib-mcp/.env`; ensure the target project also ignores its populated
`.vib-mcp/.env` file.

## Build and qualification status

Build staging is `dist/.vib-mcp/` only. A build rejects unexpected entries or linked/nonregular outputs rather than deleting user files. Remove stale material manually after inspection. On POSIX the bundle is executable; Windows uses `node`. See [release rules](project/RELEASE.md) and [qualification evidence](project/REL-QA-01-EVIDENCE.md). This project is free and open source under the [MIT License](LICENSE), Copyright (c) 2026 VibTools. See [third-party notices](THIRD_PARTY_NOTICES.md). No release is authorized by this development documentation.

## Final qualification and distribution

`describe` returns the full tool object, including input schema. The build embeds actual locked bundled-package license/notice texts as comments inside `vib-mcp.mjs` (no fourth portable file). The final audit compares esbuild input identities and embedded notice text hashes against installed files. FINAL-01 passed 648/648 tests and 12/12 dependency audits before the owner-confirmed LICENSE was added. LICENSE-inclusive qualification subsequently passed run 46491034985 (648/648). The v1.0.0 candidate contains the exact retained portable files. Official publication remains conditional on the new PR qualification, required review, branch protection and immutable release settings. Check live [GitHub Releases](https://github.com/vibtoolshq/vib-mcp/releases) for actual publication. See [license reconciliation](project/LICENSE-RECONCILIATION.md) and [final evidence](project/FINAL-01-EVIDENCE.md).
