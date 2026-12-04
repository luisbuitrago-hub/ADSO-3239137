import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, symlink, link, rm } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { build } from "../scripts/build.mjs";
import { verifyArtifact } from "../scripts/verify-artifact.mjs";

async function directory(t) {
  const result = await mkdtemp(
    path.join(tmpdir(), "kitchenware-pages-artifact-"),
  );
  t.after(() => rm(result, { recursive: true, force: true }));
  return result;
}

test("artefacto sin URL contiene solo cinco archivos y avisos, ignorando Codespaces", async (t) => {
  const output = await directory(t);
  const env = { CODESPACE_NAME: "unused-space", KITCHENWARE_APP_PORT: "15173" };
  await build(env, output);
  const result = await verifyArtifact(env, output);
  assert.equal(result.administrative_link, false);
  assert.deepEqual(result.files, [
    "assets/kitchen.svg",
    "assets/mark.svg",
    "index.html",
    "site.js",
    "styles.css",
  ]);
  assert(result.bytes < 100 * 1024);
});

test("artefacto conserva los tres enlaces HTTPS configurados explícitamente", async (t) => {
  const output = await directory(t);
  const env = { KITCHENWARE_APP_URL: "https://admin.example.com/login" };
  await build(env, output);
  assert.equal((await verifyArtifact(env, output)).administrative_link, true);
});

test("un archivo privado adicional impide publicar el artefacto", async (t) => {
  const output = await directory(t);
  await build({}, output);
  await writeFile(path.join(output, ".env"), "TEST_ONLY=not-a-secret");
  await assert.rejects(verifyArtifact({}, output));
});

test("un subdirectorio ajeno o un enlace simbólico impide publicar", async (t) => {
  const output = await directory(t);
  await build({}, output);
  await symlink("styles.css", path.join(output, "unexpected"));
  await assert.rejects(verifyArtifact({}, output));
  const extra = await directory(t);
  await build({}, extra);
  await mkdir(path.join(extra, "private"));
  await assert.rejects(verifyArtifact({}, extra));
});

test("rechaza enlaces duros y archivos públicos alterados", async (t) => {
  const output = await directory(t);
  await build({}, output);
  const other = await directory(t);
  await link(path.join(output, "styles.css"), path.join(other, "linked.css"));
  await assert.rejects(verifyArtifact({}, output));
  const altered = await directory(t);
  await build({}, altered);
  await writeFile(path.join(altered, "site.js"), "console.log('test-only')");
  await assert.rejects(verifyArtifact({}, altered));
});

test("rechaza builds con URL local y HTML de otra configuración", async (t) => {
  const output = await directory(t);
  const env = { KITCHENWARE_APP_URL: "http://127.0.0.1:15173/login" };
  await assert.rejects(build(env, output));
  await build(env, output, { preview: true });
  await assert.rejects(verifyArtifact(env, output));
  await assert.rejects(verifyArtifact({}, output));
});
