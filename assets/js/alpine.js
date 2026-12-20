(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.2,.7,.18,1)';
  // A single observer lets photographs settle into place as they enter the page.
  if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!motion.matches) target.animate([
          {clipPath:'inset(9% 0 12%)', opacity:0.35},
          {clipPath:'inset(0%)',opacity:1}
        ],{duration:850,easing});
      }
    });
    document.querySelectorAll('.me-frame, .portrait, .band-photo, .pub .cover, .labtitle, .rc, .pubcards li').forEach(el=>observer.observe(el));
  }
  const hero = document.querySelector('.summit');
  if (!hero) return;
  const images = [...hero.querySelectorAll('.ridge')];
  const titles = ['In the Himalaya', 'Above the clouds', 'Layered ridges'];
  const plate = hero.querySelector('.plate');
  let index = 0, request = 0;
  async function show(step) {
    const id = ++request;
    const next = (index + step + images.length) % images.length;
    const img = images[next];
    if (!img.hasAttribute('src')) img.src = img.dataset.photo;
    try {await img.decode()} catch {
      if (id === request) plate.lastElementChild.textContent = 'Photo unavailable';
      return;
    }
    if (id !== request) return;
    index = next;
    images.forEach((item, i) => {
      item.classList.toggle('active', i === index);
      item.setAttribute('aria-hidden', String(i !== index));
    });
    const inset = hero.querySelector('.print img');
    inset.src = ['gallery/thumbs/himalaya-views-2025/01.jpg','gallery/thumbs/himalaya-views-2025/02.jpg','assets/img/ridge-terrace.jpg'][index];
    if (!motion.matches) {
      inset.animate([{opacity:.1},{opacity:1}],{duration:650,easing});
      plate.animate([{transform:'translateY(6px)',opacity:.2},{transform:'none',opacity:1}],{duration:470,easing});
    }
    plate.firstElementChild.textContent = '0' + (index + 1) + ' / 03';
    plate.lastElementChild.textContent = titles[index];
  }
  hero.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => show(i ? 1 : -1);
    button.onkeydown = e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        show(e.key === 'ArrowRight' ? 1 : -1);
      }
    };
  });
  let start;
  hero.addEventListener('touchstart', e => {start=e.touches[0]}, {passive:true});
  hero.addEventListener('touchend', e => {
    if (!start) return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if (Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(end.clientY-start.clientY)) show(dx<0?1:-1);
    start=null;
  });
  const svg = hero.querySelector('.currents');
  const group = document.createElementNS(svg.namespaceURI,'g');
  svg.append(group);
  for(let i=0;i<16;i++){
    const line = document.createElementNS(svg.namespaceURI,'path');
    const y=110+i*9;
    line.setAttribute('d','M-100 '+y+' C 35 '+(y-100+i*3)+' 160 '+(y+150)+' 410 '+(y+105)+' S 1200 '+(y-170)+' 1560 '+(y-70));
    group.append(line);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    group.style.animationPlayState=entry.isIntersecting?'running':'paused';
  }).observe(hero);
})();
