{
const $=i=>document.getElementById(i),F=['q','t','d'],LIM=580,MAX=760,DMAX=160;
const cx=document.createElement('canvas').getContext('2d');
const w=s=>{cx.font='20px Arial, Arimo, "Liberation Sans", sans-serif';return Math.round(cx.measureText(s).width)};
const start=Object.fromEntries(F.map(i=>[i,$(i).defaultValue]));
const cut=(s,fits)=>{if(fits(s))return s;const a=s.split(' ');while(a.length>1&&!fits(a.join(' ')+' ...'))a.pop();return a.join(' ')+' ...'};
const save=()=>{try{localStorage.setItem('ctrblaze-snippet',JSON.stringify(F.map(i=>$(i).value)))}catch(e){}};
function draw(){
  const [q,t,d]=F.map(i=>$(i).value.trim()),p=w(t),over=p>LIM;
  $('pt').textContent=t?cut(t,s=>w(s)<=LIM):'Add a title';
  $('pd').textContent=d?cut(d,s=>s.length<=DMAX):'Add a description';
  $('px').textContent=!t?'Your title goes here':over?`Title is ${p-LIM} px too wide and gets cut`:`Title fits at ${p} px`;
  const pc=Math.min(100,p/MAX*100)+'%';$('bar').style.width=pc;$('tip').style.left=pc;
  const words=q.toLowerCase().split(/\s+/).filter(Boolean),miss=words.filter(x=>!t.toLowerCase().includes(x));
  const rows=[
    [words.length&&!miss.length,!words.length?'Add a search to check the title against it':miss.length?`Title is missing: ${miss.join(', ')}`:'Title has every word of the search'],
    [d&&d.length<=DMAX,!d?'No description, so Google will pick text from the page':d.length>DMAX?`Description is ${d.length-DMAX} characters over ${DMAX}`:`Description fits at ${d.length} characters`]];
  $('checks').replaceChildren(...rows.map(([ok,s])=>{const l=document.createElement('li');l.className=ok?'ok':'';l.textContent=s;return l}));
  $('long').textContent=F.every(i=>$(i).value===start[i])?"Try one that's too long":'Reset';
}
try{const s=JSON.parse(localStorage.getItem('ctrblaze-snippet'));if(s)F.forEach((i,n)=>$(i).value=s[n])}catch(e){}
F.forEach(i=>$(i).addEventListener('input',()=>{draw();save()}));
$('long').addEventListener('click',()=>{const r=$('long').textContent==='Reset';
  $('q').value=r?start.q:'running shoes for flat feet';
  $('t').value=r?start.t:'The Best Running Shoes for Flat Feet, Tested and Reviewed by Our Expert Team of Runners';
  $('d').value=r?start.d:'We ran in 14 pairs to find the best running shoes for flat feet.';draw();save()});
$('copy').addEventListener('click',async()=>{const e=s=>s.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  try{await navigator.clipboard.writeText(`<title>${e($('t').value)}</title>\n<meta name="description" content="${e($('d').value)}">`);$('copy').textContent='Copied'}
  catch(x){$('copy').textContent="Couldn't copy"}
  setTimeout(()=>$('copy').textContent='Copy HTML tags',1800)});
draw();
}
