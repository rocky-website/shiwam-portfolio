(() => {
  const $ = s => document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const station=$('#station');
  for(const el of document.querySelectorAll('.station-marker,.visit-tower')){
    el.onclick=e=>{e.preventDefault();station.showModal()};
  }
  station.querySelector('button').onclick=()=>station.close();
  station.onclick=e=>{if(e.target===station)station.close()};
  const sensor=$('.sensor');
  const notes=[
    [sensor.querySelector('h3').textContent,sensor.querySelector('p').textContent],
    ['Wind and water vapour','The integrated sonic anemometer and gas analyser measure wind, water vapour and carbon dioxide together. This lets us estimate how much moisture the air carries away from the surface.'],
    ['Wind, temperature and humidity','Comparing the readings here and at 8 m tells us how wind and temperature change with height. Those differences help us test the relationships used in weather models.'],
    ['Lower wind measurements','This is the lowest of the three wind levels. The nearby trees and the slope have a strong influence here. We compare the wind at this level with the measurements higher up.']
  ];
  const levels=station.querySelectorAll('[aria-pressed]');
  levels.forEach((b,i)=>b.onclick=()=>{
    levels.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    sensor.querySelector('h3').textContent=notes[i][0];
    sensor.querySelector('p').textContent=notes[i][1];
    if(!reduce.matches)sensor.animate([{opacity:.2,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:320});
  });
  // Decorative flow follows the painted ridges. No measured data are used.
  const canvas=$('.panorama canvas'),ctx=canvas.getContext('2d'),toggle=$('.air-switch');
  let enabled=!reduce.matches,onscreen=true,raf=0,last=0,elapsed=0,aim=0,bend=0;
  const seeds=Array.from({length:128},(_,i)=>[Math.random(),Math.random(),.022+Math.random()*.045,.009+Math.random()*.028]);
  function resize(){
    const r=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio,1.6);
    canvas.width=Math.round(r.width*scale);canvas.height=Math.round(r.height*scale);
    ctx.setTransform(canvas.width/1000,0,0,canvas.height/480,0,0);
  }
  new ResizeObserver(resize).observe(canvas);
  function y(x,h){
    return 405-0.24*x+h*156+Math.sin(x*.016+h*4)*17+Math.sin(x*.035+h*3)*7+bend*Math.sin(x*.01);
  }
  function draw(now){
    if(!enabled||!onscreen||document.hidden){raf=0;return}
    if(now-last<22){raf=requestAnimationFrame(draw);return}
    elapsed+=Math.min(50,now-last)/1000;last=now;
    bend+=(aim-bend)*.045;
    ctx.clearRect(0,0,1000,480);ctx.lineCap='round';ctx.lineWidth=1.1;
    for(const [phase,h,speed,len] of seeds){
      const t=(phase+elapsed*speed)%1;
      const x=245+t*815;
      ctx.globalAlpha=Math.sin(t*Math.PI)*.75;
      ctx.strokeStyle='white';
      ctx.beginPath();ctx.moveTo(x,y(x,h));
      for(let i=1;i<=4;i++){const xx=x-len*i*240;ctx.lineTo(xx,y(xx,h))}
      ctx.stroke();
    }
    raf=requestAnimationFrame(draw);
  }
  function run(){
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.querySelector('span').textContent=enabled?'Pause wind':'Show wind';
    if(enabled&&onscreen&&!document.hidden&&!raf)raf=requestAnimationFrame(draw);
    if(!enabled)ctx.clearRect(0,0,1000,480);
  }
  toggle.onclick=()=>{enabled=!enabled;run()};
  $('.landscape').onpointermove=e=>{aim=(e.clientY/innerHeight-.5)*35};
  reduce.onchange=()=>{enabled=!reduce.matches;run()};
  document.addEventListener('visibilitychange',run);
  new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;run()}).observe(canvas);
  run();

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
