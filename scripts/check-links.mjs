// Fails if the built site links to an internal page without its trailing slash
// (those URLs 301 on Netlify and disagree with the canonical). Run after `pnpm build`.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
// Internal page path with no file extension and no trailing slash, as an href or an absolute URL.
const SLASHLESS = /(?:href="|https:\/\/trius\.delivery)(\/[a-z0-9][a-z0-9/-]*[a-z0-9])(?=["#?])/g;

function htmlFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return htmlFiles(path);
        return entry.name.endsWith('.html') ? [path] : [];
    });
}

const problems = [];
for (const file of htmlFiles(DIST)) {
    for (const match of readFileSync(file, 'utf8').matchAll(SLASHLESS)) {
        problems.push(`${file}: ${String(match[1])}`);
    }
}

if (problems.length > 0) {
    console.error(`Internal links without a trailing slash (${String(problems.length)}):\n${[...new Set(problems)].join('\n')}`);
    process.exit(1);
}
console.log('check-links: every internal link uses the trailing slash');
