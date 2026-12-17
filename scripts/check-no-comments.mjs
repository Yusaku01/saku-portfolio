import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { parseSync } from 'oxc-parser';

const scriptExtensions = new Set(['.ts', '.mts', '.cts', '.tsx', '.js', '.mjs', '.cjs', '.jsx']);
const componentExtensions = new Set(['.astro', '.svelte', '.vue', '.html']);
const cssExtensions = new Set(['.css', '.scss']);
const hashExtensions = new Set(['.yaml', '.yml', '.toml', '.sh']);
const slashExtensions = new Set(['.rs', '.pkl', '.jsonc']);

const allowedDirective =
  /^(?:\/\/\/\s*<reference\b|\/\/\s*@ts-(?:expect-error|ignore|nocheck|check)\b|\/[/*]\s*(?:eslint|oxlint|prettier|oxfmt|biome)-(?:disable|enable|ignore)|\/[/*]\s*(?:@vite-ignore|#__PURE__|@__PURE__|svelte-ignore|c8 ignore|istanbul ignore|@vitest-environment\b))/;
const licenseNotice = /^\/\*!/;

const isAllowed = (text) => licenseNotice.test(text) || allowedDirective.test(text.trim());

const lineOf = (source, offset) => source.slice(0, offset).split('\n').length;

const scriptComments = (source, offsetBase = 0, fullSource = source, language = 'tsx') =>
  parseSync(`file.${language}`, source)
    .comments.map((comment) => ({
      start: comment.start,
      text: source.slice(comment.start, comment.end),
    }))
    .filter(({ text }) => !isAllowed(text))
    .map(({ start, text }) => ({ line: lineOf(fullSource, offsetBase + start), text }));

const componentComments = (source) => {
  const found = [];
  const embedded = [/^---\r?\n([\s\S]*?)\r?\n---/g, /<script\b[^>]*>([\s\S]*?)<\/script>/g];
  for (const pattern of embedded) {
    for (const match of source.matchAll(pattern)) {
      const start = match.index + match[0].indexOf(match[1]);
      found.push(...scriptComments(match[1], start, source, 'ts'));
    }
  }
  for (const match of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
    const start = match.index + match[0].indexOf(match[1]);
    found.push(...cssComments(match[1], start, source));
  }
  const markup = source
    .replace(/^---\r?\n[\s\S]*?\r?\n---/, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, (block) => block.replace(/[^\n]/g, ' '));
  for (const match of markup.matchAll(/<!--[\s\S]*?-->|\{\s*\/\*[\s\S]*?\*\/\s*\}/g)) {
    const inner = match[0].replace(/^(?:<!--|\{\s*\/\*)\s*/, '');
    if (/^\{\s*\/\*!/.test(match[0]) || /^svelte-ignore\b/.test(inner)) continue;
    found.push({ line: lineOf(source, match.index), text: match[0] });
  }
  return found;
};

const cssComments = (source, offsetBase = 0, fullSource = source) => {
  const found = [];
  const withoutStrings = source.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (value) =>
    value.replace(/[^\n]/g, ' ')
  );
  for (const match of withoutStrings.matchAll(/\/\*[\s\S]*?\*\//g)) {
    if (isAllowed(match[0])) continue;
    found.push({ line: lineOf(fullSource, offsetBase + match.index), text: match[0] });
  }
  return found;
};

const unquoted = (line) =>
  line.replace(/"(?:\\.|[^"\\])*"|'(?:[^']|'')*'/g, (value) => ' '.repeat(value.length));

const lineComments = (source, marker) =>
  source
    .split('\n')
    .map((text, index) => {
      const bare = unquoted(text);
      const position = bare.trimStart().startsWith(marker)
        ? bare.indexOf(marker)
        : bare.search(marker === '#' ? /\s#/ : /\s\/\//);
      return { line: index + 1, text: position < 0 ? '' : text.slice(position).trim() };
    })
    .filter(({ text }) => text.startsWith(marker) && !text.startsWith('#!') && !isAllowed(text));

const commentsIn = (file, source) => {
  const extension = extname(file);
  if (scriptExtensions.has(extension)) {
    return scriptComments(source, 0, source, extension.slice(1).replace(/^[mc]/, ''));
  }
  if (componentExtensions.has(extension)) return componentComments(source);
  if (cssExtensions.has(extension)) return cssComments(source);
  if (hashExtensions.has(extension)) return lineComments(source, '#');
  if (slashExtensions.has(extension)) return lineComments(source, '//');
  return [];
};

const excluded = [/(^|\/)pnpm-lock\.yaml$/, /(^|\/)src\/content\//, /(^|\/)\.agents\//];

const requested = process.argv.slice(2);
const files = (
  requested.length > 0
    ? requested
    : execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean)
).filter((file) => !excluded.some((pattern) => pattern.test(file)));

const violations = files.flatMap((file) => {
  let source;
  try {
    source = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return commentsIn(file, source).map((comment) => ({ file, ...comment }));
});

for (const { file, line, text } of violations) {
  console.error(`${file}:${line} ${text.split('\n')[0].slice(0, 100)}`);
}
if (violations.length > 0) {
  console.error(
    `\n${violations.length} comment(s) found. Express the intent with names, structure, or tests instead (see AGENTS.md).`
  );
  process.exit(1);
}
