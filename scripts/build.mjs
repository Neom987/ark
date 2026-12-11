import {cp,mkdir,rm,writeFile} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');for(const p of ['index.html','src','public'])await cp(p,`dist/${p}`,{recursive:true});await writeFile('dist/.nojekyll','');console.log('Static build: dist/ (relative URLs; no client routes or external assets)');
