import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const file of ['index.html','style.css','main.js','atelier.js']) await copyFile(file,`dist/${file}`);
await cp('public','dist',{recursive:true});
await mkdir('dist/vendor',{recursive:true});
for(const file of ['three.module.js','three.core.js']) {
 await copyFile(`node_modules/three/build/${file}`,`dist/vendor/${file}`);
}
await copyFile('node_modules/three/LICENSE','dist/vendor/three-LICENSE.txt');
console.log('Build statique prêt dans dist/');
