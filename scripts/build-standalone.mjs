import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist-standalone');

const templateHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const files = fs.readdirSync(outDir);

const cssFile = files.find((f) => f.endsWith('.css'));
const jsFile = files.find((f) => f.endsWith('.js'));

if (!jsFile) {
  throw new Error('Standalone build failed: no JavaScript bundle found in dist-standalone.');
}

const cssContent = cssFile ? fs.readFileSync(path.join(outDir, cssFile), 'utf8') : '';
const jsContent = fs.readFileSync(path.join(outDir, jsFile), 'utf8');

// Escape closing </script and </style tags so the HTML parser never truncates inline blocks
const safeJsContent = jsContent.replace(/<\/(script)/gi, '<\\/$1');
const safeCssContent = cssContent.replace(/<\/(style)/gi, '<\\/$1');

let html = templateHtml.replace(
  /<script\s+type="module"\s+src="\/src\/main\.tsx"\s*><\/script>/i,
  ''
);

// Use replacement callback functions to avoid interpreting $&, $', $` patterns in minified bundles
if (safeCssContent) {
  html = html.replace('</head>', () => `  <style>\n${safeCssContent}\n  </style>\n  </head>`);
}

html = html.replace('</body>', () => `  <script>\n${safeJsContent}\n  </script>\n  </body>`);

const finalPath = path.join(outDir, 'index.html');
fs.writeFileSync(finalPath, html, 'utf8');

for (const f of files) {
  if (f !== 'index.html') {
    fs.rmSync(path.join(outDir, f), { force: true });
  }
}

const stats = fs.statSync(finalPath);
console.log(`Standalone single-file built: ${finalPath} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`);
