"use server";

import { Octokit } from "@octokit/rest";

let cachedStarCount: number | null = null;
let cacheTime: number | null = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export const getGitHubStarCount = async () => {
  if (cachedStarCount !== null && cacheTime !== null) {
    const now = Date.now();
    if (now - cacheTime < CACHE_DURATION) {
      return cachedStarCount.toLocaleString();
    }
  }

  try {
    // Unauthenticated requests share a 60/hour limit per IP, which is always
    // exhausted on Cloudflare's shared egress IPs. Set GITHUB_TOKEN (read-only
    // access to public repos is enough) to use the authenticated limit.
    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
    const { data } = await octokit.repos.get({
      owner: "antiwork",
      repo: "shortest",
    });

    cachedStarCount = data.stargazers_count;
    cacheTime = Date.now();

    return cachedStarCount.toLocaleString();
  } catch (error) {
    console.error("Error fetching GitHub star count:", error);
    return (cachedStarCount || 0).toLocaleString();
  }
};
