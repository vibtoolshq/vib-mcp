import { existsSync, mkdirSync, readFileSync, writeFileSync, openSync, closeSync, fsyncSync, renameSync, unlinkSync, lstatSync, realpathSync, fchmodSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  HttpServerConfig,
  ResolvedConfig,
  ServerConfig,
  ServersFile,
  StdioServerConfig,
} from "./types.js";

interface ConfigPaths {
  configPath: string;
  envPath: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    isRecord(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

export const MAX_TIMEOUT_MS = 2_147_483_647;

export function isSafeTimeout(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) &&
    value >= 1 && value <= MAX_TIMEOUT_MS;
}

export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string" || !/^https?:\/\/[^/\\?#]/i.test(value) ||
      /[\u0000-\u0020\u007f\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname !== "";
  } catch {
    return false;
  }
}

function validateTimeout(
  value: Record<string, unknown>,
  context: string,
): number | undefined {
  if (value.timeout === undefined) {
    return undefined;
  }

  if (
    !isSafeTimeout(value.timeout)
  ) {
    throw new Error(`${context}.timeout must be an integer from 1 to 2147483647 ms`);
  }

  return value.timeout;
}

function validateServerConfig(name: string, value: unknown): ServerConfig {
  const context = `servers.${name}`;
  if (!isRecord(value)) {
    throw new Error(`${context} must be an object`);
  }

  const timeout = validateTimeout(value, context);
  if (value.type === "http" || value.type === "sse") {
    if (!isHttpUrl(value.url)) {
      throw new Error(`${context}.url must be a valid absolute HTTP or HTTPS URL`);
    }
    if (value.headers !== undefined && !isStringRecord(value.headers)) {
      throw new Error(`${context}.headers must be an object of string values`);
    }

    const config: HttpServerConfig = {
      type: value.type,
      url: value.url,
      ...(value.headers === undefined ? {} : { headers: value.headers }),
      ...(timeout === undefined ? {} : { timeout }),
    };
    return config;
  }

  if (value.type === "stdio") {
    if (typeof value.command !== "string" || value.command.trim() === "") {
      throw new Error(`${context}.command must be a non-empty string`);
    }
    if (
      value.args !== undefined &&
      (!Array.isArray(value.args) ||
        !value.args.every((argument) => typeof argument === "string"))
    ) {
      throw new Error(`${context}.args must be an array of strings`);
    }
    if (value.env !== undefined && !isStringRecord(value.env)) {
      throw new Error(`${context}.env must be an object of string values`);
    }

    const config: StdioServerConfig = {
      type: "stdio",
      command: value.command,
      ...(value.args === undefined ? {} : { args: value.args as string[] }),
      ...(value.env === undefined ? {} : { env: value.env }),
      ...(timeout === undefined ? {} : { timeout }),
    };
    return config;
  }

  throw new Error(`${context}.type must be "http", "sse", or "stdio"`);
}

type RawServersFile = Record<string, unknown> & { servers: Record<string, unknown> };

function parseRawServersFile(text: string, configPath: string): RawServersFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new Error(`Invalid JSON in configuration file: ${configPath}`);
  }

  if (!isRecord(parsed) || !isRecord(parsed.servers)) {
    throw new Error(
      `Invalid configuration in ${configPath}: expected a "servers" object`,
    );
  }

  return parsed as RawServersFile;
}

function validateRawServersFile(parsed: RawServersFile): ServersFile {
  const servers = Object.fromEntries(
    Object.entries(parsed.servers).map(([name, value]) => {
      if (name.trim() === "") {
        throw new Error("Server names must not be empty");
      }
      return [name, validateServerConfig(name, value)];
    }),
  ) as Record<string, ServerConfig>;

  return { servers };
}

function readRawServersFile(configPath: string): RawServersFile {
  let text: string;
  try {
    text = readFileSync(configPath, "utf8");
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") {
      throw new Error(`Configuration file not found: ${configPath}`);
    }
    throw error;
  }

  return parseRawServersFile(text, configPath);
}

function readServersFile(configPath: string): ServersFile {
  return validateRawServersFile(readRawServersFile(configPath));
}

function errorCode(error: unknown): unknown {
  return isRecord(error) ? error.code : undefined;
}

