import test from "node:test";
import assert from "node:assert/strict";
import baseline from "../../shared/defaultContent.json" with { type: "json" };
import { validateSiteContent } from "../src/validation/cms.validation.js";
import { toPublicContent } from "../src/services/cms.service.js";

test("the migrated baseline passes CMS validation", () => {
  const result = validateSiteContent(baseline);
  assert.equal(result.success, true, result.success ? "" : JSON.stringify(result.error.issues));
});

test("public content omits drafts, confidential work, and unapproved testimonials", () => {
  const snapshot = structuredClone(baseline);
  snapshot.projects.push({ ...snapshot.projects[0], id: "private-project", slug: "private-project", status: "draft", visibility: "private" });
  snapshot.testimonials.push({ id: "testimonial-1", name: "Test Person", designation: "", company: "", imageUrl: "", quote: "Not approved", rating: null, approved: false, visible: true, order: 1 });
  const publicContent = toPublicContent(snapshot);
  assert.equal(publicContent.projects.some((item) => item.id === "private-project"), false);
  assert.equal(publicContent.testimonials.length, 0);
});

test("duplicate project slugs are rejected", () => {
  const snapshot = structuredClone(baseline);
  snapshot.projects.push({ ...snapshot.projects[0], id: "another-project" });
  assert.equal(validateSiteContent(snapshot).success, false);
});
