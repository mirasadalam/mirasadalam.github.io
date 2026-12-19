const menu = byId('menu');
function toggleMenu(on) {
  byId('nav').classList.toggle('open',on);
  menu.setAttribute('aria-expanded',String(on));
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')==='false');
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});

// A synthetic surface, sampled as a grid and projected into the hero illustration.
const land=byId('land'), ctx=land.getContext('2d'), motion=byId('motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let animate=!reduced.matches, frame, visible=true, phase=0, last=0;
function landscape(){
  const dark=root.classList.contains('dark');
  const blue=dark?'#91acff':'#2248ed';
  const ink=dark?'#94a4cb':'#7f8eae';
  ctx.clearRect(0,0,1200,920);
  ctx.fillStyle=ink;
  ctx.globalAlpha=.28;
  for(let x=80;x<1160;x+=40)for(let y=80;y<840;y+=40)ctx.fillRect(x,y,2.4,2.4);
  ctx.globalAlpha=.7;
  for(const x of [80,1120])for(const y of [80,800]){
    ctx.fillRect(x-10,y,22,2);ctx.fillRect(x,y-10,2,22);
  }
  const bump=(x,z)=>Math.exp(-x*x-z*z);
  function point(u,v){
    const f=phase;
    const h=450*bump((u-.59-.04*Math.sin(f))*5,(v-.4)*3.6)
      +220*bump((u-.23)*5,(v-.64-.05*Math.cos(f))*5)
      +165*bump((u-.93)*6,(v-.64)*4)
      -115*bump((u-.57)*6,(v-.81)*6)
      +36*Math.sin(9*u+5*v+f);
    return [273+864*u-223*v,403+135*u+250*v-h];
  }
  ctx.fillStyle=blue;
  for(let j=0;j<=80;j++){
    const v=j/80;
    ctx.globalAlpha=.34+.64*v;
    ctx.beginPath();
    for(let i=0;i<=110;i++){
      const [x,y]=point(i/110,v),r=1.45+1.36*v;
      ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);
    }
    ctx.fill();
  }
  ctx.globalAlpha=1;
  for(const [u,v] of [[.22,.66],[.59,.38],[.86,.59]]){
    const [x,y]=point(u,v);
    ctx.fillStyle=dark?'#ff9675':'#ff6235';
    ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.stroke();
  }
}
function tick(t){
  if(t-last>65){phase+=.017;landscape();last=t}
  frame=requestAnimationFrame(tick);
}
function update(){
  cancelAnimationFrame(frame);landscape();
  motion.textContent=animate?'Ⅱ':'▶';
  motion.setAttribute('aria-label',animate?'Pause animation':'Play animation');
  if(animate&&visible)frame=requestAnimationFrame(tick);
}
motion.onclick=()=>{animate=!animate;update()};
reduced.onchange=()=>{animate=!reduced.matches;update()};
byId('theme').addEventListener('click',landscape);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(land);
update();

