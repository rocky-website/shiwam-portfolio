(() => {
  const hero = document.querySelector('.summit');
  if (!hero) return;
  const images = [...hero.querySelectorAll('.ridge')];
  const titles = ['Himalayan dawn', 'Above the clouds', 'Layered ridges'];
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
    images.forEach((item, i) => item.classList.toggle('active', i === index));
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
  for(let i=0;i<23;i++){
    const line = document.createElementNS(svg.namespaceURI,'path');
    const y = 500 + i * 7;
    line.setAttribute('d', 'M200 '+y+' C 700 '+(y+100)+' 770 '+(y-110)+' 1000 '+(y-45)+' S 1320 '+(y-15)+' 1520 '+(y-165-i*3));
    line.style.animationDuration = (15 + (i*11)%12)+'s';
    line.style.animationDelay = -i*3.7+'s';
    line.style.opacity = 0.15 + i%4 * .06;
    svg.append(line);
  }
  new IntersectionObserver(([entry]) => {
    svg.style.visibility = entry.isIntersecting ? 'visible' : 'hidden';
    for (const line of svg.children) line.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
  }).observe(hero);
})();