// Retry only a single uncommitted filesystem operation, never a transaction.
// EBUSY is portable; Windows may report sharing violations as EPERM/EACCES.
function isTransientFs(error: unknown): boolean {
  const code = errorCode(error);
  return code === "EBUSY" ||
    (process.platform === "win32" && (code === "EPERM" || code === "EACCES"));
}

async function retryTransientFs<T>(fn: () => T): Promise<T> {
  const deadline = performance.now() + 750;
  for (;;) {
    try { return fn(); }
    catch (error) {
      const remaining = deadline - performance.now();
      if (!isTransientFs(error) || remaining <= 0) throw error;
      await sleep(Math.min(25, remaining));
    }
  }
}

// Canonicalize parent aliases, then inspect the target only under the lock.
function mutationPath(configPath: string): string {
  mkdirSync(dirname(configPath), { recursive: true });
  return join(realpathSync(dirname(configPath)), basename(configPath));
}

function checkMutationTarget(path: string): number | undefined {
  try {
    const st = lstatSync(path);
    if (!st.isFile() || st.isSymbolicLink() || st.nlink !== 1) {
      throw new Error("Configuration mutation requires a regular, singly linked file.");
    }
    return st.mode & 0o777;
  } catch (error) {
    if (errorCode(error) === "ENOENT") return undefined;
    throw error;
  }
}

async function withMutationLock<T>(configPath: string, fn: (target: string) => Promise<T>): Promise<T> {
  const target = mutationPath(configPath);
  const lock = target + ".lock";
  const deadline = performance.now() + 5000;
  let fd: number;
  for (;;) {
    try {
      fd = openSync(lock, "wx", 0o600);
      break;
    } catch (error) {
      if (errorCode(error) !== "EEXIST" && !isTransientFs(error)) throw error;
      const remaining = deadline - performance.now();
      if (remaining <= 0) throw new Error("Configuration is locked or inaccessible; retry after the active writer exits.");
      await sleep(Math.min(25, remaining));
    }
  }
  let failed = false;
  try {
    return await fn(target);
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    // Keep ownership through all awaited I/O. Never retry the transaction
    // after rename, and never steal another writer's lock.
    try {
      closeSync(fd);
      await retryTransientFs(() => unlinkSync(lock));
    } catch {
      // Preserve the original failure; a successful mutation with a failed
      // cleanup must explicitly report that its write may already be committed.
      if (!failed) throw new Error("Configuration mutation may already be committed; lock cleanup failed. Verify state before retrying.");
    }
  }
}

async function writeServersFile(configPath: string, serversFile: RawServersFile): Promise<void> {
  const mode = (await retryTransientFs(() => checkMutationTarget(configPath))) ?? 0o600;
  const temporary = configPath + ".tmp-" + randomUUID();
  let fd: number | undefined;
  let created = false;
  let failed = false;
  try {
    fd = openSync(temporary, "wx", 0o600);
    created = true;
    if (process.platform !== "win32") fchmodSync(fd, mode);
    writeFileSync(fd, `${JSON.stringify(serversFile, null, 2)}\n`, "utf8");
    fsyncSync(fd);
    closeSync(fd);
    fd = undefined;
    // Same flushed temp and same owned lock for every attempt. Never remove
    // the destination or rerun read-modify-write to recover from a busy rename.
    await retryTransientFs(() => renameSync(temporary, configPath));
    created = false;
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    try {
      if (fd !== undefined) closeSync(fd);
      if (created) await retryTransientFs(() => unlinkSync(temporary));
    } catch (error) {
      if (!failed) throw error;
    }
  }
}

export function resolveConfigPaths(customConfigPath?: string): ConfigPaths {
  let configPath: string;

  if (customConfigPath !== undefined) {
    configPath = resolve(process.cwd(), customConfigPath);
  } else {
    const scriptDirectory = dirname(fileURLToPath(import.meta.url));
    const scriptConfigPath = join(scriptDirectory, "servers.json");
    const workingDirectoryConfigPath = resolve(
      process.cwd(),
      ".vib-mcp",
      "servers.json",
    );
    configPath = existsSync(scriptConfigPath)
      ? scriptConfigPath
      : workingDirectoryConfigPath;
  }

  return {
    configPath,
    envPath: join(dirname(configPath), ".env"),
  };
}

export function loadServerDefinitions(customConfigPath?: string): {
  configPath: string;
  servers: Record<string, ServerConfig>;
} {
  const { configPath } = resolveConfigPaths(customConfigPath);
  return { configPath, ...readServersFile(configPath) };
}

