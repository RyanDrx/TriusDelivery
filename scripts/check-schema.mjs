// Fails the build check when a page's JSON-LD does not parse, references an @id that no node on the
// page defines, or carries fields the site must not emit (build-stamped dates, coordinates of a P.O. box).
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const BANNED = ['dateModified', 'datePublished', 'geo'];

/** Problems in one page's JSON-LD blocks (already parsed). Exported for the self-check below. */
export function schemaProblems(blocks) {
    const defined = new Set();
    const referenced = new Set();
    const problems = [];
    const walk = (node) => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (node === null || typeof node !== 'object') return;
        const keys = Object.keys(node);
        // A node with only "@id" points at another node; anything more defines it.
        if (typeof node['@id'] === 'string') (keys.length === 1 ? referenced : defined).add(node['@id']);
        for (const key of keys) {
            if (BANNED.includes(key)) problems.push(`has "${key}"`);
            walk(node[key]);
        }
    };
    walk(blocks);
    for (const id of referenced) if (!defined.has(id)) problems.push(`dangling @id ${id}`);
    return problems;
}

function htmlFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []
    );
}

// Self-check of the rule itself, so a silent "0 problems" cannot come from a broken walker.
const sample = schemaProblems([{ '@graph': [{ '@id': 'a', name: 'A', founder: { '@id': 'b' }, geo: {} }] }]);
if (sample.join('|') !== 'has "geo"|dangling @id b') throw new Error(`check-schema self-check failed: ${sample.join('|')}`);

let failed = 0;
for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    const blocks = [];
    const problems = [];
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        try {
            blocks.push(JSON.parse(match[1] ?? ''));
        } catch {
            problems.push('JSON-LD does not parse');
        }
    }
    problems.push(...schemaProblems(blocks));
    if (problems.length > 0) {
        failed += 1;
        console.error(`${relative(DIST, file)}\n  ${[...new Set(problems)].join('\n  ')}`);
    }
}
if (failed > 0) process.exit(1);
console.log('check-schema: JSON-LD parses, every @id resolves, no build-stamped dates or geo');
