import test from "node:test";
import assert from "node:assert/strict";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";

test("user save hook hashes a new password and preserves an unchanged hash", async () => {
  const user = new User({ name: "Test Admin", email: "admin@example.com", password: "test-password" });

  await User.schema.s.hooks.execPre("save", user, []);
  assert.notEqual(user.password, "test-password");
  assert.equal(await user.matchPassword("test-password"), true);

  const originalHash = user.password;
  const unchangedUser = User.hydrate({
    name: user.name,
    email: user.email,
    password: originalHash,
  });
  await User.schema.s.hooks.execPre("save", unchangedUser, []);
  assert.equal(unchangedUser.password, originalHash);
});

test("project save hook creates a slug and copies the repository URL", async () => {
  const project = new Project({
    title: "Sample Project",
    githubUrl: "https://github.com/example/sample-project",
  });

  await Project.schema.s.hooks.execPre("save", project, []);
  assert.equal(project.slug, "sample-project");
  assert.equal(project.repositoryUrl, project.githubUrl);
});
