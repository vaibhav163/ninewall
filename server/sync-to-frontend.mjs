#!/usr/bin/env node
// CLI wrapper: regenerate src/data/projects.js + src/data/editorial.js +
// src/data/content.js from server/data/*.json.
// Usage: node server/sync-to-frontend.mjs
import { syncFrontend } from "./sync.mjs";

const counts = syncFrontend();
console.log(`Synced frontend data: ${counts.projects} projects, ${counts.blogs} blogs, ${counts.news} news, ${counts.events} events, page content with ${counts.faqs} FAQs.`);
