import express from "express";
import { getGitHubRepos } from "../controllers/github.controller.js";

const router = express.Router();

router.get("/repos", getGitHubRepos);

export default router;

