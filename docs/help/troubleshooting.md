# Troubleshooting and FAQ

| Symptom | Diagnosis and action |
| --- | --- |
| Configuration file not found | Check explicit --config and script-directory precedence. Create valid servers JSON; .env is sibling. |
| Missing required environment variable | Set the referenced name in sibling .env or process env; empty file value overrides process fallback and fails. Do not print it. |
| Unknown command, bad JSON or blank name | Exit 2; use standalone --help, pass single JSON object, check exact [CLI reference](../cli-commands.md). |
| Invalid remote URL | Absolute HTTP/S with host required; percent-encode valid components; no raw whitespace/backslash. |
| Unknown server/tool | Confirm servers, then list/describe exact names; do not guess remote tool schema. |
| Authentication or connection failure | Check trusted URL/transport/header and server availability, verify local env without exposing secrets. |
| Timed out or cleanup failure | Separate phase budgets; check per-server override. Remote side effects may still have occurred. Inspect server state before retry. |
| Configuration locked/inaccessible | Wait for active writer; inspect permissions/sharing; do not steal lock. See [recovery](../guides/security.md). |
| Mutation may already be committed | Inspect resulting config, confirm no writer remains; do not replay blindly. |
| Output truncated | Raise --max-chars or use 0 when safe; external capture limits still apply. |
| JSON redaction collision | Fail closed; avoid credential-like key names/short known values, never disable masking. |
| No stdio child diagnostics | Intentional stderr suppression. Debug trusted server independently with synthetic config. |
| Build rejects stale staging | Inspect dist/.vib-mcp for unexpected or linked entries, remove only reviewed disposable entries; never store real .env there. |
| CI CORE-07 intermittently fails | Observed Windows Node22 lock acquisition failure and one successful unchanged retry. Preserve failure evidence; do not treat retry as proof of permanent fix. |
| Historical publication job failed | v1.0.0 already immutable and manually recovered; validator corrected on main, don't rerun or retag. |

## FAQ

**Can I import it as an npm SDK?** No supported package import surface or npm publication mechanism is present. Use subprocess CLI. **Does it host MCP servers?** No; it connects to external or child servers. **Is stdio sandboxed?** No. **Does ping prove all tools work?** No; connection and ping (or one listTools fallback) are limited health checks. **Can I use resources or prompts?** No CLI commands implement them. **Can I provide a token in the URL or args?** Avoid credentials in those locations; use configured headers/env interpolation. **Does max-chars bound all memory?** No; only final call output text. **Does a successful retry erase prior failure?** No. **Is Node 24 qualified?** Only the narrow Windows smoke here, full matrix is 20/22. See [compatibility](../reference/dependencies.md).
