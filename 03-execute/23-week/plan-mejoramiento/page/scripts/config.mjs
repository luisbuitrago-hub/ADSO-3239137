import { isIP } from "node:net";

export function applicationUrl(
  env = process.env,
  { publicBuild = false } = {},
) {
  const configured = env.KITCHENWARE_APP_URL;
  if (!configured) return null;
  const result = validateApplicationUrl(configured);
  if (publicBuild) {
    let url;
    try {
      url = new URL(result);
    } catch {
      throw new Error(
        "La publicación requiere una URL HTTPS administrativa estable.",
      );
    }
    const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (
      url.protocol !== "https:" ||
      !host.includes(".") ||
      isIP(host) ||
      ["localhost", "local", "internal", "test", "invalid"].some(
        (suffix) => host === suffix || host.endsWith("." + suffix),
      ) ||
      host === "app.github.dev" ||
      host.endsWith(".app.github.dev") ||
      host === "githubpreview.dev" ||
      host.endsWith(".githubpreview.dev")
    )
      throw new Error(
        "La publicación requiere una URL HTTPS administrativa estable.",
      );
  }
  return result;
}
export function validateApplicationUrl(value) {
  if (
    typeof value !== "string" ||
    value !== value.trim() ||
    /[\u0000-\u0020\u007f\\]/.test(value)
  )
    throw new Error("El destino de la aplicación no es válido.");
  if (value.startsWith("/") && !value.startsWith("//")) {
    const url = new URL(value, "https://relative.invalid");
    if (url.origin !== "https://relative.invalid" || url.search || url.hash)
      throw new Error(
        "El destino relativo no puede contener parámetros ni fragmentos.",
      );
    return url.pathname;
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      "Utiliza una dirección HTTP/HTTPS válida para la aplicación.",
    );
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error(
      "Utiliza HTTP/HTTPS sin credenciales, parámetros ni fragmentos para la aplicación.",
    );
  return url.href;
}
export function htmlAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
