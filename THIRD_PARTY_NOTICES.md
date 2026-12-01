# Third-party notices

Vib MCP's own code is licensed under [MIT](LICENSE), Copyright (c) 2026 VibTools. Third-party components retain their respective licenses and copyright notices; the project MIT license does not replace them.

The portable build embeds the installed packages' full collected license and notice texts in the `VIB-MCP-LEGAL-BEGIN` / `VIB-MCP-LEGAL-END` comment section of `vib-mcp.mjs`. This index is not a substitute for those texts. The build verifies locked versions; the independent audit checks the package input inventory and normalized text hashes.

## Measured bundled dependencies

Evidence: [FINAL-01 run 46485422403](https://github.com/vibtoolshq/vib-mcp/actions/runs/46485422403), attempt 1, tested `ef80c9444ee7c74746c1c5847a4a902ec739133f`, six environments. 18 packages, 262 mapped dependency inputs, 18 named legal files. All six inventories identical. SHA-256 below is of the normalized license text used by the bundle, not the tarball or raw package file. The tested bundle predates addition of the project's own LICENSE; the new output must be verified before distribution.

| Package | Version | Declared license | License file | Normalized SHA-256 |
| --- | --- | --- | --- | --- |
| `@modelcontextprotocol/sdk` | 1.32.2 | MIT | `LICENSE` | `5e13dbbc1d120fc2a03cecde7c91424ae2d7de11b63d58ded2f4431e261ee50d` |
| `ajv` | 8.20.0 | MIT | `LICENSE` | `a05350a88e318e4f5f2c2a1ff1e2e88daa4dd38e6e78b71cccae422bdc762cc3` |
| `ajv-formats` | 3.0.1 | MIT | `LICENSE` | `9df3bb69929a3b650ed73b3bfa1756725aaff0ac296461605753547004eafeaf` |
| `content-type` | 1.0.5 | MIT | `LICENSE` | `257aed98914108e91a337912727b6a802eef218248507f74b76faffaff517a38` |
| `cross-spawn` | 7.1.0 | MIT | `LICENSE` | `aaa78451b6fecd1b9c4594c796c133c0e90cad100372ff8bc6de615e9ef9adf1` |
| `eventsource` | 3.0.7 | MIT | `LICENSE` | `f683a72ffe6a9675b5507af22fe0f448d8c8de3da1e14f139d370a7e6a54a23e` |
| `eventsource-parser` | 3.1.1 | MIT | `LICENSE` | `835eb611a23301b27115ca1be9f754c876e643ceb7fe63049c6b50609a1cafeb` |
| `fast-deep-equal` | 3.1.3 | MIT | `LICENSE` | `7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a` |
| `fast-uri` | 3.1.9 | BSD-3-Clause | `LICENSE` | `b010b0dfdfdb23d7396e03b82cd4621fc9bb8f95d6b0aea70b9c24e12074c786` |
| `isexe` | 2.0.0 | ISC | `LICENSE` | `4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b` |
| `json-schema-traverse` | 1.0.0 | MIT | `LICENSE` | `7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a` |
| `path-key` | 3.1.1 | MIT | `license` | `48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0` |
| `pkce-challenge` | 5.0.2 | MIT | `LICENSE` | `feb87a2e0c305de3464cc44077da5393c52d8ca6362d37427157d04ec6f4510d` |
| `shebang-command` | 2.0.0 | MIT | `license` | `69dee148a2cc470554dfa7142e830662062394d0fe67cddd379aba90dc60d6b3` |
| `shebang-regex` | 3.0.0 | MIT | `license` | `48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0` |
| `which` | 2.0.2 | ISC | `LICENSE` | `4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b` |
| `zod` | 4.6.7 | MIT | `LICENSE` | `3f1189b28e3866e0d979968d466b78f813f76827cfdca1fbb124cc0a5c8841f8` |
| `zod-to-json-schema` | 3.25.2 | ISC | `LICENSE` | `80d3168ad2f70f6f5bb2ab22b23414707abf6f0a392034891481ae36a1a429d4` |

The 95 non-dev lock records are not all bundled. This measured inventory is limited to the actual esbuild inputs. Review atypical or vendored notices before distribution. No release has been created or authorized; preserve the full collected license texts and check the final artifact.

Security remediation preparation run [46608521071](https://github.com/vibtoolshq/vib-mcp/actions/runs/46608521071): both Linux and Windows Node 22 measured 18 packages, 18 legal files and 262 inputs. Only cross-spawn version changed; its normalized MIT text hash is unchanged. Final acceptance requires fresh six-environment verification of this index.
