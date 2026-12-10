import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { applicationUrl, htmlAttribute } from "./config.mjs";
export const root = fileURLToPath(new URL("../", import.meta.url));
export const publicFiles = [
  "styles.css",
  "site.js",
  "assets/mark.svg",
  "assets/kitchen.svg",
];
export async function render(env = process.env, { publicBuild = false } = {}) {
  const template = await readFile(
    new URL("../src/index.html", import.meta.url),
    "utf8",
  );
  const url = applicationUrl(env, { publicBuild });
  const access = (classes) =>
    url
      ? `<a class="${classes}" href="${htmlAttribute(url)}" data-app-link>Acceder a la aplicación</a>`
      : `<span class="${classes}" data-app-unavailable aria-disabled="true">Acceso administrativo no disponible</span>`;
  return template
    .replaceAll("{{APP_ACCESS_NAV}}", access("button button-small"))
    .replaceAll("{{APP_ACCESS_HERO}}", access("button"))
    .replaceAll("{{APP_ACCESS_SECTION}}", access("button button-light"))
    .replaceAll(
      "{{APP_ACCESS_NOTICE}}",
      url
        ? "Accede con tu cuenta de administrador u operador."
        : "El acceso administrativo requiere un entorno habilitado.",
    );
}
