// GitHub auto-sync for Ninewall Realty — owner-only, runs after a
// successful Publish rebuild (see POST /api/admin/publish in admin.mjs).
//
// Why: admin-panel content lives in server/data/*.json on the host's disk.
// On hosts with an ephemeral filesystem a restart/redeploy can roll that
// content back to whatever is in the code repository. This module commits
// the latest CONTENT files back to GitHub (one atomic commit via the Git
// Data API: blobs -> tree with base_tree -> commit -> ref update), so the
// repository always holds the panel's latest content.
//
// Config (environment ONLY — never hardcode, never log, never return):
//   GITHUB_TOKEN    fine-grained PAT, Contents: Read and write on the repo.
//                   If unset, sync is skipped cleanly.
//   GITHUB_REPO     default "vaibhav163/ninewall"
//   GITHUB_BRANCH   default "main"
//   GITHUB_API_BASE default "https://api.github.com" (tests point this at a
//                   local mock; production never needs it)
//
// HARD RULE — allowlist only. Only the files listed below (plus uploaded
// photos under server/uploads/) can EVER be synced. Leads, employee
// accounts and sessions (server/data/leads.json, users.json, sessions.json)
// are private data and are deliberately NOT on the list — there is no code
// path that can include them.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { rootDir, serverDir, uploadsDir } from "./lib/data.mjs";

// Repo-relative paths of the content files that may be synced.
const CONTENT_FILES = [
  "server/data/projects.json",
  "server/data/blogs.json",
  "server/data/news.json",
  "server/data/events.json",
  "server/data/content.json",
  "src/data/projects.js",
  "src/data/editorial.js",
  "src/data/content.js",
];

const COMMIT_MESSAGE = "Admin publish sync — content updated from admin panel";

// Collect { repoPath, absPath } for every allowlisted file that exists.
function collectFiles() {
  const out = [];
  for (const rel of CONTENT_FILES) {
    const abs = join(rootDir, rel);
    if (existsSync(abs) && statSync(abs).isFile()) out.push({ repoPath: rel, absPath: abs });
  }
  // Uploaded photos (admin image library). Includes .gitkeep when present so
  // the folder itself never vanishes from the repo.
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const abs = join(dir, name);
      if (statSync(abs).isDirectory()) walk(abs);
      else {
        const rel = relative(serverDir, abs).split(sep).join("/");
        out.push({ repoPath: `server/${rel}`, absPath: abs });
      }
    }
  };
  if (existsSync(uploadsDir)) walk(uploadsDir);
  return out;
}

export async function syncToGitHub() {
  const token = process.env.GITHUB_TOKEN || "";
  if (!token) {
    return { status: "skipped", reason: "GITHUB_TOKEN is not set on the server" };
  }
  const repo = process.env.GITHUB_REPO || "vaibhav163/ninewall";
  const branch = process.env.GITHUB_BRANCH || "main";
  const apiBase = (process.env.GITHUB_API_BASE || "https://api.github.com").replace(/\/+$/, "");

  // Defence in depth: the token must never appear in anything we return or
  // log, even if an upstream error message somehow echoed it back.
  const scrub = (s) => String(s || "").split(token).join("***");

  async function gh(path, { method = "GET", body } = {}) {
    let res;
    try {
      res = await fetch(`${apiBase}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          "User-Agent": "ninewall-realty-admin-sync",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (e) {
      throw new Error(`Could not reach GitHub (${scrub(e.message)})`);
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }
    if (!res.ok) {
      const msg = (data && data.message) || text.slice(0, 200) || res.statusText;
      throw new Error(`GitHub API ${res.status}: ${scrub(msg)}`);
    }
    return data;
  }

  try {
    const files = collectFiles();
    if (!files.length) {
      return { status: "failed", error: "No content files were found on the server to sync." };
    }

    const repoPath = `/repos/${repo}`;
    // 1) Current branch head -> base commit + its tree.
    const ref = await gh(`${repoPath}/git/ref/heads/${encodeURIComponent(branch)}`);
    const baseCommitSha = ref.object.sha;
    const baseCommit = await gh(`${repoPath}/git/commits/${baseCommitSha}`);
    const baseTreeSha = baseCommit.tree.sha;

    // 2) One blob per file (base64, so uploaded photos sync correctly).
    const treeEntries = [];
    for (const f of files) {
      const blob = await gh(`${repoPath}/git/blobs`, {
        method: "POST",
        body: { content: readFileSync(f.absPath).toString("base64"), encoding: "base64" },
      });
      treeEntries.push({ path: f.repoPath, mode: "100644", type: "blob", sha: blob.sha });
    }

    // 3) New tree on top of the current one, 4) one commit, 5) move the ref.
    const tree = await gh(`${repoPath}/git/trees`, {
      method: "POST",
      body: { base_tree: baseTreeSha, tree: treeEntries },
    });
    const commit = await gh(`${repoPath}/git/commits`, {
      method: "POST",
      body: { message: COMMIT_MESSAGE, tree: tree.sha, parents: [baseCommitSha] },
    });
    await gh(`${repoPath}/git/refs/heads/${encodeURIComponent(branch)}`, {
      method: "PATCH",
      body: { sha: commit.sha },
    });

    return { status: "synced", commit: String(commit.sha).slice(0, 7), files: files.length };
  } catch (e) {
    return { status: "failed", error: scrub(e.message) };
  }
}
