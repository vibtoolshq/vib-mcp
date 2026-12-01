import { build } from "esbuild";
import { copyFile, mkdir, stat, writeFile, lstat, readdir, chmod, readFile, realpath } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join, resolve, relative, sep, isAbsolute } from "node:path";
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

// License evidence comes from exact installed, locked package inputs, not guessed metadata.
// Keep all notices inside JS line comments so the portable layout stays at three files.
const legalName = /^(?:licen[cs]e|copying|copyright|notice|third[-_ ]party[-_ ](?:licen[cs]es?|notices?))(?:[._ -].*)?$/i;
const allowedLicenses = new Set(["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause"]);
const digest = text => createHash("sha256").update(text, "utf8").digest("hex");
const normalizeNotice = text => text.replace(/\r\n?|\u2028|\u2029/g, "\n");
const comments = text => text.split("\n").map(line => "// " + line).join("\n");
const slash = path => path.split(sep).join("/");

async function legalFiles(root, directory = root) {
  const found = [];
  for (const item of (await readdir(directory, { withFileTypes: true })).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    if (item.name === "node_modules" || item.name === ".git") continue;
    const path = join(directory, item.name);
    if (item.isSymbolicLink()) {
      if (legalName.test(item.name)) throw new Error("Linked dependency legal file: " + item.name);
      continue;
    }
    if (item.isDirectory()) found.push(...await legalFiles(root, path));
    else if (item.isFile() && legalName.test(item.name)) {
      const text = normalizeNotice(await readFile(path, "utf8"));
      if (!text.trim() || text.includes("\u0000") || text.includes("\uFFFD")) throw new Error("Invalid dependency notice: " + item.name);
      found.push({ path: slash(relative(root, path)), text, sha256: digest(text) });
    }
  }
  return found;
}

async function bundledNotices(metafile) {
  const lock = JSON.parse(await readFile(join(projectRoot, "package-lock.json"), "utf8"));
  const modules = await realpath(join(projectRoot, "node_modules"));
  const keys = Object.keys(lock.packages).filter(key => key.startsWith("node_modules/")).sort((a,b) => b.length - a.length);
  const used = new Map();
  for (const input of Object.keys(metafile.inputs)) {
    const absolute = await realpath(resolve(projectRoot, input));
    const modulePath = slash(relative(modules, absolute));
    if (modulePath === ".." || modulePath.startsWith("../") || isAbsolute(modulePath)) {
      const own = slash(relative(await realpath(join(projectRoot, "src")), absolute));
      if (own === ".." || own.startsWith("../") || isAbsolute(own)) throw new Error("Unmapped bundle input.");
      continue;
    }
    const path = "node_modules/" + modulePath;
    const key = keys.find(candidate => path.startsWith(candidate + "/"));
    if (!key) throw new Error("Bundle input absent from lock: " + path);
    used.set(key, (used.get(key) ?? 0) + 1);
  }
  if (!used.has("node_modules/@modelcontextprotocol/sdk")) throw new Error("SDK input missing from bundle evidence.");
  const records = [];
  const sections = [];
  for (const key of [...used.keys()].sort()) {
    const expected = lock.packages[key];
    const directory = join(modules, key.slice("node_modules/".length));
    const manifest = JSON.parse(await readFile(join(directory, "package.json"), "utf8"));
    if (expected.dev || manifest.version !== expected.version || manifest.license !== expected.license || !allowedLicenses.has(expected.license)) {
      throw new Error("Unverified bundled package identity/license: " + key);
    }
    const files = await legalFiles(directory);
    if (!files.some(file => /^(?:licen[cs]e|copying)(?:[._ -].*)?$/i.test(file.path.split("/").at(-1)))) {
      throw new Error("Bundled package has no actual license text: " + key);
    }
    records.push({ key, name: manifest.name, version: manifest.version, license: manifest.license, inputs: used.get(key), files: files.map(({path,sha256}) => ({path,sha256})) });
    for (const file of files) sections.push(comments("Package: " + key + "@" + manifest.version + " | " + file.path + " | SHA256 " + file.sha256 + "\n" + file.text));
  }
  // The project LICENSE is optional during non-distribution qualification only.
  // A missing owner-confirmed license remains an explicit publication blocker.
  let ownLicense = null;
  try {
    ownLicense = normalizeNotice(await readFile(join(projectRoot, "LICENSE"), "utf8"));
    if (!ownLicense.trim()) throw new Error("Empty project LICENSE.");
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  const manifest = { packages: records, projectLicenseSha256: ownLicense === null ? null : digest(ownLicense) };
  return {
    manifest,
    text: "\n// VIB-MCP-LEGAL-BEGIN\n// VIB-MCP-LEGAL-MANIFEST " + JSON.stringify(manifest) + "\n" +
      (ownLicense === null ? "// Project license attribution pending; not authorized for distribution.\n" : comments("Project LICENSE\n" + ownLicense) + "\n") +
      sections.join("\n") + "\n// VIB-MCP-LEGAL-END\n",
  };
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
  metafile: true,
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
const legal = await bundledNotices(result.metafile);
await writeFile(bundlePath, normalizeShebang(output) + legal.text, "utf8");
console.log("FINAL-01 bundled legal inventory " + JSON.stringify(legal.manifest));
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
