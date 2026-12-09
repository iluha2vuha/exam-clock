// Original vector artwork. All six tubes share one electrically shaped numeral set.
const digits=[
 'M-19 0C-19-46 19-46 19 0S-19 46-19 0Z',
 'M-12-20 3-34V33M-10 33H15',
 'M-18-20C-16-42 19-39 18-17 18-6 6 2-2 10L-19 32H19',
 'M-17-32H17L-3-4C21-8 24 18 10 29 2 36-12 35-19 24',
 'M12 33V-33L-21 12H22',
 'M18-32H-14L-17-3C-6-12 15-9 18 5 26 33-7 44-18 24',
 'M14-32C-4-37-21-12-19 12-17 40 19 40 19 14 19-8-7-13-18 6',
 'M-20-32H20L-7 33',
 'M0-2C-24-12-21-34 0-34S24-12 0-2C-28 9-22 34 0 34S28 9 0-2Z',
 'M-13 32C6 37 21 9 19-14 17-40-18-40-19-15-20 7 6 13 18-6'
];
const glass='M-40 63Q-44 60-44 47V-41Q-44-67-18-71Q0-76 18-71Q44-67 44-41V47Q44 61 40 63Z';
const style=`
:host{display:block;position:relative;min-height:0;color:#faca85}
.room{height:100%;display:grid;place-items:center;overflow:hidden;container-type:size;background:radial-gradient(ellipse at 48% 49%,#243331 0%,#132222 38%,#0c1517 70%,#090e10)}
.instrument{position:relative;width:min(96cqw,215cqh,1500px);aspect-ratio:var(--aspect);isolation:isolate}
svg{display:block;width:100%;height:100%;overflow:visible}
.room.moon{background:radial-gradient(ellipse at 50% 48%,#263445,#111b2c 55%,#090f1a)}
.stars,.cat{opacity:0}.moon .stars,.purring .cat{opacity:1}
button{position:absolute;bottom:13.5%;width:max(30px,6%);height:max(30px,10%);border:0;background:transparent;color:#ddbc86;display:grid;place-items:center;font:inherit;cursor:pointer;transform:translateX(-50%);border-radius:8px}
button:hover,button:focus-visible{color:#fff0cd}button:focus-visible{outline:2px solid currentColor}button svg{width:16px;height:16px}
button:nth-of-type(1){left:16%}button:nth-of-type(2){left:84%}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.aura{animation:hearth 7s ease-in-out infinite alternate}.shimmer{animation:glint 12s ease-in-out infinite;animation-delay:var(--delay)}
.dust{animation:drift 10s linear infinite;animation-delay:var(--delay)}.trace{stroke-dasharray:7 203;animation:current 7s linear infinite}
.pilot{animation:pilot 4s ease-in-out infinite alternate}.ember{opacity:0}.ember.cooling{animation:cool .36s ease-out both}
@keyframes hearth{from{opacity:.5}to{opacity:.95}}
@keyframes glint{0%,73%,100%{opacity:.08;transform:translateX(-2px)}88%{opacity:.58;transform:translateX(3px)}}
@keyframes drift{0%{opacity:0;transform:translate(0,10px)}35%{opacity:.35}100%{opacity:0;transform:translate(10px,-46px)}}
@keyframes current{0%{stroke-dashoffset:210;opacity:0}20%,68%{opacity:.65}100%{stroke-dashoffset:0;opacity:0}}
@keyframes pilot{from{opacity:.45}to{opacity:1}}
@keyframes cool{from{opacity:.35}to{opacity:0}}
:host([quiet]) *{animation:none!important}.cat,.stars{transition:opacity .4s}:host([quiet]) *{transition:none!important}
@media(prefers-reduced-motion:reduce){*,.cat,.stars{animation:none!important;transition:none!important}}
`;
function tube(x,i){return `<g transform="translate(${x} 119)" style="--delay:-${i*1.9}s">
<ellipse cy="78" rx="46" ry="10" fill="#071815"/><path d="M-34 64V83M-24 65V86M-13 65V87M0 65V86M13 65V87M24 65V86M34 64V83" stroke="#a47b4a" stroke-width="3"/>
<path d="${glass}" fill="url(#bottle)" stroke="#648784" stroke-width="1.7"/><path d="${glass}" fill="url(#heat)" class="aura"/>
<path d="M-31 51V-44Q0-62 31-44V51Z" fill="url(#mesh)" stroke="#78634c" stroke-width="1"/>
<path d="M-32 50V-44M32 50V-44" stroke="#977253" stroke-width="2.3"/><path d="M-29 52H29M-27-44H27" stroke="#755a47" stroke-width="2"/>
<g transform="translate(0 -1)" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${digits[8]}" stroke="#724c37" stroke-width="1.4" opacity=".65"/>
<path class="ember" stroke="#ff6e21" stroke-width="3"/>
<path class="lit bloom" stroke="#ff7524" stroke-width="7" filter="url(#blur)"/><path class="lit" stroke="#f2863f" stroke-width="4.2"/><path class="lit" stroke="#ffe1a1" stroke-width="1.9"/>
</g><path d="M-39 35V-38Q-39-60-21-64" fill="none" stroke="#daffff" opacity=".40" stroke-width="2.4"/>
<path d="M-31-52Q-14-68 10-65" fill="none" stroke="#fff5d9" stroke-width="3" opacity=".5"/>
<path class="shimmer" d="M33-39Q39-19 36 24" fill="none" stroke="#d8ffff" stroke-width="3"/>
<path d="M-46 51Q0 67 46 51L44 65Q0 82-44 65Z" fill="url(#socket)" stroke="#537f7a"/><path d="M-43 56Q0 71 43 56" fill="none" stroke="#8ee3d7" opacity=".76" stroke-width="2"/>
</g>`}
class NixieClock extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.moon=false;this.cat=false}
 connectedCallback(){if(!this.count)this.layout(6)}
 layout(n){
  this.count=n;let gap=0;const centers=Array.from({length:n},(_,i)=>{if(i&&i%2===0)gap+=26;return 79+i*98+gap});
  const w=centers.at(-1)+79,m=w/2;
  this.shadowRoot.innerHTML=`<style>${style}</style><div class="room"><div class="instrument" style="--aspect:${w}/300">
  <svg viewBox="0 0 ${w} 300" aria-hidden="true"><defs>
  <linearGradient id="bottle"><stop stop-color="#274044"/><stop offset=".09" stop-color="#354c49"/><stop offset=".2" stop-color="#171e20"/><stop offset=".55" stop-color="#30231d"/><stop offset=".83" stop-color="#0e1d20"/><stop offset="1" stop-color="#516766"/></linearGradient>
  <radialGradient id="heat"><stop stop-color="#e68b47" stop-opacity=".29"/><stop offset="1" stop-color="#e48c45" stop-opacity="0"/></radialGradient>
  <linearGradient id="socket" x2="0" y2="1"><stop stop-color="#599f99"/><stop offset=".3" stop-color="#477f7c"/><stop offset=".65" stop-color="#183d41"/><stop offset="1" stop-color="#142b2c"/></linearGradient>
  <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#956741"/><stop offset=".11" stop-color="#7b5135"/><stop offset=".7" stop-color="#4b2e20"/><stop offset=".9" stop-color="#663f27"/><stop offset="1" stop-color="#35251d"/></linearGradient>
  <pattern id="grain" width="190" height="13" patternUnits="userSpaceOnUse"><path d="M-10 3Q27 0 61 4T140 4T208 3M-10 9Q32 7 76 10T200 9" stroke="#27170f" fill="none" opacity=".28"/></pattern>
  <pattern id="mesh" width="8" height="12" patternUnits="userSpaceOnUse"><path d="M0 1 4 3V7L0 9M4 3 8 1M4 7 8 9V13" fill="none" stroke="#a98762" stroke-width=".65" opacity=".5"/></pattern>
  <filter id="blur" x="-65%" y="-65%" width="230%" height="230%"><feGaussianBlur stdDeviation="3.2"/></filter>
  </defs>
  <ellipse cx="${m}" cy="272" rx="${m-19}" ry="12" fill="#050909" opacity=".58"/>
  <g class="stars" fill="#daefff">${Array.from({length:15},(_,i)=>`<path transform="translate(${30+(i*97)%(w-60)} ${9+(i*17)%30})" d="M0-2.5.6-.6 2.5 0 .6.6 0 2.5-.6.6-2.5 0-.6-.6Z"/>`).join('')}</g>
  <g fill="#ffce8d">${centers.map((x,i)=>`<circle class="dust" cx="${x+30}" cy="${57+i%3*12}" r="1.3" style="--delay:-${i*1.7}s"/>`).join('')}</g>
  ${centers.map(tube).join('')}
  ${centers.map((x,i)=>i&&i%2===0?`<g fill="#f5ae71"><circle cx="${x-62}" cy="110" r="3.8"/><circle cx="${x-62}" cy="133" r="3.8"/></g>`:'').join('')}
  <path d="M25 204H${w-25}L${w-12} 218H12Z" fill="#8e6646"/>
  <rect x="12" y="217" width="${w-24}" height="45" rx="7" fill="url(#wood)" stroke="#31231c"/><rect x="13" y="218" width="${w-26}" height="42" rx="7" fill="url(#grain)"/>
  <path d="M36 211H${m-26}L${m-20} 207H${w-35}" fill="none" stroke="#c19560" stroke-width="1.4"/><path class="trace" d="M36 211H${m-26}L${m-20} 207H${w-35}" pathLength="210" fill="none" stroke="#ffe4a2" stroke-width="2"/>
  ${[32,w-32].map(x=>`<circle cx="${x}" cy="239" r="4" fill="#b08b59"/><path d="m${x-2} 241 4-4" stroke="#493827" stroke-width="1.2"/>`).join('')}
  <g transform="translate(${m} 239)"><rect x="-22" y="-8" width="44" height="16" rx="7" fill="#2b241c" stroke="#98754f"/><circle class="pilot" r="3.5" fill="#ffc17c"/><g class="cat" transform="translate(0 -1)"><rect x="-20" y="-6" width="40" height="13" rx="5" fill="#30271e"/><path d="M-9 3Q-8-4-1-2L2-6 4-3 8-5 9 1Q12 6 3 6H-7Q-15 6-13 1" fill="#edc79b"/><path d="m4 1 2 .5" stroke="#533727"/></g></g></svg>
  <button aria-label="Moon engraving" aria-pressed="${this.moon}"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M13 3a7 7 0 1 0 4 10A7 7 0 0 1 13 3Z"/></svg></button>
  <button aria-label="Paw engraving" aria-pressed="${this.cat}"><svg viewBox="0 0 20 20" fill="currentColor"><ellipse cx="10" cy="13" rx="4.5" ry="3.5"/><circle cx="4" cy="9" r="1.6"/><circle cx="8" cy="5.5" r="1.6"/><circle cx="12" cy="5.5" r="1.6"/><circle cx="16" cy="9" r="1.6"/></svg></button>
  </div><span class="sr" role="timer" aria-live="off"></span></div>`;
  this.tubes=[...this.shadowRoot.querySelectorAll('.ember')].map(e=>({ember:e,wires:e.parentNode.querySelectorAll('.lit')}));
  this.room=this.shadowRoot.querySelector('.room');this.label=this.shadowRoot.querySelector('.sr');
  this.room.classList.toggle('moon',this.moon);this.room.classList.toggle('purring',this.cat);
  this.shadowRoot.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{let prop=i?'cat':'moon';this[prop]=!this[prop];this.room.classList.toggle(i?'purring':'moon',this[prop]);b.setAttribute('aria-pressed',this[prop])});
 }
 setTime(time){const numbers=time.replaceAll(':','');if(numbers.length!==this.count)this.layout(numbers.length);
  this.label.textContent=time;Array.from(numbers,(v,i)=>{const t=this.tubes[i];if(t.last===v)return;
   if(t.last!==undefined){t.ember.setAttribute('d',digits[t.last]);t.ember.classList.remove('cooling');t.ember.getBoundingClientRect();t.ember.classList.add('cooling')}
   t.wires.forEach(p=>p.setAttribute('d',digits[v]));t.last=v;
  });
 }
}
customElements.define('nixie-clock',NixieClock);
