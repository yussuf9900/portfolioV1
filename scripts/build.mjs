import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const file of ['index.html','style.css','main.js','story.js']) await copyFile(file,`dist/${file}`);
await cp('public','dist',{recursive:true});
console.log('Build statique prêt dans dist/');
