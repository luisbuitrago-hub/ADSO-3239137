import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { root, render, publicFiles } from "../scripts/content.mjs";

test("recursos y fragmentos funcionan bajo prefijos de proyecto con y sin aplicación", async () => {
  for (const env of [
    {},
    { KITCHENWARE_APP_URL: "https://admin.example.com/login" },
  ]) {
    const html = await render(env, { publicBuild: true });
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    for (const prefix of ["/ADSO-3239137/", "/ADSO-3239137/kitchenware/"]) {
      for (const entry of [prefix, prefix + "index.html"]) {
        const base = new URL(entry, "https://pages.example.org");
        for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
          const resolved = new URL(target, base);
          if (target.startsWith("#")) {
            assert(ids.has(target.slice(1)));
            assert.equal(resolved.pathname, base.pathname);
          } else if (target.startsWith("./")) {
            assert(resolved.pathname.startsWith(prefix));
            const relative = resolved.pathname.slice(prefix.length);
            assert(publicFiles.includes(relative));
            assert(
              (await readFile(path.join(root, "src", relative))).length > 0,
            );
          } else assert.equal(resolved.href, env.KITCHENWARE_APP_URL);
        }
      }
    }
  }
});

test("sin aplicación los tres accesos son avisos no interactivos y no contienen URLs", async () => {
  const html = await render(
    { CODESPACE_NAME: "unused-space" },
    { publicBuild: true },
  );
  assert.equal(
    (html.match(/data-app-unavailable aria-disabled="true"/g) || []).length,
    3,
  );
  assert.doesNotMatch(html, /data-app-link|https?:\/\//);
  assert.match(
    html,
    /El acceso administrativo requiere un entorno habilitado\./,
  );
});
