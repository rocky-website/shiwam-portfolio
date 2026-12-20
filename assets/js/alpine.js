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
  const titles = ['IIT Roorkee', 'Above the clouds', 'Layered ridges', 'Fieldwork, June 2026', 'EGU, Vienna'];
  const plate = hero.querySelector('.plate');
  const viewer = hero.querySelector('dialog');
  const inset = hero.querySelector('.print img');
  const play = hero.querySelector('.play-slides');
  const frame = hero.querySelector('.window');
  let index = 0, request = 0, desired = 0, timer;
  function paint() {
    const img = images[index];
    viewer.querySelector('img').src = img.src;
    viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('span').textContent = titles[index];
  }
  function autoplay(on) {
    clearInterval(timer); timer = null;
    play.textContent = on ? 'Ⅱ' : '▷';
    play.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
    if (on) timer=setInterval(()=>show(1),5500);
  }
  play.onclick = () => autoplay(!timer);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autoplay(false)});
  async function show(step) {
    const id=++request;
    const next=desired=(desired+step+images.length)%images.length;
    const img=images[next];
    if (!img.hasAttribute('src')) img.src=img.dataset.photo;
    try { await img.decode() } catch {
      if (id===request) {autoplay(false);plate.lastElementChild.textContent='Photo unavailable'}
      return;
    }
    if (id!==request) return;
    index=next;
    images.forEach((item,i)=>{
      item.classList.toggle('active',i===index);
      item.setAttribute('aria-hidden',String(i!==index));
    });
    const following=images[(index+1)%images.length];
    inset.src=(following.dataset.photo || following.src).replace('gallery/photos/','gallery/thumbs/');
    plate.firstElementChild.textContent='0'+(index+1)+' / 05';
    plate.lastElementChild.textContent=titles[index];
    if (viewer.open) paint();
    if (!motion.matches) {
      inset.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:680,easing});
      plate.animate([{transform:'translateY(7px)',opacity:.2},{transform:'none',opacity:1}],{duration:470,easing});
      if (viewer.open) viewer.querySelector('img').animate([{opacity:.3,translate:step*18+'px'},{opacity:1,translate:'0px'}],{duration:450,easing});
    }
  }
  function move(step){autoplay(false);show(step)}
  hero.querySelectorAll('[aria-label^="Previous"]').forEach(b=>b.onclick=()=>move(-1));
  hero.querySelectorAll('[aria-label^="Next"]').forEach(b=>b.onclick=()=>move(1));
  hero.addEventListener('keydown',e=>{
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault(); move(e.key==='ArrowRight'?1:-1);
    }
  });
  frame.onclick=()=>{autoplay(false);paint();viewer.showModal()};
  viewer.querySelector('.dismiss').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  for (const target of [frame,viewer]) {
    let start;
    target.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
    target.addEventListener('touchend',e=>{
      if (!start) return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(end.clientY-start.clientY)) move(dx<0?1:-1);
      start=null;
    });
  }
  // A slight shift of the inset, independent of page scrolling.
  const print=hero.querySelector('.print');
  frame.addEventListener('pointermove',e=>{
    if (motion.matches || e.pointerType!=='mouse') return;
    const bounds=frame.getBoundingClientRect();
    print.style.translate=((e.clientX-bounds.left)/bounds.width-.5)*18+'px '+((e.clientY-bounds.top)/bounds.height-.5)*14+'px';
  });
  frame.onpointerleave=()=>{print.style.translate='0px 0px'};
  const svg = hero.querySelector('.currents');
  const group = document.createElementNS(svg.namespaceURI,'g');
  svg.append(group);
  for(let i=0;i<16;i++){
    const line = document.createElementNS(svg.namespaceURI,'path');
    const y=110+i*9;
    line.setAttribute('d','M-100 '+y+' C 35 '+(y-100+i*3)+' 160 '+(y+150)+' 410 '+(y+105)+' S 1200 '+(y-170)+' 1560 '+(y-70));
    group.append(line);
    if(i%3===0) {
      const wind=line.cloneNode();
      wind.setAttribute('class','wind-streak');
      wind.style.animationDelay=-i*.7+'s';
      group.append(wind);
    }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) autoplay(false);
    group.style.animationPlayState=entry.isIntersecting?'running':'paused';
    group.querySelectorAll('.wind-streak').forEach(line=>line.style.animationPlayState=group.style.animationPlayState);
  }).observe(hero);
})();
