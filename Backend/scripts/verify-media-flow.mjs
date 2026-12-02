import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = process.env.TEST_API_URL || "http://localhost:5001";
const email = process.env.ADMIN_TEST_EMAIL;
const password = process.env.ADMIN_TEST_PASSWORD;
const imageA = process.env.TEST_IMAGE_A;
const imageB = process.env.TEST_IMAGE_B;
if (!email || !password || !imageA || !imageB) throw new Error("Set ADMIN_TEST_EMAIL, ADMIN_TEST_PASSWORD, TEST_IMAGE_A, and TEST_IMAGE_B.");

let cookie = "";
const call = async (method, path, body, expected = 200) => {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { ...(cookie ? { Cookie: cookie } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (path === "/api/auth/login" && response.ok) cookie = response.headers.get("set-cookie")?.split(";")[0] || "";
  const data = await response.json().catch(() => ({}));
  assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
  return data.data;
};

const upload = async (path, name) => call("POST", "/api/media/admin", {
  name, mimeType: "image/jpeg", alt: name,
  base64: (await readFile(path)).toString("base64"),
}, 201);

const publicSite = () => call("GET", "/api/site");
const adminSite = () => call("GET", "/api/site/admin");
const save = (content, draftRevision) => call("PUT", "/api/site/draft", { content, expectedRevision: draftRevision });
const publish = (draftRevision) => call("POST", "/api/site/publish", { expectedRevision: draftRevision });

await call("GET", "/api/site/admin", undefined, 401);
await call("POST", "/api/media/admin", { name: "invalid.jpg", mimeType: "image/jpeg", base64: "not-an-image", alt: "" }, 401);
await call("POST", "/api/auth/login", { email, password });
const original = await adminSite();
const originalPortrait = original.published.hero.portraitUrl;
const originalGallery = structuredClone(original.published.projects[0].screenshots);
let currentRevision = original.draftRevision;
let restoreNeeded = false;
try {
  await call("POST", "/api/media/admin", { name: "invalid.jpg", mimeType: "image/jpeg", base64: Buffer.from("not-an-image").toString("base64"), alt: "" }, 400);
  const first = await upload(imageA, "portrait-replacement-a.jpg");
  const second = await upload(imageB, "portrait-replacement-b.jpg");
  assert.notEqual(first.url, second.url);
  await call("GET", first.url, undefined, 404);
  let draft = structuredClone(original.draft);
  draft.hero.portraitUrl = first.url;
  draft.projects[0].screenshots = [{ url: second.url, alt: "Project screenshot test", caption: "Media flow verification" }];
  await call("PUT", "/api/site/draft", { content: draft, expectedRevision: currentRevision + 1 }, 409);
  await call("PUT", "/api/site/draft", { content: { ...draft, hero: { ...draft.hero, portraitUrl: "/api/media/000000000000000000000000" } }, expectedRevision: currentRevision }, 400);
  currentRevision = (await save(draft, currentRevision)).draftRevision;
  restoreNeeded = true;
  assert.equal((await call("GET", "/api/site/preview")).content.hero.portraitUrl, first.url);
  assert.equal((await publicSite()).content.hero.portraitUrl, originalPortrait);
  await publish(currentRevision);
  assert.equal((await publicSite()).content.hero.portraitUrl, first.url);
  assert.equal((await publicSite()).content.projects[0].screenshots[0].url, second.url);
  const mediaResponse = await fetch(`${base}${first.url}`);
  assert.equal(mediaResponse.status, 200);
  assert.equal(mediaResponse.headers.get("content-type"), "image/jpeg");
  await call("DELETE", `/api/media/admin/${first.id}`, undefined, 409);
  draft = (await adminSite()).draft;
  draft.hero.portraitUrl = second.url;
  currentRevision = (await save(draft, currentRevision)).draftRevision;
  await publish(currentRevision);
  assert.equal((await publicSite()).content.hero.portraitUrl, second.url);
  assert.equal((await adminSite()).published.hero.portraitUrl, second.url);
  console.log("PASS: two uploads, media selection, preview, gallery, two publishes, authorization and invalid-input checks.");
} finally {
  if (restoreNeeded) {
    const latest = await adminSite();
    const result = await save(original.published, latest.draftRevision);
    await publish(result.draftRevision);
    if (JSON.stringify(original.draft) !== JSON.stringify(original.published)) await save(original.draft, result.draftRevision);
    assert.equal((await publicSite()).content.hero.portraitUrl, originalPortrait);
    assert.deepEqual((await publicSite()).content.projects[0].screenshots, originalGallery);
    console.log("PASS: original published portrait and gallery restored.");
  }
}
