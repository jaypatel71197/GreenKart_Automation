/**
 * Postinstall patch for playwright-ai-reporter v0.0.9
 * 
 * Issue: ProviderRegistry.loadConfigFromEnv() only reads the provider TYPE
 * from env vars (e.g., PR_PROVIDER=github) but does NOT pass the required
 * config (token, owner, repo) to the provider constructors.
 * 
 * This patch adds GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO to the
 * PR provider and Bug Tracker provider config objects.
 * 
 * Run: node scripts/patch-ai-reporter.js
 * Or add to package.json: "postinstall": "node scripts/patch-ai-reporter.js"
 */

const fs = require('fs');
const path = require('path');

const registryPath = path.join(
    __dirname,
    '..',
    'node_modules',
    'playwright-ai-reporter',
    'dist',
    'providers',
    'ProviderRegistry.js'
);

if (!fs.existsSync(registryPath)) {
    console.log('⏭️  playwright-ai-reporter not installed yet — skipping patch.');
    process.exit(0);
}

let content = fs.readFileSync(registryPath, 'utf8');

// Check if already patched
if (content.includes('process.env.GITHUB_TOKEN')) {
    console.log('✅ ProviderRegistry already patched.');
    process.exit(0);
}

// Patch PR provider config
content = content.replace(
    /pr: process\.env\.PR_PROVIDER\s*\?\s*\{\s*type: process\.env\.PR_PROVIDER,?\s*\}/,
    `pr: process.env.PR_PROVIDER
                ? {
                    type: process.env.PR_PROVIDER,
                    config: {
                        token: process.env.GITHUB_TOKEN,
                        owner: process.env.GITHUB_OWNER,
                        repo: process.env.GITHUB_REPO,
                    },
                }`
);

// Patch Bug Tracker provider config
content = content.replace(
    /bugTracker: process\.env\.BUG_TRACKER_PROVIDER\s*\?\s*\{\s*type: process\.env\.BUG_TRACKER_PROVIDER,?\s*\}/,
    `bugTracker: process.env.BUG_TRACKER_PROVIDER
                ? {
                    type: process.env.BUG_TRACKER_PROVIDER,
                    config: {
                        token: process.env.GITHUB_TOKEN,
                        owner: process.env.GITHUB_OWNER,
                        repo: process.env.GITHUB_REPO,
                    },
                }`
);

fs.writeFileSync(registryPath, content, 'utf8');
console.log('✅ Patched ProviderRegistry.loadConfigFromEnv() — GitHub config now reads from env vars.');
