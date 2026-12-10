import test from "node:test";
import assert from "node:assert/strict";
import {
  applicationUrl,
  validateApplicationUrl,
  htmlAttribute,
} from "../scripts/config.mjs";

test("sin destino explícito no inventa un enlace local", () => {
  assert.equal(applicationUrl({}), null);
  assert.equal(applicationUrl({ KITCHENWARE_APP_PORT: "6123" }), null);
});
test("el entorno Codespaces no genera un enlace administrativo implícito", () => {
  assert.equal(
    applicationUrl({
      CODESPACE_NAME: "example-space",
      GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "app.github.dev",
    }),
    null,
  );
  assert.equal(
    applicationUrl({
      CODESPACE_NAME: "example-space",
      KITCHENWARE_APP_PORT: "6001",
      GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: "forward.example.invalid",
    }),
    null,
  );
});
test("destino explícito prevalece y admite ruta del mismo origen", () => {
  assert.equal(
    applicationUrl({
      KITCHENWARE_APP_URL: "https://app.example.invalid/login",
      CODESPACE_NAME: "ignored",
    }),
    "https://app.example.invalid/login",
  );
  assert.equal(validateApplicationUrl("/login"), "/login");
});
test("rechaza esquemas ejecutables, credenciales y parámetros que podrían publicar tokens", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:text/html,example",
    "//example.invalid/login",
    "https://user:example@example.invalid",
    "https://example.invalid/login?token=example",
    "https://example.invalid/#example",
    " /login",
    "/\\example.invalid",
    "/login?secret=example",
    "not-a-url",
  ])
    assert.throws(() => validateApplicationUrl(value));
});
test("configuración inválida no revela el valor recibido en el error", () => {
  const marker = "example-sensitive-marker";
  assert.throws(
    () => validateApplicationUrl(marker),
    (error) => !error.message.includes(marker),
  );
  assert.equal(applicationUrl({ CODESPACE_NAME: "bad/name" }), null);
});

test("publicación acepta solo una URL HTTPS explícita sin destinos locales o temporales", () => {
  const options = { publicBuild: true };
  assert.equal(applicationUrl({}, options), null);
  assert.equal(
    applicationUrl(
      { KITCHENWARE_APP_URL: "https://admin.example.com/login" },
      options,
    ),
    "https://admin.example.com/login",
  );
  for (const url of [
    "/login",
    "http://admin.example.com/login",
    "https://localhost/login",
    "https://localhost./login",
    "https://app.localhost/login",
    "https://app.local/login",
    "https://127.0.0.1/login",
    "https://127.1/login",
    "https://[::1]/login",
    "https://192.168.1.1/login",
    "https://admin.internal/login",
    "https://host/login",
    "https://app.example.invalid/login",
    "https://example-space-5173.app.github.dev/login",
    "https://example-space.githubpreview.dev/login",
  ])
    assert.throws(() => applicationUrl({ KITCHENWARE_APP_URL: url }, options));
});

test("vista local conserva destinos explícitos para QA sin hacerlos aptos para publicar", () => {
  assert.equal(
    applicationUrl({ KITCHENWARE_APP_URL: "http://127.0.0.1:15173/login" }),
    "http://127.0.0.1:15173/login",
  );
});
test("codifica caracteres especiales al insertar atributos HTML", () => {
  assert.equal(htmlAttribute("\"<&'"), "&quot;&lt;&amp;&#39;");
});
