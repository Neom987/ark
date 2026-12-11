// Run on a machine that permits browser sockets. CI installs Playwright only for testing.
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';import {playthrough} from './playthrough.mjs';
await mkdir('test-results',{recursive:true});
const base=process.env.GAME_URL||'http://127.0.0.1:4180';const server=process.env.GAME_URL?null:spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4180'},stdio:'inherit'});
let browser,page;const report={base,checks:[],errors:[],startedAt:new Date().toISOString()};
try{
 browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:1440,height:1000}});page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.errors.push(`${r.status()} ${r.url()}`);});
 for(let retry=0;retry<30;retry++){try{report.errors=[];const response=await page.goto(base);if(response&&response.status()>=400)throw new Error(`Homepage HTTP ${response.status()}`);break;}catch(e){if(retry===29)throw e;await new Promise(r=>setTimeout(r,1000));}}
 await page.getByRole('button',{name:'开启调查',exact:true}).waitFor();await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
 assert.equal(await page.title(),'诡镇档案 · 调查桌');report.checks.push('home and static resources');
 await page.getByRole('button',{name:'牌组',exact:true}).click();await page.locator('#cardSearch').fill('01016');assert.equal(await page.locator('.deck-row').count(),1);await page.getByRole('button',{name:'保存牌组',exact:true}).click();report.checks.push('deck search and save');
 await page.getByRole('button',{name:'开启调查',exact:true}).click();await page.locator('#difficulty').selectOption('easy');await page.locator('#seed').fill('4');await page.getByRole('button',{name:'进入书房',exact:true}).click();
 const trace=[];const reference=playthrough(4,{difficulty:'easy',trace});assert(reference.finished);assert.equal(reference.state.result.resolution,'burn');
 const matching=async(cmd)=>{const all=page.locator('[data-command]');const attrs=await all.evaluateAll(xs=>xs.map(e=>({value:e.getAttribute('data-command'),disabled:e.disabled})));const i=attrs.findIndex(x=>!x.disabled&&Object.entries(cmd).every(([k,v])=>v===undefined||JSON.stringify(JSON.parse(x.value)[k])===JSON.stringify(v)));return i<0?null:all.nth(i);};
 const close=async()=>{if(await page.locator('.dialog').count())await page.getByRole('button',{name:'关闭',exact:true}).click();};
 let checkedRefresh=false;
 for(const [index,cmd] of trace.entries()){
  if(cmd.type==='mulligan'){for(const uid of cmd.cards)await page.locator(`[data-mulligan="${uid}"]`).click();}
  else if(cmd.type==='commit'){await page.locator(`[data-hand="${cmd.card}"]`).click();continue;}
  else if(cmd.type==='play'){await close();await page.locator(`[data-hand="${cmd.card}"]`).click();}
  else if(cmd.type==='move'){await close();await page.locator(`[data-location="${cmd.location}"]`).click();}
  else if(cmd.type==='advanceAct'){await close();await page.locator('[data-action="act"]').click();}
  else if(cmd.type==='fight'||cmd.type==='evade'||cmd.type==='engage'){await close();await page.locator('[data-action="enemies"]').click();}
  else if(cmd.type==='investigate'&&cmd.asset){await close();await page.locator(`[data-asset="${cmd.asset}"]`).click();}
  const target=await matching(cmd);assert(target,`No visible UI command at ${index}: ${JSON.stringify(cmd)}`);await target.click();
  if(!checkedRefresh&&cmd.type==='investigate'){await page.screenshot({path:'test-results/skill-desktop.png',fullPage:true});const saved=await page.evaluate(()=>localStorage.getItem('arkham-archive-v1'));await page.reload();await page.getByRole('button',{name:/继续调查/}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('arkham-archive-v1')),saved);assert(await page.locator('.test-panel').isVisible());checkedRefresh=true;report.checks.push('refresh restores a pending skill test');}
  if(index===10)await page.screenshot({path:'test-results/table-desktop.png',fullPage:true});
 }
 assert(await page.getByText('余烬中的答案',{exact:true}).isVisible());const final=JSON.parse(await page.evaluate(()=>localStorage.getItem('arkham-archive-v1'))).state;assert.deepEqual(final.result,reference.state.result);report.checks.push(`full Gathering victory through ${trace.length} actual UI commands with default easy bag`);
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/table-mobile.png',fullPage:true});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,'mobile page has horizontal viewport overflow');report.checks.push('390px viewport: controls render, no document overflow');
 await page.getByRole('button',{name:'设置',exact:true}).click();await page.locator('#motion').uncheck();await page.getByRole('button',{name:'保存设置',exact:true}).click();assert.equal(await page.locator('html').getAttribute('data-motion'),'off');await close();report.checks.push('reduced animation setting');
 assert.equal(report.errors.length,0,report.errors.join('\n'));report.status='passed';
}catch(e){report.status='failed';report.failure=e.stack;if(page)await page.screenshot({path:'test-results/failure.png',fullPage:true}).catch(()=>{});throw e;}finally{report.finishedAt=new Date().toISOString();await writeFile('test-results/browser-report.json',JSON.stringify(report,null,2));if(browser)await browser.close();if(server)server.kill();console.log(JSON.stringify(report,null,2));}