export function parseEnvFile(envPath: string): Record<string, string> {
  if (!existsSync(envPath)) {
    return {};
  }

  const values: Record<string, string> = Object.create(null) as Record<string, string>;
  const content = readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) {
      continue;
    }

    const separator = line.indexOf("=");
    if (separator <= 0) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    if (key === "") {
      continue;
    }

    let value = line.slice(separator + 1).trim();
    const quote = value[0];
    if (quote === '"' || quote === "'") {
      let closingIndex = -1;
      let escaped = false;
      for (let index = 1; index < value.length; index += 1) {
        if (value[index] === "\\" && !escaped) {
          escaped = true;
        } else if (value[index] === quote && !escaped) {
          closingIndex = index;
          break;
        } else {
          escaped = false;
        }
      }
      if (closingIndex >= 0) {
        value = value.slice(1, closingIndex).replace(/\\([\\"'])/g, "$1");
      }
    } else {
      const commentIndex = value.search(/\s+#/);
      if (commentIndex >= 0) {
        value = value.slice(0, commentIndex).trimEnd();
      }
    }
    values[key] = value;
  }

  return values;
}

export function interpolateEnv(
  value: string,
  envMap: Record<string, string>,
  collectedSecrets: Set<string>,
): string {
  return value.replace(
    /\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g,
    (_match, variable: string) => {
      const resolvedValue = Object.hasOwn(envMap, variable) ? envMap[variable] : process.env[variable];
      if (resolvedValue === undefined || resolvedValue === "") {
        throw new Error(
          `Missing required environment variable: ${variable}. Add it to .vib-mcp/.env or set it in the process environment.`,
        );
      }

      addSecret(collectedSecrets, resolvedValue);
      return resolvedValue;
    },
  );
}

export function loadConfig(
  customConfigPath?: string,
  serverName?: string,
): ResolvedConfig {
  const { configPath, envPath } = resolveConfigPaths(customConfigPath);
  const file = readServersFile(configPath);
  const envMap = parseEnvFile(envPath);
  const collectedSecrets = new Set<string>();

  if (serverName !== undefined && !Object.hasOwn(file.servers, serverName)) {
    throw new Error(`Server "${serverName}" not found.`);
  }

  const entries =
    serverName === undefined
      ? Object.entries(file.servers)
      : Object.entries(file.servers).filter(([name]) => name === serverName);

  const servers = Object.fromEntries(
    entries.map(([name, server]) => {
      if (server.type === "stdio") {
        const env = server.env
          ? Object.fromEntries(
              Object.entries(server.env).map(([key, value]) => [
                key,
                interpolateEnv(value, envMap, collectedSecrets),
              ]),
            )
          : undefined;
        return [name, { ...server, ...(env === undefined ? {} : { env }) }];
      }

      const headers = server.headers
        ? Object.fromEntries(
            Object.entries(server.headers).map(([key, value]) => [
              key,
              interpolateEnv(value, envMap, collectedSecrets),
            ]),
          )
        : undefined;
      return [
        name,
        { ...server, ...(headers === undefined ? {} : { headers }) },
      ];
    }),
  ) as Record<string, ServerConfig>;

  return {
    configPath,
    envPath,
    servers,
    secrets: [...collectedSecrets],
  };
}

export async function saveServer(
  name: string,
  serverConfig: ServerConfig,
  customConfigPath?: string,
): Promise<string> {
  if (name.trim() === "") throw new Error("Server name must not be empty");
  const validated = validateServerConfig(name, serverConfig);
  const { configPath } = resolveConfigPaths(customConfigPath);
  await withMutationLock(configPath, async (target) => {
    const mode = await retryTransientFs(() => checkMutationTarget(target));
    const current = mode === undefined ? { servers: {} } : await retryTransientFs(() => readRawServersFile(target));
    validateRawServersFile(current);
    await writeServersFile(target, { ...current, servers: { ...current.servers, [name]: validated } });
  });
  return configPath;
}

export async function removeServer(name: string, customConfigPath?: string): Promise<boolean> {
  const { configPath } = resolveConfigPaths(customConfigPath);
  return withMutationLock(configPath, async (target) => {
    if (await retryTransientFs(() => checkMutationTarget(target)) === undefined) return false;
    const current = await retryTransientFs(() => readRawServersFile(target));
    validateRawServersFile(current);
    if (!Object.hasOwn(current.servers, name)) return false;
    const servers = Object.fromEntries(Object.entries(current.servers).filter(([key]) => key !== name));
    await writeServersFile(target, { ...current, servers });
    return true;
  });
}

// Security context is collected before validation or interpolation can fail.
// Only known local credentials are redacted; arbitrary remote secrets cannot be inferred.
export function addSecret(secrets: Set<string>, value: string): void {
  if (!value) return;
  secrets.add(value);
  try {
    const decoded = decodeURIComponent(value);
    if (decoded) secrets.add(decoded);
    const encoded = encodeURIComponent(value);
    secrets.add(encoded);
    secrets.add(encoded.replace(/%[0-9A-F]{2}/g, (hex) => hex.toLowerCase()));
    secrets.add(new URLSearchParams([["v", value]]).toString().slice(2));
  } catch {
    // Keep the original even for malformed percent escapes or Unicode.
  }
  const escaped = JSON.stringify(value).slice(1, -1);
  if (escaped) secrets.add(escaped);
}

export function collectUrlSecrets(url: string, secrets: Set<string>): void {
  try {
    const target = new URL(url);
    addSecret(secrets, target.username);
    addSecret(secrets, target.password);
    for (const [key, value] of target.searchParams) {
      if (/token|secret|key|auth|password|credential|signature|session/i.test(key)) {
        addSecret(secrets, value);
      }
    }
  } catch {
    // Invalid URLs are reported without reflecting their raw value.
  }
}

function collectValue(value: string, env: Record<string, string>, secrets: Set<string>): void {
  let missing = false;
  const resolved = value.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (reference, key: string) => {
    const found = Object.hasOwn(env, key) ? env[key] : process.env[key];
    if (!found) {
      missing = true;
      return reference;
    }
    addSecret(secrets, found);
    return found;
  });
  if (!missing) addSecret(secrets, resolved);
  const auth = /^(?:Bearer|Basic)\s+(.+)$/i.exec(resolved);
  if (auth && !missing) addSecret(secrets, auth[1]);
}

export function collectConfigSecrets(customConfigPath?: string, strictRead = false): string[] {
  const { configPath, envPath } = resolveConfigPaths(customConfigPath);
  const env = parseEnvFile(envPath);
  const secrets = new Set<string>();
  for (const value of Object.values(env)) addSecret(secrets, value);
  if (!strictRead && !existsSync(configPath)) return [...secrets];
  let raw: string;
  try {
    raw = readFileSync(configPath, "utf8");
  } catch (error) {
    if (strictRead && errorCode(error) === "ENOENT") return [...secrets];
    throw error;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Never include unparsed contents in diagnostics.
    return [...secrets];
  }
  if (isRecord(parsed) && isRecord(parsed.servers)) {
    for (const server of Object.values(parsed.servers)) {
      if (!isRecord(server)) continue;
      for (const fields of [server.headers, server.env]) {
        if (!isRecord(fields)) continue;
        for (const value of Object.values(fields)) {
          if (typeof value === "string") collectValue(value, env, secrets);
        }
      }
      if (typeof server.url === "string") collectUrlSecrets(server.url, secrets);
    }
  }
  return [...secrets];
}

// Mutation security collection can race another writer's atomic replacement.
// Retry only the read, never bypass or weaken collection on sharing failures.
export async function collectMutationConfigSecrets(customConfigPath?: string): Promise<string[]> {
  return retryTransientFs(() => collectConfigSecrets(customConfigPath, true));
}

export function maskSecrets(text: string, secrets: string[]): string {
  const candidates = [...new Set(secrets.filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!candidates.length || !text) return text;
  const marker = ["***REDACTED***", "[masked]", "…", ""].find(
    (candidate) => candidates.every((secret) => !candidate.includes(secret)),
  ) ?? "";
  // Replace original spans once, longest first at the same position. Never
  // feed inserted markers back through the matcher.
  let offset = 0;
  let result = "";
  while (offset < text.length) {
    let next = -1;
    let match = "";
    for (const secret of candidates) {
      const index = text.indexOf(secret, offset);
      if (index !== -1 && (next === -1 || index < next)) {
        next = index;
        match = secret;
      }
    }
    if (next === -1) return result + text.slice(offset);
    result += text.slice(offset, next) + marker;
    offset = next + match.length;
  }
  return result;
}
