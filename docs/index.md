# Vib MCP developer documentation

Vib MCP (`vib-mcp-client`, v1.0.0) is a portable TypeScript/Node.js MCP client CLI, not an MCP server, daemon, graphical application, or published npm SDK. It connects to named MCP servers, discovers tools, calls them and returns compact text or machine-readable results. A source build is for maintainers; integrators should use the [immutable GitHub release](https://github.com/vibtoolshq/vib-mcp/releases/tag/v1.0.0).

| Start here | Scope |
| --- | --- |
| [Installation and requirements](getting-started/installation.md) | Portable bundle, source setup, compatibility |
| [Quickstart](getting-started/quickstart.md) | Local deterministic example and remote setup |
| [CLI API](cli-commands.md) | All seven commands, six flag groups, outputs and errors |
| [Configuration](configuration.md) | All supported fields, dotenv and transport selection |
| [Integration and advanced usage](guides/integration.md) | Node subprocess adapter, JSON contracts, pagination |
| [Security and recovery](guides/security.md) | Credential handling, cancellation, filesystem behavior |
| [API and module reference](api/index.md) | All source exports, types and support boundaries |
| [Architecture](architecture/overview.md) | Module responsibilities and execution flow |
| [Dependencies and compatibility](reference/dependencies.md) | Declared ranges, exact lock, platform evidence |
| [Development and tests](development/testing.md) | Source build and test commands, fixtures and gates |
| [Contributing and release](development/release-process.md) | Protected PR, published bytes, maintenance |
| [Troubleshooting and FAQ](help/troubleshooting.md) | Diagnosing actual failures and limitations |
| [Frozen baseline and coverage](baseline.md) | Evidence, QA matrix, known limitations |

Read [MANIFEST](MANIFEST.md) for the full inventory. All examples are synthetic; never copy real credentials into docs. Historical records in project/ and notes/ remain historical; use the frozen baseline and terminal PR evidence to determine current state.
