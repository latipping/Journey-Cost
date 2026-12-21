import { readFile, writeFile, mkdir } from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await writeFile('dist/index.js','const PAGE='+JSON.stringify(await readFile('worker/page.html','utf8'))+';\n'+await readFile('worker/backend.js','utf8'));
