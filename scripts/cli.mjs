import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const PLATFORMS = {
  windows: { host: "win32", bundles: "nsis" },
  linux: { host: "linux", bundles: "deb,appimage" },
};

const VERSION_FILES = [
  { path: "package.json", pattern: /("version": ")[^"]+(")/ },
  { path: "src-tauri/tauri.conf.json", pattern: /("version": ")[^"]+(")/ },
  { path: "src-tauri/Cargo.toml", pattern: /(\[package\][^[]*?\nversion = ")[^"]+(")/ },
  { path: "src-tauri/Cargo.lock", pattern: /(name = "secretinho"\r?\nversion = ")[^"]+(")/ },
  { path: "package-lock.json", pattern: /("name": "secretinho",\s+"version": ")[^"]+(")/g },
];

const USAGE = `Uso:
  npm run cli -- build [windows|linux]   gera o executável do sistema atual
  npm run cli -- version <x.y.z>         atualiza o número da versão
  npm run cli -- release <x.y.z>         atualiza, commita, cria a tag e envia`;

const run = (command) => execSync(command, { cwd: root, stdio: "inherit" });
const read = (command) => execSync(command, { cwd: root, encoding: "utf8" }).trim();

function fail(message) {
  console.error(message);
  process.exit(1);
}

function currentPlatform() {
  return Object.keys(PLATFORMS).find((name) => PLATFORMS[name].host === process.platform);
}

function build(target = currentPlatform()) {
  const platform = PLATFORMS[target];
  if (!platform) fail(USAGE);
  if (platform.host !== process.platform) {
    fail(`O executável de ${target} precisa ser gerado em ${target}. Para gerar os dois, use "release".`);
  }
  run(`npm run tauri build -- --bundles ${platform.bundles}`);
  console.log("\nArquivos prontos em src-tauri/target/release/bundle");
}

function setVersion(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) fail(USAGE);
  for (const { path, pattern } of VERSION_FILES) {
    const file = new URL(path, `file:///${root.replaceAll("\\", "/")}/`);
    const content = readFileSync(file, "utf8");
    if (content.search(pattern) === -1) fail(`Versão não encontrada em ${path}`);
    writeFileSync(file, content.replace(pattern, `$1${version}$2`));
  }
  console.log(`Versão ${version} aplicada.`);
}

function release(version) {
  if (read("git status --porcelain")) fail("Há mudanças sem commit. Faça o commit antes do release.");
  const tag = `v${version}`;
  if (read(`git tag --list ${tag}`)) fail(`A tag ${tag} já existe.`);
  setVersion(version);
  if (read("git status --porcelain")) run(`git commit -am "chore(release): ${tag}"`);
  run(`git tag -a ${tag} -m "${tag}"`);
  run(`git push origin HEAD ${tag}`);
  console.log(`\nTag ${tag} enviada. O GitHub Actions vai gerar o release.`);
}

const COMMANDS = { build, version: setVersion, release };
const [name, argument] = process.argv.slice(2);

if (!COMMANDS[name]) fail(USAGE);
COMMANDS[name](argument);
