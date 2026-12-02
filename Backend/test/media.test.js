import test from "node:test";
import assert from "node:assert/strict";
import { validateUpload } from "../src/controllers/media.controller.js";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR6kAAAAASUVORK5CYII=", "base64");

test("media upload accepts a matching PNG signature", () => {
  const result = validateUpload({ name: "sample.png", mimeType: "image/png", base64: png.toString("base64"), alt: "Sample" });
  assert.equal(result.size, png.length);
  assert.equal(result.alt, "Sample");
});

test("media upload rejects a forged MIME type", () => {
  assert.throws(() => validateUpload({ name: "sample.pdf", mimeType: "application/pdf", base64: png.toString("base64"), alt: "" }), /File type or size is invalid/);
});

test("media upload rejects oversized content before decoding", () => {
  assert.throws(() => validateUpload({ name: "large.png", mimeType: "image/png", base64: "A".repeat(8 * 1024 * 1024), alt: "" }), /Invalid or oversized/);
});
