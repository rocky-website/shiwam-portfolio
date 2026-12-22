(() => {
  const $ = s => document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const station=$('#station');
  for(const el of document.querySelectorAll('.visit-tower[href="#station"]')){
    el.onclick=e=>{e.preventDefault();station.showModal()};
  }
  station.querySelector('button').onclick=()=>station.close();
  station.onclick=e=>{if(e.target===station)station.close()};
  const sensor=$('.sensor');
  const notes=[
    [sensor.querySelector('h3').textContent,sensor.querySelector('p').textContent],
    ['Wind and water vapour','The IRGASON measures the three components of wind, sonic temperature, water vapour and carbon dioxide concentrations.'],
    ['Wind, temperature and humidity','We measure wind speed, wind direction, air temperature and relative humidity at 16 m and compare these observations with those at 8 m.'],
    ['Wind measurements at 8 m','The WindSonic at 8 m provides the lowest level of wind observations for the vertical profile.']
  ];
  const levels=station.querySelectorAll('[aria-pressed]');
  levels.forEach((b,i)=>b.onclick=()=>{
    levels.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    sensor.querySelector('h3').textContent=notes[i][0];
    sensor.querySelector('p').textContent=notes[i][1];
    if(!reduce.matches)sensor.animate([{opacity:.2,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:320});
  });
  const photo=$('.valley-photo a'), large=$('#full-valley');
  photo.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!large.showModal)return;
    e.preventDefault();
    large.querySelector('img').src=photo.href;
    large.showModal();
  };
  large.onclick=()=>large.close();

  // Neutral logarithmic profile with a fixed upper boundary.
  const slider=$('#roughness'),profile=$('.profile'),result=$('#wind-result');
  const lines=Array.from({length:9},()=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    $('.flow-arrows').append(path);return path;
  });
  const wind=(z,r)=>8*Math.log(z/r)/Math.log(50/r);
  function curve(r){
    // Sample height as a function of speed to resolve the bend near the surface.
    return Array.from({length:101},(_,i)=>{
      const z=r*Math.pow(50/r,i/100);
      return (i?'L':'M')+(56+4*i)+' '+(244-z*4.4).toFixed(2);
    }).join('');
  }
  $('.reference').setAttribute('d',curve(.01));
  function update(){
    const r=Math.pow(10,slider.value/50-2);
    const u=wind(10,r),x=56+50*u;
    $('#rough-value').textContent=Number(r.toPrecision(3))+' m';
    slider.setAttribute('aria-valuetext',$('#rough-value').textContent);
    result.textContent=u.toFixed(2)+' m/s';
    profile.setAttribute('d',curve(r));
    $('.reading').setAttribute('cx',x);
    $('.guide').setAttribute('x2',x);
    lines.forEach((path,i)=>{
      const h=5*(i+1),v=wind(h,r);
      path.setAttribute('d','M60 '+(244-4.4*h)+'h'+(50*v-12));
      path.style.animationDuration=(12/v)+'s';
    });
  }
  slider.addEventListener('input',update);update();
})();

(() => {
  const root=document.querySelector('.landscape');
  const tabs=root.querySelector('.chapter-tabs');
  const buttons=[...tabs.children], panels=[...root.querySelectorAll('.chapter')];
  const anchor=root.querySelector('.valley-photo a');
  const original=anchor.querySelector('img');
  const dialog=root.querySelector('dialog');
  const slides=[
    [anchor.getAttribute('href'),original.alt],
    ['gallery/photos/field-visit-2026-06/01.jpg','Checking the data logger at the tower in June 2026'],
    ['gallery/photos/tropmet-2026/01.jpg','My lightning talk at TROPMET 2026, Noida']
  ];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, ticket=0;
  async function select(i){
    const request=++ticket;
    if(i===active) return;
    const [url,label]=slides[i];
    const next=i?new Image():original;
    if(i){next.src=url;next.alt=label}
    try {await next.decode()} catch {return}
    if(ticket!==request)return;
    active=i;
    root.classList.toggle('has-photo',i!==0);
    anchor.querySelector('img').replaceWith(next);
    anchor.href=url;
    anchor.setAttribute('aria-label',i?'Enlarge photograph':'Enlarge the Himalayan panorama');
    dialog.setAttribute('aria-label',label);
    dialog.querySelector('img').alt=label;
    panels.forEach((el,n)=>{
      el.hidden=n!==i;
      buttons[n].setAttribute('aria-pressed',String(i===n));
    });
    if(!motion.matches){
      panels[i].animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:440,easing:'ease-out'});
      next.animate([{opacity:.3,scale:1.025},{opacity:1,scale:1}],{duration:600,easing:'ease-out'});
    }
  }
  tabs.hidden=false;
  buttons.forEach((btn,i)=>btn.onclick=()=>select(i));
  tabs.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const n=(buttons.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
    buttons[n].focus();select(n);
  };
  let touch;
  anchor.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
  anchor.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy)) select((active+(dx<0?1:2))%3);
  },{passive:true});
})();
