/**
 * ──────────────────────────────────────────────────────────────
 *  Local Auto-Fix Utility
 * ──────────────────────────────────────────────────────────────
 *  Reads AI-generated fix suggestions from test-results/fixes/
 *  and applies them directly to the failing test files.
 *
 *  Usage:
 *    node utils/autofix/applyAiFix.js                  # apply ALL fixes
 *    node utils/autofix/applyAiFix.js --dry-run        # preview only
 *    node utils/autofix/applyAiFix.js --fix <filename> # apply one fix
 * ──────────────────────────────────────────────────────────────
 */

const fs = require('fs');
const path = require('path');

// ── Configuration ────────────────────────────────────────────
const TEST_RESULTS_DIR = path.resolve(__dirname, '../../test-results');
const FIXES_DIR = path.join(TEST_RESULTS_DIR, 'fixes');
const FAILURES_FILE = path.join(TEST_RESULTS_DIR, 'testFailures.json');
const BACKUP_SUFFIX = '.bak';

// ── CLI args ─────────────────────────────────────────────────
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const specificFix = args.includes('--fix') ? args[args.indexOf('--fix') + 1] : null;

// ── Helpers ──────────────────────────────────────────────────

/**
 * Extract the code block from an AI-generated fix markdown file.
 * Looks for ```javascript or ```js or ```ts fenced code blocks.
 */
function extractCodeFromMarkdown(mdContent) {
    // Match fenced code blocks: ```javascript ... ``` or ```js ... ``` or ```ts ... ```
    const codeBlockRegex = /```(?:javascript|js|ts|typescript)\s*\n([\s\S]*?)```/g;
    const matches = [];
    let match;
    while ((match = codeBlockRegex.exec(mdContent)) !== null) {
        matches.push(match[1].trim());
    }
    if (matches.length === 0) {
        return null;
    }
    // Return the largest code block (most likely the full fix)
    return matches.reduce((a, b) => (a.length >= b.length ? a : b));
}

/**
 * Check if the extracted code is a full test block or a partial (line-level) fix.
 * A full block starts with test( ... )
 */
