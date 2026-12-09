const clamp = value => Math.min(1, Math.max(0, value));
const smoothstep = value => value * value * (3 - 2 * value);

export function mountStory() {
 const story = document.querySelector('.story');
 const stage = story.querySelector('.story-stage');
 const chapters = [...story.querySelectorAll('.story-chapter')];
 const links = [...story.querySelectorAll('.story-nav a')];
 const shots = [...story.querySelectorAll('.story-shot')].map(element => ({
  element, video: element.querySelector('video'), target: 0,
 }));
 let frame = 0;
 let visible = false;

 function seek(shot) {
  const { video, target } = shot;
  if (video.readyState < 2 || video.seeking || !Number.isFinite(video.duration)) return;
  const time = Math.min(video.duration - 0.04, target * video.duration);
  if (Math.abs(time - video.currentTime) > 0.026) video.currentTime = time;
  else video.classList.add('is-scrubbing');
 }

 function render() {
  frame = 0;
  const live = !document.body.classList.contains('motion-off') && !navigator.connection?.saveData;
  story.classList.toggle('story-live', live);
  if (!visible || document.hidden) return;

  const viewport = window.innerHeight;
  const positions = chapters.map(chapter => (viewport * 0.55 - chapter.getBoundingClientRect().top) / chapter.offsetHeight);
  const active = Math.max(0, positions.findLastIndex(value => value >= 0));
  const overall = clamp((active + clamp(positions[active])) / chapters.length);
  story.style.setProperty('--story-progress', overall);
  links.forEach((link, index) => {
   if (active === index) link.setAttribute('aria-current', 'location');
   else link.removeAttribute('aria-current');
  });
  if (!live) return;
  shots.forEach((shot, index) => {
   const fade = index === 0 ? 1 : smoothstep(clamp((positions[index] + 0.18) / 0.36));
   shot.element.style.opacity = fade;
   shot.target = clamp((positions[index] + 0.18) / 1.26);
   if (positions[index] > -0.7 && positions[index] < 1.3 && !shot.video.hasAttribute('src')) {
    shot.video.preload = 'auto';
    shot.video.src = shot.video.dataset.src;
   }
   if (fade > 0 && positions[index] < 1.25) seek(shot);
  });
 }
 function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
 }
 shots.forEach(({ video }) => {
  video.addEventListener('loadeddata', schedule);
  video.addEventListener('seeked', () => {
   video.classList.add('is-scrubbing');
   schedule();
  });
  video.addEventListener('error', () => video.classList.remove('is-scrubbing'));
 });
 new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  story.classList.toggle('story-in-view', visible);
  schedule();
 }).observe(story);
 new ResizeObserver(schedule).observe(story);
 addEventListener('scroll', schedule, { passive: true });
 document.addEventListener('visibilitychange', schedule);
 document.addEventListener('story-motion', schedule);
 // Track viewport changes even when the chapters use small viewport units.
 new ResizeObserver(schedule).observe(stage);
 schedule();
}
