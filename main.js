const skills = [
 ['&lt;/&gt;','Frontend','HTML · CSS · JavaScript<br>React · Angular'],
 ['{ }','Backend','Node.js · Express · Laravel · Django<br>API REST / GraphQL'],
 ['▯','Mobile','Flutter · React Native<br>App Inventor'],
 ['⌘','Bases de données','MySQL · PostgreSQL<br>MongoDB'],
 ['↗','Outils créatifs & dev','Git · GitHub · GitLab<br>Figma · Canva'],
 ['◇','Cybersécurité & réseau','Forensique · Sécurité réseau<br>Vulnérabilités · Administration réseau']
];
document.querySelector('#skills-grid').innerHTML = skills.map(([icon,title,description],i)=>`<article class="skill"><div class="skill-top"><span class="skill-icon" aria-hidden="true">${icon}</span><span>0${i+1}</span></div><h3>${title}</h3><p>${description}</p></article>`).join('');
const projects = [
 {url:'https://football-simulation.vercel.app/',name:'Clash of Titans',category:'Simulation interactive · Web',tags:'VANILLA JS / CANVAS',style:'game',detail:'Une simulation web Sénégal–France réalisée en JavaScript Canvas. L’interface animée permet de faire varier la difficulté, la météo, la durée et la vitesse pour explorer différentes conditions de jeu.',screen:`<div class="game-screen"><small>THE ULTIMATE MATCH</small><b>CLASH OF TITANS</b><div class="versus"><span><i class="flag"></i>SÉNÉGAL</span><em>VS</em><span><i class="flag fr"></i>FRANCE</span></div><div class="pitch"></div><div class="mock-caption">DIFFICULTÉ · MÉTÉO · VITESSE</div></div>`},
 {url:'#',name:'Clients × Prestataires',category:'Plateforme de mise en relation',tags:'PHP / MYSQL / WEBSOCKET',style:'services',detail:'Une plateforme de mise en relation entre clients et prestataires, avec authentification, recherche, messagerie et notation. Une interface responsive en PHP, MySQL et JavaScript, avec WebSocket pour la communication.',screen:'<strong>● CONNEXION</strong><h4>Le bon talent.<br>Au bon endroit.</h4><div class="mini-search">Quel service recherchez-vous ? &nbsp; ↗</div><div class="mini-tiles"><i>⌘</i><i>✳</i><i>↗</i></div>'},
 {url:'#',name:'EcoShop',category:'Application e-commerce',tags:'REACT.JS / JSON',style:'shop',detail:'Une application web de vente de produits écologiques avec recherche, panier, gestion d’état via useContext, paiement simulé et catalogue JSON dynamique.',screen:'<strong>ecoshop®</strong><h4>Moins, mais mieux.</h4><div class="mini-search">Une autre façon de consommer. &nbsp; ↗</div><div class="mini-tiles"><i>♧</i><i>◒</i><i>♧</i></div>'},
 {url:'#',name:'Ciné-Critique',category:'Cinéma & communauté',tags:'PLATEFORME WEB',style:'cinema',detail:'Une plateforme autour du cinéma et des avis, pensée pour réunir découverte de films et regards des spectateurs.',screen:'<strong>CINÉ / CRITIQUE</strong><h4>Le cinéma se partage.</h4><div class="mini-tiles"><i>◐</i><i>✦</i><i>◑</i></div>'},
 {url:'#',name:'Sondages · Volkeno',category:'Application de gestion',tags:'EXPÉRIENCE VOLKENO',style:'survey',detail:'Une application de gestion de sondages réalisée chez Volkeno. Un projet inscrit dans une expérience professionnelle de développement.',screen:'<strong>volkeno / insights</strong><h4>Chaque réponse compte.</h4><div class="mini-search">Vue d’ensemble des sondages</div><div class="mini-tiles"><i>▂▄▆</i><i>◔</i><i>▆▃▅</i></div>'}
];
document.querySelector('#project-grid').innerHTML = projects.map((p,i)=>`<a class="project-card" href="${p.url}" ${p.url !== '#' ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="Voir le projet ${p.name}"><div class="project-visual ${p.style}"><span class="project-index">0${i+1} / ${i===0?'FEATURED PROJECT':'SELECTED WORK'}</span><div class="mockup" aria-hidden="true"><div class="mock-bar"><i></i><i></i><i></i><span>${p.name.toLowerCase()}</span></div>${i===0?p.screen:`<div class="mini-screen">${p.screen}</div>`}</div><span class="project-arrow">↗</span></div><div class="project-info"><div><h3>${p.name}</h3><p>${p.category}</p></div><span class="tags">${p.tags}</span></div></a>`).join('');
const cvUrl = '/documents/CV-Youssou-Sall.pdf';
const cvLink = document.querySelector('#cv-download');
if (cvUrl) {
 cvLink.href = cvUrl;
 cvLink.download = 'CV-Youssou-Sall.pdf';
 cvLink.removeAttribute('aria-disabled');
 document.querySelector('#cv-status').textContent = 'Format PDF';
}
const film=document.querySelector('#film-dialog');
document.querySelector('#open-film').addEventListener('click',()=>{film.showModal();film.querySelector('video').play().catch(()=>{});});
film.addEventListener('close',()=>film.querySelector('video').pause());
const soundButton=document.querySelector('#sound');
let audioContext,ambientGain,ambientFilter,soundEnabled=true;
let lastNavigationSound=0;
function renderSoundState(){
 const playing=soundEnabled&&audioContext?.state==='running'&&!document.hidden;
 soundButton.setAttribute('aria-pressed',String(soundEnabled));
 soundButton.innerHTML=!soundEnabled?'Son : désactivé <span aria-hidden="true">◯</span>':playing?'Son : activé <span aria-hidden="true">◉</span>':'Son : prêt au clic <span aria-hidden="true">◉</span>';
 document.body.classList.toggle('sound-on',playing);
}
function createSoundscape(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext)return false;
 if(audioContext)return true;
 audioContext=new AudioContext();
 ambientGain=audioContext.createGain();ambientGain.gain.value=0;ambientGain.connect(audioContext.destination);
 ambientFilter=audioContext.createBiquadFilter();ambientFilter.type='lowpass';ambientFilter.frequency.value=1800;ambientFilter.Q.value=.7;ambientFilter.connect(ambientGain);
 const length=audioContext.sampleRate*8,buffer=audioContext.createBuffer(1,length,audioContext.sampleRate),samples=buffer.getChannelData(0);
 const notes=[261.63,329.63,392,523.25,440,392,329.63,293.66];
 for(let i=0;i<length;i++){
  const t=i/audioContext.sampleRate,beat=t%1,frequency=notes[Math.floor(t)];
  const envelope=Math.min(1,beat/.035)*Math.exp(-beat*3.8)*Math.min(1,(1-beat)/.06);
  const fade=Math.min(1,t/.08,(8-t)/.08);
  const pad=.045*(Math.sin(2*Math.PI*196*t)+Math.sin(2*Math.PI*261.625*t)+Math.sin(2*Math.PI*329.625*t));
  samples[i]=fade*(pad+.17*envelope*(Math.sin(2*Math.PI*frequency*t)+.25*Math.sin(4*Math.PI*frequency*t)));
 }
 const loop=audioContext.createBufferSource();loop.buffer=buffer;loop.loop=true;loop.connect(ambientFilter);loop.start();
 audioContext.addEventListener('statechange',()=>{setAmbientLevel(soundEnabled&&!document.hidden?.65:0);renderSoundState();});
 return true;
}
function setAmbientLevel(level){
 if(!ambientGain||!audioContext)return;
 const now=audioContext.currentTime;ambientGain.gain.cancelScheduledValues(now);ambientGain.gain.setValueAtTime(ambientGain.gain.value,now);ambientGain.gain.linearRampToValueAtTime(level,now+.35);
}
function playTone(frequency=520,duration=.08,volume=.055){
 if(!soundEnabled||document.hidden||!audioContext||audioContext.state!=='running')return;
 const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
 oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,now);oscillator.frequency.exponentialRampToValueAtTime(frequency*1.18,now+duration);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 oscillator.connect(gain).connect(audioContext.destination);oscillator.start(now);oscillator.stop(now+duration+.02);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
}
function startSound(){
 if(!soundEnabled||document.hidden)return;
 try{
  if(!createSoundscape()){soundButton.textContent='Son : indisponible';soundButton.disabled=true;return;}
  setAmbientLevel(.65);
  if(audioContext.state!=='running')audioContext.resume().then(renderSoundState).catch(renderSoundState);
  renderSoundState();
 }catch{soundButton.textContent='Son : réessayer';}
}
soundButton.addEventListener('click',()=>{
 if(soundEnabled&&audioContext?.state!=='running'){startSound();return;}
 soundEnabled=!soundEnabled;
 if(soundEnabled)startSound();else setAmbientLevel(0);
 renderSoundState();
});
document.addEventListener('pointerdown',event=>{if(!event.target.closest('#sound'))startSound();},{passive:true});
document.addEventListener('keydown',event=>{if(!event.target.closest('#sound'))startSound();if(event.key==='Tab')playTone(660,.09,.06);});
document.addEventListener('click',event=>{
 if(event.target.closest('#sound'))return;
 startSound();
 if(audioContext?.state==='running')playTone(event.target.closest('.project-card')?440:660,.16,.1);
 else if(soundEnabled&&audioContext)audioContext.resume().then(()=>playTone(660,.16,.1)).catch(()=>{});
});
document.addEventListener('pointerover',event=>{
 const link=event.target.closest('a,button');
 if(link&&!link.contains(event.relatedTarget)&&performance.now()-lastNavigationSound>180){lastNavigationSound=performance.now();playTone(880,.065,.04);}
});
document.addEventListener('scroll',()=>{
 if(performance.now()-lastNavigationSound>450){lastNavigationSound=performance.now();playTone(330,.12,.035);}
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setAmbientLevel(0);else startSound();renderSoundState();});
startSound();
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('nav');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Ouvrir le menu');}));
document.querySelector('#year').textContent=new Date().getFullYear();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.08});
document.querySelectorAll('.skill,.project-card,.about-grid,.timeline article,.section-heading,.credential-card,.cv-panel').forEach(el=>{el.classList.add('reveal');if(el.matches('.skill,.credential-card'))el.style.transitionDelay=`${[...el.parentElement.children].indexOf(el)%3*90}ms`;observer.observe(el);});
setTimeout(()=>document.querySelectorAll('.reveal:not(.visible)').forEach(el=>el.classList.add('visible')),900);
const canvas=document.querySelector('#sequence'),ctx=canvas.getContext('2d',{alpha:false});
const mobile=matchMedia('(max-width:650px)').matches || navigator.connection?.saveData;
const total=mobile?60:120,folder=mobile?'sequence-mobile':'sequence';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, target=0, drawn=-1, scheduled=false, active=0, queue=[], lastImage=null;
const cache=new Map(), pending=new Set();
const track=document.querySelector('.hero-track');
function draw(img){
 const w=canvas.width,h=canvas.height,s=Math.max(w/img.width,h/img.height);
 ctx.drawImage(img,(w-img.width*s)/2,(h-img.height*s)/2,img.width*s,img.height*s);lastImage=img;
}
function pump(){
 while(active<3&&queue.length){
  const n=queue.shift();if(cache.has(n)||pending.has(n))continue;
  pending.add(n);active++;
  const img=new Image();img.decoding='async';
  img.onload=()=>{cache.set(n,img);pending.delete(n);active--;if(n===target||drawn<0){draw(img);drawn=n;}if(cache.size>18){const farthest=[...cache.keys()].sort((a,b)=>Math.abs(b-target)-Math.abs(a-target))[0];cache.delete(farthest);}pump();};
  img.onerror=()=>{pending.delete(n);active--;pump();};
  img.src=`/${folder}/frame_${String(n+1).padStart(4,'0')}.webp`;
 }
}
function requestFrame(n){
 target=n;if(cache.has(n)){draw(cache.get(n));drawn=n;}
 else if(cache.size){const near=[...cache.keys()].sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];draw(cache.get(near));drawn=near;}
 queue=[n];if(!paused)for(let i=1;i<=6;i++){if(n+i<total)queue.push(n+i);if(n-i>=0)queue.push(n-i);}pump();
}
function update(){scheduled=false;const rect=track.getBoundingClientRect();const p=Math.max(0,Math.min(1,-rect.top/(track.offsetHeight-innerHeight)));document.querySelector('#progress').style.width=`${p*100}%`;document.querySelector('#percent').textContent=String(Math.round(p*100)).padStart(2,'0')+'%';document.querySelector('#chapter').textContent=p<.24?'01 / LE CODE':p<.47?'02 / LES INTERFACES':p<.7?'03 / LA SÉCURITÉ':'04 / LES POSSIBLES';if(ambientFilter&&audioContext)ambientFilter.frequency.setTargetAtTime(1400+p*1000,audioContext.currentTime,.12);if(!paused)requestFrame(Math.round(p*(total-1)));}
function onScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
function resize(){const r=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);if(lastImage)draw(lastImage);onScroll();}
function setMotion(){document.body.classList.toggle('motion-off',paused);const b=document.querySelector('#motion');b.setAttribute('aria-pressed',String(paused));b.innerHTML=paused?'Animations : en pause <span>▷</span>':'Animations : actives <span>Ⅱ</span>';if(paused){queue=[];}else onScroll();}
document.querySelector('#motion').addEventListener('click',()=>{paused=!paused;setMotion();});
reduced.addEventListener('change',e=>{paused=e.matches;setMotion();});
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',resize,{passive:true});
resize();requestFrame(0);setMotion();

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.project-visual,.credential-card,.portrait-card').forEach(card => {
 let frame;
 card.addEventListener('pointermove', event => {
  if (paused || !finePointer.matches) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
   if (paused) return;
   const rect = card.getBoundingClientRect();
   const x = (event.clientX - rect.left) / rect.width;
   const y = (event.clientY - rect.top) / rect.height;
   const depth=card.matches('.portrait-card')?18:5;
   card.style.setProperty('--tilt-x', `${(0.5-y)*depth}deg`);
   card.style.setProperty('--tilt-y', `${(x-0.5)*depth}deg`);
   card.style.setProperty('--light-x', `${x*100}%`);
   card.style.setProperty('--light-y', `${y*100}%`);
  });
 });
 card.addEventListener('pointerleave', () => {
  cancelAnimationFrame(frame);
  card.style.setProperty('--tilt-x', '0deg');
  card.style.setProperty('--tilt-y', '0deg');
 });
});
