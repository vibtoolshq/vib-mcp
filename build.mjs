import { build } from "esbuild";
import { copyFile, mkdir, stat, writeFile, lstat, readdir, chmod } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const outputDirectory = resolve(projectRoot, "dist", ".vib-mcp");
const bundlePath = join(outputDirectory, "vib-mcp.mjs");
const allowed = new Set(["vib-mcp.mjs", "servers.json", ".env.example"]);

async function ensureDirectory(path) {
  try {
    const info = await lstat(path);
    if (!info.isDirectory() || info.isSymbolicLink()) {
      throw new Error("Staging requires a regular directory.");
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await mkdir(path);
  }
}

async function validateStage() {
  const dist = join(projectRoot, "dist");
  await ensureDirectory(dist);
  for (const name of await readdir(dist)) {
    if (name !== ".vib-mcp") throw new Error("Unexpected staging entry; inspect and remove it manually before building.");
  }
  await ensureDirectory(outputDirectory);
  for (const name of await readdir(outputDirectory)) {
    if (!allowed.has(name)) {
      throw new Error("Unexpected staging entry; inspect and remove it manually before building.");
    }
    const info = await lstat(join(outputDirectory, name));
    if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1) {
      throw new Error("Staging output must be a regular, singly linked file.");
    }
  }
}

async function validateTemplates() {
  const directory = await lstat(join(projectRoot, "templates"));
  if (!directory.isDirectory() || directory.isSymbolicLink()) throw new Error("Build templates require a regular directory.");
  for (const name of ["servers.json", ".env.example"]) {
    const info = await lstat(join(projectRoot, "templates", name));
    if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1) {
      throw new Error("Build template must be a regular, singly linked file.");
    }
  }
}

function bundleText(result) {
  const output = result.outputFiles.find((file) => file.path === bundlePath);
  if (!output) {
    throw new Error(
      `esbuild did not produce the expected bundle: ${bundlePath}`,
    );
  }
  return output.text;
}

function normalizeShebang(text) {
  const withoutShebangs = text.replace(/^#![^\r\n]*(?:\r?\n|$)/gm, "");
  return `#!/usr/bin/env node\n${withoutShebangs.replace(/^(?:\r?\n)+/, "")}`;
}

const buildOptions = {
  absWorkingDir: projectRoot,
  entryPoints: [resolve(projectRoot, "src", "cli.ts")],
  outfile: bundlePath,
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  minify: false,
  write: false,
};

await validateStage();
await validateTemplates();

let result = await build(buildOptions);
let output = bundleText(result);
if (/\b__require\b|\brequire\s*\(/.test(output)) {
  result = await build({
    ...buildOptions,
    banner: {
      js: "import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);",
    },
  });
  output = bundleText(result);
}

// Recheck before writing; build assumes exclusive control of the staging directory.
await validateStage();
await writeFile(bundlePath, normalizeShebang(output), "utf8");
if (process.platform !== "win32") await chmod(bundlePath, 0o755);
await copyFile(
  resolve(projectRoot, "templates", "servers.json"),
  join(outputDirectory, "servers.json"),
);
await copyFile(
  resolve(projectRoot, "templates", ".env.example"),
  join(outputDirectory, ".env.example"),
);

await validateStage();
if ((await readdir(outputDirectory)).length !== allowed.size) throw new Error("Incomplete staging output.");

const bundleSizeKb = (await stat(bundlePath)).size / 1024;
console.log(`Portable bundle: ${bundlePath} (${bundleSizeKb.toFixed(2)} KB)`);
