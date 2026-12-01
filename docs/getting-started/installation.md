# Installation and environment

## Portable integration (recommended)

Download [vib-mcp-v1.0.0.zip](https://github.com/vibtoolshq/vib-mcp/releases/download/v1.0.0/vib-mcp-v1.0.0.zip) and [SHA256SUMS.txt](https://github.com/vibtoolshq/vib-mcp/releases/download/v1.0.0/SHA256SUMS.txt) from the immutable release. SHA-256 must be `beef74dfc6f936b8f26122f5fa8cfda696530f136889df94c1f7546d1e09901a`. On Linux/macOS with coreutils use `sha256sum -c SHA256SUMS.txt` (macOS also supports `shasum -a 256 vib-mcp-v1.0.0.zip`); Windows PowerShell: `Get-FileHash .\vib-mcp-v1.0.0.zip -Algorithm SHA256`. Compare the checksum before extraction.

Extract the three entries into the target project's .vib-mcp directory (the archive already includes that directory). Keep `vib-mcp.mjs`, `servers.json`, `.env.example`. Create a sibling .env only if needed and ignore it in Git. No runtime npm install or node_modules is required by the client. Do not overwrite a populated config or env when upgrading. Version check: `node .vib-mcp/vib-mcp.mjs --version` prints `1.0.0`. On POSIX the bundle also has executable mode; use Node explicitly on Windows. Removing the copied directory removes the client; back up configuration first, do not remove other files or servers. No global installation/uninstaller is provided.

## Source maintenance

Use a clean checkout of the canonical repository with Node.js 20 or 22 and npm. The package uses lockfile v3, strict TypeScript and esbuild. Run:

```sh
npm ci --engine-strict --no-audit --no-fund
npm run typecheck
npm run build
node dist/.vib-mcp/vib-mcp.mjs --version
```

Source mode: `npm run dev -- --version`; pass `--config` for a custom definition. No npm package publication, package exports, bin mapping, generated declarations, pip install, plugin installer, or global CLI command is provided by package.json. Avoid npm install updating the lock unintentionally. Build only in an isolated authorized development environment; project workflow reserves qualification for hosted CI, not backup PCs. The three staging files are distinct from immutable release/. See [dependencies](../reference/dependencies.md) and [development](../development/testing.md).
