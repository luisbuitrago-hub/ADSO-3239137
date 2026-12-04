import { lstat, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { root, render, publicFiles } from "./content.mjs";
import { applicationUrl, htmlAttribute } from "./config.mjs";

export async function verifyArtifact(
  env = process.env,
  directory = path.join(root, "dist"),
) {
  const expected = ["index.html", ...publicFiles].sort();
  const found = [];
  let bytes = 0;
  const fail = () => {
    throw new Error(
      "El artefacto no coincide con los archivos públicos autorizados.",
    );
  };
  if (!(await lstat(directory)).isDirectory()) fail();
  async function visit(relative = "") {
    for (const entry of await readdir(path.join(directory, relative), {
      withFileTypes: true,
    })) {
      const name = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory() && name === "assets") {
        await visit(name);
      } else if (entry.isFile() && expected.includes(name)) {
        const metadata = await lstat(path.join(directory, name));
        if (metadata.nlink !== 1) fail();
        bytes += metadata.size;
        found.push(name);
      } else fail();
    }
  }
  await visit();
  if (JSON.stringify(found.sort()) !== JSON.stringify(expected)) fail();
  for (const name of publicFiles) {
    const source = path.join(root, "src", name);
    const metadata = await lstat(source);
    if (!metadata.isFile() || metadata.nlink !== 1) fail();
    if (
      !(await readFile(source)).equals(
        await readFile(path.join(directory, name)),
      )
    )
      fail();
  }
  const html = await readFile(path.join(directory, "index.html"), "utf8");
  if (html !== (await render(env, { publicBuild: true }))) fail();
  if (/\{\{[A-Z_]+\}\}/.test(html)) fail();
  const url = applicationUrl(env, { publicBuild: true });
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (target.startsWith("#")) {
      if (!ids.has(target.slice(1))) fail();
    } else if (target.startsWith("./")) {
      if (!publicFiles.includes(target.slice(2))) fail();
    } else {
      // Compare encoded attributes, including URLs containing an ampersand in the path.
      if (!url || target !== htmlAttribute(url)) fail();
    }
  }
  if (url) {
    if ((html.match(/data-app-link\b/g) || []).length !== 3) fail();
  } else if (
    /data-app-link\b/.test(html) ||
    (html.match(/data-app-unavailable\b/g) || []).length !== 3 ||
    !html.includes("El acceso administrativo requiere un entorno habilitado.")
  )
    fail();
  return { files: found, bytes, administrative_link: Boolean(url) };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.join(root, "scripts", "verify-artifact.mjs")
) {
  const result = await verifyArtifact();
  console.log(
    `Artefacto válido: ${result.files.length} archivos públicos, ${result.bytes} bytes; acceso administrativo ${result.administrative_link ? "configurado" : "sin enlace"}.`,
  );
}
