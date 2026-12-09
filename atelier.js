import * as THREE from '/vendor/three.module.js';

const clamp = THREE.MathUtils.clamp;
const palette = { frame: 0x263843, panel: 0x121d27, cyan: 0x66deff, lime: 0xb8f776 };

export function mountAtelier() {
 const canvas = document.querySelector('#atelier-canvas');
 const stage = canvas.parentElement;
 const atelier = document.querySelector('#atelier');
 const stops = ['home','atelier-code','atelier-build','atelier-secure'].map(id => document.getElementById(id));
 const gl = canvas.getContext('webgl2', { alpha: false, antialias: true });
 if (!gl) return;
 const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
 renderer.outputColorSpace = THREE.SRGBColorSpace;
 const scene = new THREE.Scene();
 scene.background = new THREE.Color(0x080e16);
 scene.fog = new THREE.FogExp2(0x080e16, .049);
 const camera = new THREE.PerspectiveCamera();
 const material = color => new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: .3 });
 const glow = color => new THREE.MeshBasicMaterial({ color });
 const frame = material(palette.frame);
 const panel = material(palette.panel);
 const cyan = glow(palette.cyan);
 const lime = glow(palette.lime);
 const box = (parent, surface, w,h,d,x,y,z) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),surface);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
 };
 scene.add(new THREE.HemisphereLight(0xbce7ff,0x27323d,2.7));
 const light = new THREE.DirectionalLight(0x9bd9fa,2.2);
 light.position.set(4,7,5);
 scene.add(light);
 box(scene,panel,16,.18,61,0,-.14,-17);
 const grid = new THREE.GridHelper(60,60,0x32566a,0x223848);
 grid.scale.x=.26;
 grid.position.z=-17;
 scene.add(grid);
 for (let i=0;i<14;i++) {
  const z=8-i*4;
  for (const x of [-6,6]) {
   box(scene,frame,.24,5,.28,x,2.5,z);
   box(scene,i%3===0?lime:cyan,.11,3,.07,x,2.6,z+.19);
  }
  box(scene,frame,12,.22,.28,0,5,z);
 }
 for (const x of [-3.8,4.9]) {
  for (let i=0;i<3;i++) {
   const z=2-i*1.35;
   box(scene,frame,1.05,3,.95,x,1.5,z);
   box(scene,panel,.86,2.7,.08,x,1.5,z+.51);
   for(let j=0;j<7;j++) {
    box(scene,frame,.72,.19,.04,x,2.65-j*.35,z+.57);
    box(scene,j%3===0?lime:cyan,.09,.035,.045,x+.24,2.65-j*.35,z+.60);
   }
  }
 }
 box(scene,frame,4,.18,1.65,2.2,1.05,-6);
 for(const x of [.55,3.85]) box(scene,frame,.18,1.05,1.4,x,.52,-6);
 const monitors = new THREE.Group();
 monitors.position.set(2.2,1.82,-6.6);
 scene.add(monitors);
 for (const offset of [-.93,.93]) {
  const monitor = new THREE.Group();
  monitor.position.x=offset;
  monitor.rotation.y=-offset*.24;
  monitors.add(monitor);
  box(monitor,frame,1.78,1.08,.12,0,0,0);
  box(monitor,panel,1.65,.95,.04,0,0,.08);
  for(let j=0;j<8;j++) {
   const width=[.61,1.1,.7,.98,.52,.8,1.25,.55][j];
   box(monitor,j%3===0?lime:cyan,width,.027,.018,-.7+width/2+(j%2)*.09,.36-j*.10,.11);
  }
 }
 const stack = new THREE.Group();
 stack.position.set(2.1,1.8,-16);
 scene.add(stack);
 const layers = [];
 for(let i=0;i<3;i++) {
  const layer = new THREE.Group();
  stack.add(layer);
  layers.push(layer);
  box(layer,frame,3,.23,2,0,0,0);
  box(layer,i===1?lime:cyan,2.82,.038,.035,0,0,1.02);
  for(let j=0;j<5;j++) box(layer,panel,.37,.095,.86,-1+j*.5,.15,0);
 }
 const stations = [];
 for(let i=0;i<4;i++) {
  const x=.2+i*1.32;
  box(scene,frame,1.15,.39,1.4,x,.24,-28);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.48,.055,8,24),glow(palette.cyan));
  ring.position.set(x,1.14,-28);
  ring.rotation.y=Math.PI/2;
  scene.add(ring);
  stations.push(ring);
 }
 box(scene,cyan,5.6,.025,.035,2.15,1.14,-28);
 const artifact = new THREE.Mesh(new THREE.IcosahedronGeometry(.23,0),lime);
 scene.add(artifact);

 const poses = [
  [[-.6,2.65,9],[1.6,1.8,-2]],
  [[-.45,2.75,-.5],[1.45,1.72,-6.3]],
  [[-.9,3.6,-9],[1.35,1.65,-16]],
  [[.35,3.42,-21],[1.6,1.1,-28]],
 ];
 const from = new THREE.Vector3();
 const to = new THREE.Vector3();
 let pending=0;
 let visible=true;
 let lost=false;
 function render() {
  pending=0;
  const paused=document.body.classList.contains('motion-off');
  if (lost || !visible || document.hidden || paused) return;
  const width=stage.clientWidth;
  const height=stage.clientHeight;
  if (!width || !height) return;
  const mobile=width<700;
  const pixelRatio=Math.min(devicePixelRatio,mobile?1:1.5);
  if(canvas.width!==Math.floor(width*pixelRatio)||canvas.height!==Math.floor(height*pixelRatio)){
   renderer.setPixelRatio(pixelRatio);
   renderer.setSize(width,height,false);
  }
  camera.aspect=width/height;
  camera.fov=mobile?68:52;
  camera.updateProjectionMatrix();
  const centers=stops.map((stop,index)=>{
   const rect=stop.getBoundingClientRect();
   return index===0?rect.top:rect.top+rect.height/2-height/2;
  });
  const segment=centers[2]<=0?2:centers[1]<=0?1:0;
  const progress=clamp(-centers[segment]/Math.max(1,centers[segment+1]-centers[segment]),0,1);
  const eased=progress*progress*(3-2*progress);
  const [start,look]=poses[segment];
  const [end,lookEnd]=poses[segment+1];
  camera.position.fromArray(start).lerp(to.fromArray(end),eased);
  from.fromArray(look).lerp(to.fromArray(lookEnd),eased);
  if(mobile) {
   from.x+=.85;
   from.y-=1.75;
  } else {
   from.x-=1.6;
  }
  camera.lookAt(from);
  const stackProgress=clamp(segment+progress-1,0,1);
  layers.forEach((layer,i)=>{
   layer.position.y=(1-i)*THREE.MathUtils.lerp(1.05,.49,stackProgress);
   layer.rotation.y=(1-stackProgress)*(i-1)*.46;
  });
  const pipelineProgress=clamp(segment+progress-2.3,0,.7)/.7;
  artifact.position.set(-.35+pipelineProgress*4.8,1.14,-28);
  artifact.rotation.set(pipelineProgress*4,pipelineProgress*7,0);
  stations.forEach((station,i)=>station.material.color.setHex(pipelineProgress>i/4?palette.lime:palette.cyan));
  renderer.render(scene,camera);
  stage.classList.add('atelier-live');
 }
 function schedule() {
  if(!pending) pending=requestAnimationFrame(render);
 }
 function syncMotion() {
  if(document.body.classList.contains('motion-off')) stage.classList.remove('atelier-live');
  else schedule();
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible) schedule();
 }).observe(atelier);
 new ResizeObserver(schedule).observe(stage);
 addEventListener('scroll',schedule,{passive:true});
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('atelier-motion',syncMotion);
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  lost=true;
  stage.classList.remove('atelier-live');
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;
  schedule();
 });
 schedule();
}
