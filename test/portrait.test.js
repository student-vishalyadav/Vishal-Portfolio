import test from "node:test";
import assert from "node:assert/strict";
import { resolveAboutImageUrl } from "../src/utils/portrait.js";

test("About follows a changed Hero portrait when no override is set", () => {
  const content = { hero: { portraitUrl: "/api/media/new-portrait" }, about: { profileImageUrl: "", showProfileImage: true } };
  assert.equal(resolveAboutImageUrl(content), "/api/media/new-portrait");
});

test("About can use a distinct image or hide its portrait", () => {
  const content = { hero: { portraitUrl: "/api/media/hero" }, about: { profileImageUrl: "/api/media/about", showProfileImage: true } };
  assert.equal(resolveAboutImageUrl(content), "/api/media/about");
  content.about.showProfileImage = false;
  assert.equal(resolveAboutImageUrl(content), "");
});

test("About has no photo when visibility is not explicitly enabled", () => {
  const content = { hero: { portraitUrl: "/api/media/hero" }, about: { profileImageUrl: "" } };
  assert.equal(resolveAboutImageUrl(content), "");
});
