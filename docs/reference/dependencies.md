# Runtime, dependencies and compatibility

Package name vib-mcp-client, version 1.0.0, ESM, MIT. Node.js 20+ portable target; full hosted qualification on Node 20 and 22 across Ubuntu, Windows and macOS. Specific runner architectures are not asserted here; check toolchain evidence in the CI logs. Node 24.22.1 Windows narrow portable smoke passed in this documentation audit, not a full qualification. Package.json has no engines field; Node20 requirement is documented and build target rather than a package manager engine declaration.

| Dependency | Declared range | Locked version | Role |
| --- | --- | --- | --- |
| @modelcontextprotocol/sdk | ^1.32.2 | 1.32.2 | Runtime MCP client/transport implementation |
| @types/node | ^26.6.6 | 26.6.6 | Development typings |
| esbuild | ^0.28.2 | 0.28.2 | Bundle generation |
| tsx | ^4.23.15 | 4.23.15 | Source execution and TS test imports |
| typescript | ^7.0.2 | 7.0.2 | Typecheck (noEmit) |
| cross-spawn | transitive | 7.1.0 | SDK stdio launch dependency; qualified security patch |

Lockfile v3 contains 147 non-root package entries, including platform/optional/dev entries; not 147 bundled modules. The released bundle legal manifest reports 18 bundled dependency packages, 18 legal files, 262 mapped dependency inputs and embedded project MIT. Build verifies actual installed input versions/licenses against lockfile and permits MIT/ISC/BSD-2-Clause/BSD-3-Clause for bundled dependency notices. TypeScript is development-only, not shipped runtime. Exact [package metadata](../../package.json), [lockfile](../../package-lock.json), [third-party notices](../../THIRD_PARTY_NOTICES.md), [LICENSE](../../LICENSE).

Pinned npm ci for source; no runtime package installation for released client. Local stdio executables and any external servers have their own prerequisites and versions. Legacy SSE only when configured; no automatic HTTP-to-SSE fallback. Node 20/22 qualified on hosted OS images; other versions/filesystems/architectures not exhaustively qualified. Windows case-insensitive env override and bounded sharing-error retry implemented; POSIX executable and permission preservation checked. See [known limitations](../baseline.md).
