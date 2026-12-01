# Developer API reference and support boundaries

The supported integration interface is the seven CLI commands plus standalone help/version, global flags and JSON configuration. See [CLI](../cli-commands.md), [configuration](../configuration.md) and [integration](../guides/integration.md).

The source has four modules: cli.ts (entry only, no exports), config.ts (14 functions + 1 constant), client.ts (10 functions), types.ts (6 type/interface exports). Total 31 named source exports: 24 functions, one constant, six compile-time declarations. These are repository-internal source exports used by the CLI/tests, not a supported package import surface. package.json has no exports/main/bin/types entry and the portable artifact is an executable script. No public classes, hooks, event emitters, exception hierarchy or external plugin API are exported. The private UsageError, LifecycleTimeout and LifecycleClient are implementation details.

- [Source function signatures and modules](functions.md)
- [Types and error contract](types-and-errors.md)

For maintenance only: TypeScript source tests use tsx, e.g. `node --import tsx --test --test-concurrency=1 tests/core/core01.test.mjs`. No claim of semver stability for internal functions.
