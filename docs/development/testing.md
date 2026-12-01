# Development setup, testing and debugging

Source setup: use a clean isolated checkout and npm ci as in [installation](../getting-started/installation.md). TypeScript strict NodeNext/ES2022, noEmit, only src/**/*.ts. No separate lint/formatter script is declared. The project uses Node's built-in test runner plus tsx for source-import suites; package.json has no npm test script.

## Exact qualification commands

From project root after frozen install (do not run on backup PC; use hosted CI):

```sh
npm run typecheck
npm run build
node tests/baseline/helpers.mjs stage
node --test --test-concurrency=1 tests/baseline/cli.test.mjs tests/baseline/config.test.mjs tests/baseline/transport.test.mjs tests/baseline/security.test.mjs
node --test --test-concurrency=1 tests/security/sec01.test.mjs
node --import tsx --test --test-concurrency=1 tests/lifecycle/life01.test.mjs
node --import tsx --test --test-concurrency=1 tests/core/core01.test.mjs
node --test --test-concurrency=1 tests/release/rel-qa01.test.mjs
node tests/release/cross-spawn-compat.mjs
node tests/release/audit-dependencies.mjs
node tests/release/final01-license-audit.mjs
node tests/baseline/helpers.mjs integrity
```

The PR merge identity/scope preflight is CI-event-dependent (GITHUB_EVENT_PATH and exact synthetic merge). Do not run it as an ordinary local unit test. Integrity helper expects clean Git worktree. The separate provenance regression requires Python 3 (python3 executable, or PYTHON override) and Node:

```sh
node --test tests/release/publication-provenance.test.mjs
```

| Suite | Tests | Coverage |
| --- | ---: | --- |
| baseline CLI/config/transport/security | 32 | command/flags/errors, config/env, 3 transports, masking |
| SEC-01 | 20 | known secrets, JSON structure, stdio isolation |
| LIFE-01 | 16 | connect/operation/cleanup deadlines and cancellation |
| CORE-01/A01 | 32 | pagination, locked mutation, URL/timer and filesystem fault/reconciliation |
| REL-QA-01 | 8 | deterministic staging, portable smoke, exact inventory and documentation contract |
| standalone publication provenance | 14 | embedded Python validator, missing/valid/conflicting metadata, durable identities |

108 original tests per required job, six jobs = 648 accepted executions; 14 focused provenance tests are separate and not invoked by the current PR workflow. The fixtures create disposable temp directories, copy staged bundle, synthesize local stdio and loopback HTTP/SSE server, restrict parent env, capture stdout/stderr with watchdog and cap, and clean up. Mock server is test-only. CORE fault tests compare frozen and candidate behavior; never use real credentials. For debugging inspect CI job step and redacted JSON stderr, reproduce using synthetic config and mocks, preserve actual exit/result and SHA. No CLI verbose/log-file flag or structured logging API exists. See [troubleshooting](../help/troubleshooting.md) and [baseline](../baseline.md).
