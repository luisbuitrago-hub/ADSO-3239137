import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { root } from "../scripts/content.mjs";

test("workflow manual usa rutas de raíz y publica solo dist con permisos limitados", async () => {
  const repository = path.resolve(root, "../../../..");
  const workflow = await readFile(
    path.join(repository, ".github/workflows/kitchenware-page.yml"),
    "utf8",
  );
  const page = path.relative(repository, root).split(path.sep).join("/");
  assert.match(workflow, /on:\s*\n\s+workflow_dispatch:/);
  assert.doesNotMatch(workflow, /^\s*(push|pull_request|schedule):/m);
  assert.equal(
    (workflow.match(/github.ref == 'refs\/heads\/main'/g) || []).length,
    2,
  );
  assert.equal(
    (
      workflow.match(
        /github.repository == 'luisbuitrago-hub\/ADSO-3239137'/g,
      ) || []
    ).length,
    2,
  );
  assert(workflow.includes("working-directory: " + page));
  assert(workflow.includes("path: " + page + "/dist"));
  assert.match(workflow, /node-version: ['"]24['"]/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /package-manager-cache: false/);
  assert.match(workflow, /enablement: false/);
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.match(workflow, /needs: build/);
  assert.match(workflow, /run: node scripts\/verify-artifact.mjs/);
  assert.doesNotMatch(
    workflow,
    /secrets\.|npm (install|ci)|composer|docker|enablement: true/,
  );
});
