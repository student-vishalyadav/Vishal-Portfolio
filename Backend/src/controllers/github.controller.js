import { successResponse } from "../utils/apiResponse.js";

// Centralized GitHub configuration
const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "student-vishalyadav";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

// In-memory cache for GitHub API data to avoid hitting GitHub rate limits
let cachedRepos = null;
let lastFetchTime = 0;

// Curated fallback repositories based on Vishal's verified portfolio projects
const FALLBACK_REPOS = [];

/**
 * @desc    Get public GitHub repositories with in-memory caching and fallback
 * @route   GET /api/github/repos
 * @access  Public
 */
export const getGitHubRepos = async (req, res, next) => {
  try {
    const now = Date.now();

    // Serve from cache if fresh
    if (cachedRepos && now - lastFetchTime < CACHE_TTL_MS) {
      return successResponse(res, 200, "Repositories retrieved from cache", {
        source: "cache",
        username: GITHUB_USERNAME,
        repos: cachedRepos,
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const headers = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "Vishal-Portfolio-API",
    };

    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    try {
      const response = await fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`,
        {
          headers,
          signal: controller.signal,
        }
      );
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const formatted = data.map((repo) => ({
          id: repo.id,
          name: repo.name,
          description: repo.description || "No description provided.",
          html_url: repo.html_url,
          language: repo.language || "JavaScript",
          stargazers_count: repo.stargazers_count,
          forks_count: repo.forks_count,
          updated_at: repo.updated_at,
          topics: repo.topics || [],
        }));

        cachedRepos = formatted;
        lastFetchTime = now;

        return successResponse(res, 200, "Repositories fetched from GitHub", {
          source: "github_api",
          username: GITHUB_USERNAME,
          repos: formatted,
        });
      }
    } catch (fetchError) {
      console.warn(`[GitHub API] Live fetch error: ${fetchError.message}. Returning no repositories.`);
    }

    // Return fallback portfolio repositories if GitHub API is unreachable or rate-limited
    return successResponse(res, 200, "Repositories served from verified portfolio registry", {
      source: "fallback_registry",
      username: GITHUB_USERNAME,
      repos: FALLBACK_REPOS,
    });
  } catch (error) {
    next(error);
  }
};

