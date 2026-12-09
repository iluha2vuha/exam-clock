import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert(!html.includes('INLINE_WASM'));assert(!html.includes('Edit exam names'));assert(html.includes('font-size:64px'));
const bytes=Buffer.from(html.match(/atob\('([^']+)'\)/)[1],'base64');
const {instance:{exports:w}}=await WebAssembly.instantiate(bytes,{env:{__linear_memory:new WebAssembly.Memory({initial:1}),__indirect_function_table:new WebAssembly.Table({initial:0,element:'anyfunc'})}});
for(const [s,h,m] of [[0,0,0],[43200,0,0],[55800,105,180],[86370,359.75,357]])assert.deepEqual([w.hour_angle(s),w.minute_angle(s)],[h,m]);
console.log('Self-contained page and four clock positions verified.');
const [,bg,face,ink,accent,muted,other]=html.match(/\['University of Glasgow',([^\]]+)\]/)[0].match(/'([^']+)'/g).map(item=>item.slice(1,-1));
function luminance(hex){
 const linear=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const [label,fg,back,min] of [['Digital time',accent,face,4.5],['Hour numbers',ink,face,4.5],['Menu text',ink,face,4.5],['Hour hand',other,face,3],['Minute ticks',muted,face,3],['Settings outline',muted,bg,3]]){
 const ratio=contrast(fg,back);assert(ratio>=min,label);console.log(label,ratio.toFixed(2)+':1');
}
// Exercise the same palette generation code that runs in the browser.
const brandCode=html.slice(html.indexOf('const palettes='),html.indexOf('const pref='));
const {rows,variants}=new Function(brandCode+';return {rows:palettes,variants:glasgowVariants}')();
assert.equal(rows.length,27);assert.equal(new Set(rows.map(r=>r[0])).size,27);assert.equal(rows[0][0],'University of Glasgow');assert.equal(variants.size,11);
let min=Infinity;
for(const [name,bg,face,ink,accent,muted,other] of rows.filter(r=>variants.has(r[0]))){
 assert.equal(bg,'#011451');assert.equal(name.startsWith('Light ')?accent:face,variants.get(name));assert.equal(ink,'#ffffff');
 for(const [fg,back] of [[ink,bg],[ink,face],[accent,face],[bg,accent]]){const r=contrast(fg,back);assert(r>=4.5,name);min=Math.min(min,r)}
 for(const [fg,back] of [[other,face],[muted,face],[muted,bg]])assert(contrast(fg,back)>=3,name);
}
console.log('Verified all 11 Glasgow variants. Lowest tested text contrast:',min.toFixed(2)+':1');

assert.equal(rows.find(r=>r[0]==='Glasgow Projector')[1],'#011451');assert.equal(rows.find(r=>r[0]==='Projector')[1],'#000000');

const choose=new Function('glasgowVariants',html.slice(html.indexOf('function isUniversity'),html.indexOf('let workshopModule'))+';return chooseDisplay')(variants);
for(const [name] of rows){
 const uni=name==='University of Glasgow'||name==='Glasgow Projector'||variants.has(name);
 assert.equal(choose(name,'digital'),uni?'projector':choose(name,'analogue'));
 if(uni)assert.equal(choose(name,'analogue'),'dial');
}
assert.equal(choose('Retro Flip','digital'),'flip');assert.equal(choose('Projector','analogue'),'projector');assert.equal(choose('Pink Symphony','digital'),'dial');
assert(html.indexOf('id="seconds"')>html.indexOf('<dialog id="appearance"'));
console.log('Verified the display switch for all themes and the seconds switch placement.');

assert.equal(choose('Nixie Workshop','digital'),'nixie');
const nixie=fs.readFileSync(new URL('../nixie.mjs',import.meta.url),'utf8');
assert.equal(new Set([...nixie.matchAll(/@keyframes (\w+)/g)].map(m=>m[1])).size,6);
assert(nixie.includes('prefers-reduced-motion:reduce'));
console.log('Verified workshop theme routing and six animation definitions.');

const catalogue=new Function('palettes','glasgowVariants',html.slice(html.indexOf('const defaultTheme='),html.indexOf('function isUniversity'))+';return {featured,themeLabel,resolveTheme}')(rows,variants);
assert.deepEqual(catalogue.featured.map(catalogue.themeLabel),['Glasgow Yellow','Black and White','Nixie Clock']);
for(const id of [undefined,'no-longer-available'])assert.equal(catalogue.resolveTheme(id)[0],'Light Yellow');
for(const row of rows)assert.equal(catalogue.resolveTheme(row[0]),row);
assert.equal(new Set(rows.map(row=>catalogue.themeLabel(row[0]))).size,rows.length);
console.log('Verified the new default, featured order and continuity of all 27 saved theme IDs.');

const binary=fs.readFileSync(new URL('../clock.wasm',import.meta.url));
assert.deepEqual(binary,bytes);
for(let second=0;second<86400;second++){
 const hours=Math.floor(second/3600)%12, minutes=Math.floor(second/60)%60, seconds=second%60;
 assert(Math.abs(w.hour_angle(second)-(hours*30+minutes*.5+seconds/120))<1e-10);
 assert(Math.abs(w.minute_angle(second)-(minutes*6+seconds*.1))<1e-10);
}
console.log('Verified both WebAssembly hands at every second in a full day.');