function isFullTestBlock(code) {
    return /^\s*test\s*\(/.test(code);
}

/**
 * For a partial fix (only changed lines), find and replace matching lines
 * in the original source code.
 *
 * Strategy: extract "old line" from comments like "// Replace this..." or
 * from the original file, and match with the new code.
 */
function applyPartialFix(sourceCode, fixCode, failure) {
    // Try to find a "Replace this" comment pattern in the fix
    // Common patterns:
    //   // Replace this incorrect line:
    //   // await page.locator(...)...
    //   // With the correct selector:
    //   await page.locator(...)...

    // Strip comment-only lines from the fix code to get actual executable lines
    const fixLines = fixCode.split('\n')
        .filter(line => {
            const trimmed = line.trim();
            return trimmed.length > 0 && !trimmed.startsWith('//');
        });

    if (fixLines.length === 0) return null;

    // Read the original file and find the error line from the failure info
    const errorLine = failure.location?.line;
    if (!errorLine) {
        // Fallback: try to find the wrong line from the fix comments
        const commentedOldLine = fixCode.split('\n')
            .filter(l => l.trim().startsWith('//'))
            .map(l => l.trim().replace(/^\/\/\s*/, ''))
            .find(l => l.startsWith('await ') || l.startsWith('expect(') || l.startsWith('const ') || l.startsWith('let '));

        if (!commentedOldLine) return null;

        // Find and replace that line in source
        const sourceLines = sourceCode.split('\n');
        let replaced = false;
        for (let i = 0; i < sourceLines.length; i++) {
            if (sourceLines[i].trim() === commentedOldLine.trim()) {
                const indent = sourceLines[i].match(/^(\s*)/)[1];
                sourceLines[i] = fixLines.map((l, idx) => idx === 0 ? indent + l.trim() : indent + l.trim()).join('\n');
                replaced = true;
                break;
            }
        }
        return replaced ? sourceLines.join('\n') : null;
    }

    // Use the error line number to find the problematic area
    const sourceLines = sourceCode.split('\n');

    // The error typically points to where the timeout/assertion failed
    // We need to find the actual bad locator line near that location
    // Search upward from the error line for the await/locator line
    let targetLineIdx = -1;

    // First, look in the failure's error message for the specific locator
    const locatorMatch = failure.errorStack?.match(/waiting for locator\('([^']+)'\)/);
    if (locatorMatch) {
        const badSelector = locatorMatch[1];
        for (let i = 0; i < sourceLines.length; i++) {
            if (sourceLines[i].includes(badSelector)) {
                targetLineIdx = i;
                break;
            }
        }
    }

    // Fallback: use error line (adjust for 0-based index)
    if (targetLineIdx === -1) {
        targetLineIdx = errorLine - 1;
    }

    if (targetLineIdx < 0 || targetLineIdx >= sourceLines.length) return null;

    // Replace the target line with the fix lines
    const indent = sourceLines[targetLineIdx].match(/^(\s*)/)[1];
    const newLines = fixLines.map(l => indent + l.trim());

    // Also remove the comment line above if it's a "BUG:" comment
    let startReplace = targetLineIdx;
    if (startReplace > 0 && sourceLines[startReplace - 1].trim().startsWith('// BUG:')) {
        startReplace--;
    }

    sourceLines.splice(startReplace, targetLineIdx - startReplace + 1, ...newLines);
    return sourceLines.join('\n');
}

/**
 * Find the test block boundaries in the source file.
 * Matches test('title', async (...) => { ... }); including nested braces.
 *
 * Strategy: find the test( start, then track parentheses to find
 * the outermost closing ");".  Inside those parens we don't need
 * to parse braces — we just balance parens which is more reliable
 * because the test() call is one big argument list.
 */
function findTestBlock(sourceCode, testTitle) {
    // Escape special regex characters in the test title
    const escaped = testTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match test('title' or test("title"
    const testStartRegex = new RegExp(
        `(\\btest\\s*\\(\\s*(?:'${escaped}'|"${escaped}"|` + '`' + escaped + '`' + `))`
    );

    let startMatch = testStartRegex.exec(sourceCode);

    // ── Fuzzy fallback: if exact title not found, try keyword matching ──
    if (!startMatch) {
        console.log(`   ℹ️  Exact title not found, trying fuzzy match...`);
        // Extract significant keywords from the title (3+ chars, not common words)
        const stopWords = new Set(['the', 'and', 'with', 'for', 'that', 'this', 'from', 'test', 'verify', 'should']);
        const keywords = testTitle.toLowerCase()
            .split(/\s+/)
            .filter(w => w.length >= 3 && !stopWords.has(w));

        // Find all test(...) blocks in the source
        const testBlockRegex = /\btest\s*\(\s*(['"`])(.*?)\1/g;
        let bestMatch = null;
        let bestScore = 0;
        let match;

        while ((match = testBlockRegex.exec(sourceCode)) !== null) {
            const foundTitle = match[2].toLowerCase();
            let score = 0;
            for (const kw of keywords) {
                if (foundTitle.includes(kw)) score++;
            }
            if (score > bestScore) {
                bestScore = score;
                bestMatch = match;
            }
        }

        // Require at least 2 keyword matches or 50% of keywords
        if (bestMatch && bestScore >= Math.max(2, keywords.length * 0.5)) {
            console.log(`   ✅ Fuzzy matched: "${bestMatch[2]}" (${bestScore}/${keywords.length} keywords)`);
            startMatch = bestMatch;
        }
    }

    if (!startMatch) {
        return null;
    }

    const startIndex = startMatch.index;

    // Find "test(" — the opening paren of the test() call
    let parenStart = sourceCode.indexOf('(', startIndex);
    if (parenStart === -1) return null;

    // Now balance parentheses to find the matching closing ")"
    let parenCount = 0;
    let endIndex = -1;
    let inString = false;
    let stringChar = '';
    let inTemplate = false;
    let templateDepth = 0;

    for (let i = parenStart; i < sourceCode.length; i++) {
        const ch = sourceCode[i];
        const prev = i > 0 ? sourceCode[i - 1] : '';

        // Handle string literals (skip content inside strings)
        if (!inString && !inTemplate && (ch === "'" || ch === '"')) {
            inString = true;
            stringChar = ch;
            continue;
        }
        if (inString && ch === stringChar && prev !== '\\') {
            inString = false;
            continue;
        }
        if (inString) continue;

        // Handle template literals
        if (!inTemplate && ch === '`') {
            inTemplate = true;
            templateDepth++;
            continue;
        }
        if (inTemplate && ch === '`') {
            templateDepth--;
            if (templateDepth === 0) inTemplate = false;
            continue;
        }
        if (inTemplate) continue;

        // Balance parentheses
        if (ch === '(') {
            parenCount++;
        } else if (ch === ')') {
            parenCount--;
            if (parenCount === 0) {
                endIndex = i + 1; // include the closing )
                // Include trailing semicolon if present
                if (endIndex < sourceCode.length && sourceCode[endIndex] === ';') {
                    endIndex++;
                }
                break;
            }
        }
    }

    if (endIndex === -1) return null;

    return {
        start: startIndex,
        end: endIndex,
        original: sourceCode.substring(startIndex, endIndex),
    };
}

/**
 * Detect indentation of the original test block
 */
function detectIndentation(sourceCode, blockStart) {
    // Walk backwards from blockStart to find the line start
    let lineStart = blockStart;
    while (lineStart > 0 && sourceCode[lineStart - 1] !== '\n') {
        lineStart--;
    }
    const indent = sourceCode.substring(lineStart, blockStart);
    return indent;
}

/**
 * Re-indent a code block to match the target indentation
 */
function reindent(code, targetIndent) {
    const lines = code.split('\n');
    // Find the minimum indentation in the code block (ignoring empty lines)
    const indents = lines
        .filter(l => l.trim().length > 0)
        .map(l => l.match(/^(\s*)/)[1].length);
    const minIndent = Math.min(...indents);

    return lines
        .map((line, i) => {
            if (line.trim().length === 0) return '';
            const stripped = line.substring(minIndent);
            return i === 0 ? stripped : targetIndent + stripped;
        })
        .join('\n');
}

// ── Main ─────────────────────────────────────────────────────

function main() {
    console.log('═══════════════════════════════════════════════════');
    console.log('  🤖 AI Auto-Fix: Applying AI-suggested fixes');
    console.log('═══════════════════════════════════════════════════');
    if (isDryRun) {
        console.log('  ⚡ DRY-RUN mode — no files will be modified\n');
    }

    // 1. Load failures metadata
    if (!fs.existsSync(FAILURES_FILE)) {
        console.error('❌ No testFailures.json found. Run tests first.');
        process.exit(1);
    }
    const failures = JSON.parse(fs.readFileSync(FAILURES_FILE, 'utf8'));
    if (failures.length === 0) {
        console.log('✅ No failures to fix!');
        return;
    }
    console.log(`📋 Found ${failures.length} failure(s) with AI fixes available.\n`);

    // 2. Load fix files
    if (!fs.existsSync(FIXES_DIR)) {
        console.error('❌ No fixes directory found. Enable generateFix: true in config.');
        process.exit(1);
    }
    const fixFiles = fs.readdirSync(FIXES_DIR).filter(f => f.endsWith('.md'));
    if (fixFiles.length === 0) {
        console.error('❌ No fix files found in', FIXES_DIR);
        process.exit(1);
    }

    let appliedCount = 0;
    let skippedCount = 0;

    // 3. Process each failure
    for (const failure of failures) {
        console.log(`───────────────────────────────────────────────`);
        console.log(`🔍 Test: "${failure.testTitle}"`);
        console.log(`   File: ${failure.testFile}`);
        console.log(`   Error: ${failure.errorCategory}`);

        // Find matching fix file (by testId in filename)
        const matchingFix = fixFiles.find(f => f.includes(failure.testId));
        if (!matchingFix) {
            console.log(`   ⚠️  No matching fix file found — skipping`);
            skippedCount++;
            continue;
        }

        if (specificFix && !matchingFix.includes(specificFix)) {
            console.log(`   ⏭️  Skipped (--fix filter)`);
            skippedCount++;
            continue;
        }

        const fixPath = path.join(FIXES_DIR, matchingFix);
        console.log(`   📄 Fix file: ${matchingFix}`);

        // 4. Extract code from fix markdown
        const fixContent = fs.readFileSync(fixPath, 'utf8');
        const fixCode = extractCodeFromMarkdown(fixContent);
        if (!fixCode) {
            console.log(`   ⚠️  Could not extract code block from fix — skipping`);
            skippedCount++;
            continue;
        }

        // 5. Read the source test file
        if (!fs.existsSync(failure.testFile)) {
            console.log(`   ❌ Test file not found: ${failure.testFile}`);
            skippedCount++;
            continue;
        }
        const sourceCode = fs.readFileSync(failure.testFile, 'utf8');

        let newSource;

        if (isFullTestBlock(fixCode)) {
            // ── Full test block replacement ──
            console.log(`   🔧 Mode: Full test block replacement`);

            const testBlock = findTestBlock(sourceCode, failure.testTitle);
            if (!testBlock) {
                console.log(`   ⚠️  Could not locate test block in source — skipping`);
                skippedCount++;
                continue;
            }

            const indent = detectIndentation(sourceCode, testBlock.start);
            let reindentedFix = reindent(fixCode, indent);

            // Preserve original test title if the AI renamed it
            const origTitleMatch = testBlock.original.match(/test\s*\(\s*(['"`])(.*?)\1/);
            const fixTitleMatch = reindentedFix.match(/test\s*\(\s*(['"`])(.*?)\1/);
            if (origTitleMatch && fixTitleMatch && origTitleMatch[2] !== fixTitleMatch[2]) {
                console.log(`   📛 AI renamed test — preserving original title`);
                reindentedFix = reindentedFix.replace(
                    fixTitleMatch[0],
                    `test(${origTitleMatch[1]}${origTitleMatch[2]}${origTitleMatch[1]}`
                );
            }

            console.log(`\n   📝 ORIGINAL (lines ${sourceCode.substring(0, testBlock.start).split('\n').length}-${sourceCode.substring(0, testBlock.end).split('\n').length}):`);
            const origPreview = testBlock.original.split('\n').slice(0, 3).map(l => `      ${l}`).join('\n');
            console.log(origPreview + '\n      ...');

            console.log(`\n   ✨ AI FIX:`);
            const fixPreview = reindentedFix.split('\n').slice(0, 3).map(l => `      ${l}`).join('\n');
            console.log(fixPreview + '\n      ...');

            newSource =
                sourceCode.substring(0, testBlock.start) +
                reindentedFix +
                sourceCode.substring(testBlock.end);
        } else {
            // ── Partial / line-level fix ──
            console.log(`   🔧 Mode: Line-level fix (partial replacement)`);

            newSource = applyPartialFix(sourceCode, fixCode, failure);
            if (!newSource) {
                console.log(`   ⚠️  Could not determine which line to replace — skipping`);
                skippedCount++;
                continue;
            }

            console.log(`\n   ✨ AI FIX (partial):`);
            const fixPreview = fixCode.split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).slice(0, 3).map(l => `      ${l}`).join('\n');
            console.log(fixPreview);
        }

        if (isDryRun) {
            console.log(`\n   ⚡ DRY-RUN: Would apply fix to ${path.basename(failure.testFile)}`);
            appliedCount++;
            continue;
        }

        // 8. Create backup
        const backupPath = failure.testFile + BACKUP_SUFFIX;
        fs.copyFileSync(failure.testFile, backupPath);
        console.log(`\n   💾 Backup: ${path.basename(backupPath)}`);

        // 9. Apply the fix
        fs.writeFileSync(failure.testFile, newSource, 'utf8');
        console.log(`   ✅ Fix applied to: ${path.basename(failure.testFile)}`);
        appliedCount++;
    }

    // Summary
    console.log(`\n═══════════════════════════════════════════════════`);
    console.log(`  📊 Auto-Fix Summary`);
    console.log(`═══════════════════════════════════════════════════`);
    console.log(`  ✅ Applied: ${appliedCount}`);
    console.log(`  ⏭️  Skipped: ${skippedCount}`);
    if (!isDryRun && appliedCount > 0) {
        console.log(`\n  💡 Backups saved as *.bak files`);
        console.log(`  🔄 Run tests again to verify the fix:`);
        console.log(`     npx playwright test Tests/aiReporter --project=chromium-desktop`);
        console.log(`\n  ↩️  To revert: node utils/autofix/applyAiFix.js --revert`);
    }
    console.log('═══════════════════════════════════════════════════\n');
}

// ── Revert mode ──────────────────────────────────────────────
if (args.includes('--revert')) {
    console.log('🔄 Reverting auto-fixes from backup files...\n');
    const failures = JSON.parse(fs.readFileSync(FAILURES_FILE, 'utf8'));
    let reverted = 0;
    for (const failure of failures) {
        const backupPath = failure.testFile + BACKUP_SUFFIX;
        if (fs.existsSync(backupPath)) {
            fs.copyFileSync(backupPath, failure.testFile);
            fs.unlinkSync(backupPath);
            console.log(`  ✅ Reverted: ${path.basename(failure.testFile)}`);
            reverted++;
        }
    }
    console.log(`\n  Reverted ${reverted} file(s).`);
    process.exit(0);
}

main();
