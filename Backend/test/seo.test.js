import test from "node:test";
import assert from "node:assert/strict";
import baseline from "../../shared/defaultContent.json" with { type: "json" };
import { renderMetadata } from "../src/services/seo.service.js";

const html = '<html><head><title>Old</title><meta name="description" content="Old" /><meta property="og:title" content="Old" /><script type="application/ld+json">{}</script></head><body></body></html>';

test("server HTML uses published SEO and escapes markup", () => {
  const content = structuredClone(baseline);
  content.seo.title = '<script>alert("x")</script>';
  content.seo.canonicalUrl = "https://example.com";
  const rendered = renderMetadata(html, content);
  assert.match(rendered, /&lt;script&gt;alert/);
  assert.doesNotMatch(rendered, /<title><script>/);
  assert.match(rendered, /rel="canonical" href="https:\/\/example.com"/);
  assert.match(rendered, /property="og:image" content="https:\/\/example.com\/portrait.jpg"/);
});

test("project HTML uses its own description", () => {
  const project = { ...baseline.projects[0], seoDescription: "Specific project description" };
  const rendered = renderMetadata(html, baseline, project);
  assert.match(rendered, /Specific project description/);
  assert.match(rendered, /Fast Printers/);
});
