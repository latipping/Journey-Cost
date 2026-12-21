import { readFile, writeFile, mkdir } from 'node:fs/promises';
const {version}=JSON.parse(await readFile('package.json','utf8'));
if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Use a MAJOR.MINOR.PATCH release version in package.json');
const source=await readFile('worker/page.html','utf8');
if(!source.includes('__APP_VERSION__'))throw Error('Missing app version placeholder');
const page=source.replaceAll('__APP_VERSION__',version);
const assets={};
for(const [path,type] of [
 ['app-icon.svg','image/svg+xml'],['manifest.webmanifest','application/manifest+json'],
 ...[180,192,512].map(size=>['icons/icon-'+size+'.png','image/png'])
])assets['/'+path]={type,data:(await readFile(path)).toString('base64')};
await mkdir('dist',{recursive:true});
await writeFile('dist/index.js','const PAGE='+JSON.stringify(page)+';\nconst ASSETS='+JSON.stringify(assets)+';\n'+await readFile('worker/backend.js','utf8'));
await writeFile('index.html',page.replace('<script>','<script src="./pages-runtime.js"></script>\n<script>'));