// Project illustrations. The first uses the same monthly series as the explorer.
document.querySelectorAll('.art canvas').forEach((canvas,index)=>{
  const c=canvas.getContext('2d');
  const line=(a,b,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const rect=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  if(!index){
    for(let y=110;y<400;y+=58)line([0,y],[800,y],'#b6cbfa',2);
    actual.forEach((a,i)=>rect(39+62*i,390-a/410,36,a/410+30,7,'#91adff'));
    const pos=i=>[57+62*i,390-forecast[i]/340];
    forecast.forEach((v,i)=>{if(i)line(pos(i-1),pos(i),'#2146d9',8)});
    forecast.forEach((v,i)=>{dot(...pos(i),12,'#2146d9');dot(...pos(i),6,'white')});
  }else if(index===1){
    for(let i=-1;i<=1;i++){
      c.save();c.translate(380+i*126,265+Math.abs(i)*29);c.rotate(i*.23);
      rect(-116,-148,232,320,18,i<0?'#45bcaa':i?'#84d8c8':'white');
      for(let j=0;j<6;j++)rect(-84,-89+j*38,j%3===2?105:168,13,5,'#117e7766');
      c.restore();
    }
    dot(436,224,92,'#064e50');dot(436,224,76,'#cefff1');
    line([502,290],[591,379],'#064e50',32);dot(591,379,16,'#064e50');
    rect(378,202,116,17,6,'#13aa8b');rect(378,235,86,17,6,'#13aa8b');
  }else{
    for(let j=-1;j<=1;j++){
      const y=234+j*104;
      c.strokeStyle='#bc5128';c.lineWidth=6;c.beginPath();c.moveTo(295,234);c.bezierCurveTo(440,234,390,y,519,y);c.stroke();
      rect(502,y-38,182,76,18,j===0?'#eb642d':'#fff8ef');
      dot(542,y,12,j===0?'#fff':'#ee743d');rect(570,y-6,80,12,6,j===0?'white':'#e99972');
    }
    rect(104,164,208,140,26,'#642d28');
    for(let i=0;i<3;i++)dot(166+i*42,234,11,'#ffdbc4');
    c.beginPath();c.moveTo(145,290);c.lineTo(145,336);c.lineTo(205,290);c.fillStyle='#642d28';c.fill();
  }
});

// Browser implementations of SourceLens and TriageKit using their sample datasets.
const tokens=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[];
const stop=new Set(tokens('a an and are can do for how i in is it my of on the to what when where with'));
const terms=t=>tokens(t).filter(w=>!stop.has(w));
const rows=passages.map(([name,text])=>({name,text,words:terms(text)}));
const avg=rows.reduce((a,r)=>a+r.words.length,0)/rows.length;
function search(query){
  const keys=[...new Set(terms(query))].sort();
  return rows.map(({name,text,words})=>{
    const score=keys.reduce((sum,k)=>{
      const count=words.filter(w=>w===k).length;
      const df=rows.filter(r=>r.words.includes(k)).length;
      return sum+Math.log((rows.length+1)/(df+.5))*count*2.5/(count+1.5*(.25+.75*words.length/avg));
    },0);
    return {name,text,score};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}
const labels=[...new Set(tickets.map(t=>t[0]))];
const vocab=new Set(tickets.flatMap(t=>tokens(t[1])));
function route(query){
  const known=tokens(query).filter(w=>vocab.has(w));
  if(!known.length)return ['Manual review','No known terms'];
  const scores=labels.map(label=>{
    const group=tickets.filter(t=>t[0]===label);
    const words=group.flatMap(t=>tokens(t[1]));
    return known.reduce((s,k)=>s+Math.log((1+words.filter(w=>w===k).length)/(words.length+vocab.size)),Math.log(group.length));
  });
  const best=Math.max(...scores),label=labels[scores.indexOf(best)];
  const share=1/scores.reduce((s,x)=>s+Math.exp(x-best),0);
  return [share>=.7?label:'Manual review','Top class '+label+' · model score '+(100*share).toFixed(1)+'% · terms: '+[...new Set(known)].sort().join(', ')];
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>byId('demo'+b.dataset.open).showModal());
document.querySelectorAll('dialog').forEach((d,i)=>{
  d.querySelector('.close').onclick=()=>d.close();
  if(!i)return;
  const form=d.querySelector('form'),out=d.querySelector('.answer');
  function run(){
    const q=form.querySelector('input').value;
    const hits=i===1?search(q).map(r=>[r.name+' · score '+r.score.toFixed(2),r.text]):[route(q)];
    out.replaceChildren();
    if(!hits.length)out.textContent='No matching passages. Try “password reset”.';
    for(const [title,body] of hits){
      const card=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
      b.textContent=title;p.textContent=body;card.append(b,p);out.append(card);
    }
  }
  form.onsubmit=e=>{e.preventDefault();run()};run();
});
