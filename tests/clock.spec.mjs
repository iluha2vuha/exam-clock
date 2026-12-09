import {test,expect} from '@playwright/test';
const menu=p=>p.getByRole('dialog',{name:'Clock appearance'});
const open=p=>p.getByRole('button',{name:'Clock appearance'}).click();
const select=async(p,id)=>{await open(p);await menu(p).locator(`[data-theme="${id}"]`).click();await menu(p).getByRole('button',{name:'Close theme menu'}).click()};
const foreground=p=>p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
const fixed=async(p,iso)=>{await p.clock.setFixedTime(new Date(iso));await foreground(p)};
test.beforeEach(async({page})=>{await page.goto('/');await expect(page.locator('#digital')).toHaveText(/^\d\d:\d\d:\d\d$/)});
test('fresh start, featured order, outside click, Escape and unchanged selection',async({page:p})=>{
 await expect(p.locator('html')).toHaveAttribute('data-theme','Light Yellow');
 await open(p);await expect(menu(p).locator('section h2').first()).toHaveText('Featured');
 await expect(menu(p).getByRole('button',{name:/apply|done/i})).toHaveCount(0);
 await expect(menu(p).locator('form')).toHaveCount(0);
 const options=menu(p).locator('#featured-themes button');
 await expect(options).toHaveCount(3);
 for(const [i,name] of ['Glasgow Yellow','Black and White','Nixie Clock'].entries())await expect(options.nth(i)).toContainText(name);
 await menu(p).getByText('Featured',{exact:true}).click();await expect(menu(p)).toBeVisible();
 await p.mouse.click(900,100);await expect(menu(p)).toBeHidden();
 await expect(p.locator('html')).toHaveAttribute('data-theme','Light Yellow');
 await open(p);await p.keyboard.press('Escape');await expect(menu(p)).toBeHidden();
 await expect(p.getByRole('button',{name:'Clock appearance'})).toBeFocused();
});
test('every theme renders, persists, and exposes only applicable controls',async({page:p})=>{
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await open(p);
 const catalogue=await menu(p).locator('.themes button').evaluateAll(bs=>bs.map(b=>({id:b.dataset.theme,uni:b.closest('#glasgow-themes')!==null||b.dataset.theme==='Light Yellow'})));
 expect(catalogue.length).toBe(27);
 for(const {id,uni} of catalogue){
  await menu(p).locator(`button[data-theme="${id}"]`).click();
  await expect(p.locator('html')).toHaveAttribute('data-theme',id);
  if(id==='Nixie Workshop')await expect(p.locator('html')).toHaveAttribute('data-display','nixie');
  const mode=await p.locator('html').getAttribute('data-display');
  const display=p.locator({dial:'#digital',projector:'#projection',flip:'#flip',nixie:'#workshop .lit'}[mode]).first();
  await expect(display).toBeVisible();
  await expect(menu(p)).toBeVisible();await expect(menu(p).locator(`[data-theme="${id}"]`)).toHaveAttribute('aria-pressed','true');
  expect(await p.locator('#uni-view').isVisible()).toBe(uni);
 }
 await p.reload();await expect(p.locator('html')).toHaveAttribute('data-theme',catalogue.at(-1).id);
 expect(errors).toEqual([]);
});
test('midnight, DST in both directions, leap day and backward clock corrections',async({page:p})=>{
 for(const [iso,expected] of [
 ['2028-02-29T23:59:59Z','23:59:59'],['2028-03-01T00:00:00Z','00:00:00'],
 ['2026-03-29T00:59:59Z','00:59:59'],['2026-03-29T01:00:00Z','02:00:00'],
 ['2026-10-25T00:59:59Z','01:59:59'],['2026-10-25T01:00:00Z','01:00:00'],
 ['2026-12-09T12:00:00Z','12:00:00'],['2026-12-09T11:55:30Z','11:55:30']]){
  await fixed(p,iso);await expect(p.locator('#digital')).toHaveText(expected);
 }
});
test('catches up after an eight-hour jump without replaying missed ticks',async({page:p})=>{
 await p.clock.install({time:new Date('2026-12-09T08:00:00Z')});await p.reload();
 await p.clock.pauseAt(new Date('2026-12-09T08:00:02Z'));
 await p.clock.fastForward(8*3600000);await expect(p.locator('#digital')).toHaveText('16:00:02');
 await p.clock.runFor(1000);await expect(p.locator('#digital')).toHaveText('16:00:03');
});
test('independent view and seconds preferences on reload and across modes',async({page:p})=>{
 await open(p);await p.locator('#uni-view').click();await p.locator('#seconds').click();await p.keyboard.press('Escape');
 await p.reload();await expect(p.locator('#projection')).toBeVisible();
 await expect(p.locator('#digital-stage')).toHaveAttribute('aria-label',/^Local time \d\d:\d\d$/);
 await expect(p.locator('#projection g:visible')).toHaveCount(4);
 await select(p,'Retro Flip');await expect(p.locator('#flip .tile:visible')).toHaveCount(4);
 await select(p,'Dark Purple');await expect(p.locator('#projection')).toBeVisible();
 await select(p,'Nixie Workshop');await expect(p.locator('#workshop .ember')).toHaveCount(4);
 await open(p);await p.locator('#seconds').click();await p.keyboard.press('Escape');
 await expect(p.locator('#workshop .ember')).toHaveCount(6);
});
test('blocked storage, unknown saved theme, and unavailable WebAssembly',async({page:p})=>{
 await p.evaluate(()=>localStorage.setItem('clock.theme','retired-theme'));await p.reload();
 await expect(p.locator('html')).toHaveAttribute('data-theme','Light Yellow');
 await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}});Object.defineProperty(window,'WebAssembly',{value:undefined})});
 await p.reload();await fixed(p,'2026-12-09T15:30:00Z');
 await expect(p.locator('#digital')).toHaveText('15:30:00');
 await expect(p.locator('#hour')).toHaveAttribute('transform','rotate(105 240 240)');
 await select(p,'Projector');await expect(p.locator('#projection')).toBeVisible();
});
test('Nixie keeps time visible during a slow import and after a failed import',async({page:p})=>{
 let release;const gate=new Promise(resolve=>release=resolve);
 await p.route('**/nixie.mjs',async r=>{await gate;await r.abort()});
 try{
  await select(p,'Nixie Workshop');
  await expect(p.locator('#projection')).toBeVisible({timeout:2000});
  await fixed(p,'2026-12-09T09:17:38Z');await expect(p.locator('#digital-stage')).toHaveAttribute('aria-label','Local time 09:17:38');
 }finally{release()}
 await fixed(p,'2026-12-09T09:17:39Z');await expect(p.locator('#digital-stage')).toHaveAttribute('aria-label','Local time 09:17:39');
});
test('reduced motion, engravings and narrow portrait / short landscape layouts',async({page:p})=>{
 await p.emulateMedia({reducedMotion:'reduce'});await select(p,'Nixie Workshop');
 await expect(p.locator('#workshop')).toHaveAttribute('quiet','');
 await p.getByLabel('Moon engraving').click();await expect(p.getByLabel('Moon engraving')).toHaveAttribute('aria-pressed','true');
 await p.getByLabel('Paw engraving').click();await expect(p.getByLabel('Paw engraving')).toHaveAttribute('aria-pressed','true');
 for(const [width,height] of [[320,568],[667,375],[320,220]]){
  await p.setViewportSize({width,height});await open(p);
  const r=await menu(p).boundingBox();expect(r.x).toBeGreaterThanOrEqual(0);expect(r.x+r.width).toBeLessThanOrEqual(width+1);
  expect(r.y).toBeGreaterThanOrEqual(0);expect(r.y+r.height).toBeLessThanOrEqual(height+1);
  await expect(p.locator('#workshop-motion')).toBeDisabled();await p.keyboard.press('Escape');
 }
});

