const byId = id => document.getElementById(id);
const root = document.documentElement;
function theme(dark) {
  root.classList.toggle('dark', dark);
  byId('theme').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
try { theme(localStorage.getItem('portfolioTheme') === 'dark'); } catch {}
byId('theme').onclick = () => {
  theme(!root.classList.contains('dark'));
  try { localStorage.setItem('portfolioTheme', root.classList.contains('dark') ? 'dark' : 'light'); } catch {}
};

// Source: reports/test_predictions.csv, 2018 holdout, rounded to cents.
const actual = [43971.37,20301.13,58872.35,36521.54,44261.11,52981.73,45264.42,63120.89,87866.65,77776.92,118447.83,83829.32];
const forecast = [50557.90,34053.29,60882.28,49817.38,52357.40,49757.95,50475.36,49120.98,80244.24,56093.17,84118.20,86139.17];
const months = 'January February March April May June July August September October November December'.split(' ');
const chart = byId('plot');
const x = i => 52 + i * 37;
const y = value => 191 - value / 700;
const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
let current = 10;
function draw(tag, attrs, text='') {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
  el.textContent=text;
  chart.appendChild(el);
  return el;
}
for (let value=0; value<=120000; value+=30000) {
  draw('line',{x1:52,x2:459,y1:y(value),y2:y(value),stroke:'#ffffff28'});
  draw('text',{x:44,y:y(value)+5,fill:'#c7dce5','font-size':15,'text-anchor':'end'},value/1000+'k');
}
for (const i of [0,2,4,6,8,10]) draw('text',{x:x(i),y:216,fill:'#c7dce5','font-size':15,'text-anchor':'middle'},months[i].slice(0,3));
const cursor = draw('line',{y1:10,y2:191,stroke:'#ffffff80','stroke-dasharray':'3 5'});
const dots = [actual,forecast].map((values,j)=>{
  const color = j ? '#ffc47e' : '#71e4c1';
  draw('polyline',{points:values.map((v,i)=>x(i)+','+y(v)).join(' '),stroke:color,'stroke-width':3.5,fill:'none','stroke-linejoin':'round','stroke-dasharray':j?'7 5':'none'});
  return draw('circle',{r:6,fill:color,stroke:'#10283a','stroke-width':2});
});
function select(i) {
  current=(i+12)%12;
  for(const key of ['x1','x2']) cursor.setAttribute(key,x(current));
  dots.forEach((el,j)=>{
    el.setAttribute('cx',x(current));
    el.setAttribute('cy',y((j?forecast:actual)[current]));
  });
  byId('month').textContent=months[current];
  byId('actual').textContent=money.format(actual[current]);
  byId('pred').textContent=money.format(forecast[current]);
  byId('err').textContent=money.format(forecast[current]-actual[current]);
}
byId('prev').onclick=()=>select(current-1);
byId('next').onclick=()=>select(current+1);
function inspect(event) {
  const box=chart.getBoundingClientRect();
  const index=Math.round(((event.clientX-box.left)*480/box.width-52)/37);
  if(index>=0 && index<12 && current!==index) select(index);
}
chart.addEventListener('pointermove',inspect);
chart.addEventListener('pointerdown',inspect);
select(current);
