import { readFile, writeFile, mkdir } from 'node:fs/promises';
const page=await readFile('worker/page.html','utf8');
await mkdir('dist',{recursive:true});
await writeFile('dist/index.js','const PAGE='+JSON.stringify(page)+';\n'+await readFile('worker/backend.js','utf8'));
await writeFile('index.html',page.replace('<script>','<script src="./pages-runtime.js"></script>\n<script>'));