test('optional tube renderer failure cannot freeze the clock',async({page:p})=>{
 await select(p,'Nixie Workshop');await expect(p.locator('#workshop .lit').first()).toBeVisible();
 await p.evaluate(()=>{document.getElementById('workshop').setTime=()=>{throw new Error('simulated renderer failure')}});
 await fixed(p,'2026-12-09T08:14:52Z');await expect(p.locator('#projection')).toBeVisible();
 await fixed(p,'2026-12-09T08:14:53Z');await expect(p.locator('#digital-stage')).toHaveAttribute('aria-label','Local time 08:14:53');
});

test('preview multiple themes before dismissing and keep the last one',async({page:p})=>{
 await open(p);
 for(const id of ['Projector','Nixie Workshop','Dark Purple']){
  const choice=menu(p).locator('[data-theme="'+id+'"]');
  if(id==='Dark Purple')await choice.press('Enter');else await choice.click();
  await expect(menu(p)).toBeVisible();
  await expect(choice).toHaveAttribute('aria-pressed','true');
  await expect(p.locator('html')).toHaveAttribute('data-theme',id);
 }
 await p.mouse.click(900,100);await expect(menu(p)).toBeHidden();
 await p.reload();await expect(p.locator('html')).toHaveAttribute('data-theme','Dark Purple');
});

test.describe('touch picker',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:740}});
 test('tap to preview, dismiss on backdrop, retain selection and restore focus',async({page:p})=>{
  const dot=p.getByRole('button',{name:'Clock appearance'});
  await dot.tap();
  await menu(p).locator('[data-theme="Projector"]').tap();
  await menu(p).locator('[data-theme="Light Yellow"]').tap();
  await expect(menu(p)).toBeVisible();
  await p.touchscreen.tap(380,20);
  await expect(menu(p)).toBeHidden();await expect(dot).toBeFocused();
  await p.reload();await expect(p.locator('html')).toHaveAttribute('data-theme','Light Yellow');
 });
});

test('clock correction during a frame cannot postpone the following tick by an hour',async({page:p})=>{
 const delay=await p.evaluate(()=>{
  const originalNow=Date.now, originalTimer=window.setTimeout;
  let scheduled;
  try{
   Date.now=()=>originalNow()-3600000;
   window.setTimeout=(callback,ms,...args)=>{scheduled=ms;return originalTimer(callback,ms,...args)};
   window.dispatchEvent(new Event('focus'));
   return scheduled;
  }finally{Date.now=originalNow;window.setTimeout=originalTimer}
 });
 expect(delay).toBe(1000);
});
test('ambient motion changes in-session even when storage is blocked',async({page:p})=>{
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}}));
 await p.emulateMedia({reducedMotion:'no-preference'});await p.reload();
 await open(p);await menu(p).locator('[data-theme="Nixie Workshop"]').click();
 const motion=menu(p).getByRole('switch',{name:'Ambient motion'});
 await motion.click();await expect(motion).toHaveAttribute('aria-checked','false');
 await expect(p.locator('#workshop')).toHaveAttribute('quiet','');
 await menu(p).locator('[data-theme="Projector"]').click();
 await menu(p).locator('[data-theme="Nixie Workshop"]').click();
 await expect(motion).toHaveAttribute('aria-checked','false');
});
