/** Optional development test. Supply a Playwright module path or install playwright-core with Chromium. */
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const engine=process.env.GUIDE_BROWSER||'chromium';
assert(['chromium','firefox','webkit'].includes(engine));
const browserType=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright-core')[engine];
const pack=resolve(import.meta.dirname,'..');
const url=pathToFileURL(join(pack,'guide.html')).href;
const rows=readFileSync(join(pack,'research/stages.csv'),'utf8').trim().split(/\r?\n/).slice(1);
const plans=JSON.parse(readFileSync(join(pack,'workflows/plans.json'),'utf8'));
assert.equal(rows.length,97);
async function testSetup(page,snap) {
  const start=page.getByRole('button',{name:'Connect an agent'});
  const dialog=page.getByRole('dialog',{name:'Connect an agent'});
  const choose=(id,value)=>page.locator('#'+id).selectOption(value);
  const text=()=>page.locator('#snippet').textContent();
  const visible=async(id,expected)=>assert.equal(await page.locator('#'+id).isVisible(),expected,id);
  const win=process.platform==='win32';
  const location=join(pack,win?'Vessel-Connect.exe':'vessel-connect.cjs');
  const launch=win?"& '"+location.replace(/['\u2018-\u201b]/g,"$&$&")+"'":"node '"+location.replaceAll("'","'\\''")+"'";
  await start.focus();
  await page.keyboard.press('Enter');
  assert(await dialog.isVisible());
  assert.equal(await text(),launch+' connect');
  assert.equal(await page.locator('#scope').inputValue(),'user');
  await snap('connect');
  await visible('fromClone',win);
  if(win){
    const preferNode=page.getByRole('checkbox',{name:/Node.js/});
    await preferNode.check();
    const source=join(pack,'vessel-connect.cjs');
    assert.equal(await text(),"node '"+source.replace(/['\u2018-\u201b]/g,"$&$&")+"' connect");
    await choose('host','mcp');
    assert.deepEqual(JSON.parse(await text()),{mcpServers:{vessel:{command:'node',args:[source,'mcp']}}});
    await preferNode.uncheck();
    await choose('host','auto');
  }
  await accessibility(page);
  await page.locator('#copySetup').click();
  assert.equal(await page.evaluate(()=>window.copied),await text());
  assert.match(await page.locator('#copied').textContent(),/Copied/);
  await choose('scope','project');
  assert.equal(await text(),launch+' connect --project . --agents all');
  assert.match(await page.locator('#setupInfo').textContent(),win?/drag/i:/project/i);
  await choose('action','disconnect');
  assert.equal(await text(),launch+' disconnect --project . --agents all');
  for(const host of ['claude','codex','opencode','copilot','gemini','antigravity']){
    await choose('host',host);
    assert.equal(await text(),launch+' connect --agents '+host);
    await choose('action','preview');
    assert.equal(await text(),launch+' connect --dry-run --agents '+host);
    await choose('scope','project');
    await choose('action','status');
    assert.equal(await text(),launch+' status --project . --agents '+host);
  }
  for(const host of ['cursor','cline','roo','windsurf','kiro','agents']){
    await choose('host',host);
    assert(await page.locator('#scope').isDisabled());
    assert.equal(await text(),launch+' connect --project . --agents '+host);
    await choose('action','disconnect');
    assert.equal(await text(),launch+' disconnect --project . --agents '+host);
  }
  await choose('host','mcp');
  await visible('pick',false);
  assert.deepEqual(JSON.parse(await text()),{mcpServers:{vessel:win?{command:location,args:['mcp']}:{command:'node',args:[location,'mcp']}}});
  await page.locator('#copySetup').click();
  assert.equal(await page.evaluate(()=>window.copied),await text());
  await snap('mcp');
  await page.evaluate(()=>window.decline=true);
  await page.locator('#copySetup').click();
  assert.match(await page.locator('#copied').textContent(),/Selected/);
  assert.equal((await page.evaluate(()=>getSelection().toString())).replace(/\r\n/g,'\n').trim(),(await text()).trim());
  await page.evaluate(()=>window.decline=false);
  await choose('host','chat');
  await visible('pick',false);await visible('attachment',true);await visible('snippet',false);await visible('setupActions',false);
  await visible('fromClone',false);
  const stage=page.url();
  const save=dialog.getByRole('link',{name:'Save Vessel.md'});
  const [file]=await Promise.all([page.waitForEvent('download'),save.click()]);
  assert.equal(file.suggestedFilename(),'Vessel.md');
  assert.deepEqual(readFileSync(await file.path()),readFileSync(join(pack,'Vessel.md')));
  assert.equal(page.url(),stage);
  assert(await dialog.isVisible());
  assert.equal(await dialog.getByRole('link',{name:'Setup manual'}).getAttribute('href'),'CONNECT.md');
  await page.keyboard.press('Escape');
  assert(!(await dialog.isVisible()));
  assert(await start.evaluate(el=>el===document.activeElement));
  await start.click();
  for(const width of [320,375,390,768,1024,1440,1920]){
    await page.setViewportSize({width,height:width<768?640:900});
    for(const host of ['auto','claude','cursor','mcp','chat']){
      await choose('host',host);
      assert(await dialog.evaluate(el=>el.scrollWidth===el.clientWidth&&el.getBoundingClientRect().right<=innerWidth),host+' overflows at '+width);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(width===375&&host==='claude')await snap('connect-mobile');
    }
  }
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  assert(!(await dialog.isVisible()));
  await page.goto(url+'#connect');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await page.goto(url);
  await page.setViewportSize({width:1366,height:920});
}
async function accessibility(page) {
  if(!process.env.GUIDE_AXE)return;
  const results=await page.evaluate(async()=> {
    const report=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
    return report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
  });
  assert.deepEqual(results,[],'WCAG audit '+JSON.stringify(results));
}
const errors=[];
const browser=await browserType.launch({headless:true});
try {
  const page=await browser.newPage({viewport:{width:1366,height:920},offline:true});
  page.setDefaultTimeout(8000);
  if(process.env.GUIDE_AXE)await page.addInitScript({path:process.env.GUIDE_AXE});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  page.on('request',req=>{if(!req.url().startsWith('file:'))errors.push('network request')});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:async value=>{if(window.decline)throw Error('denied');window.copied=value;}
    }});
  });
  await page.goto(url);
  const current=page.locator('#steps button[aria-current="step"]');
  assert.match(await current.textContent(),/Spec miner/i);
  assert(await page.locator('#prev').isDisabled());
  const snap=async name=>{
    if(process.env.GUIDE_SHOTS)await page.screenshot({path:join(process.env.GUIDE_SHOTS,name+'.png'),fullPage:true});
  };
  await snap('desktop');
  await accessibility(page);
  await testSetup(page,snap);
  await page.locator('#next').click();
  await page.waitForFunction(()=>document.title.includes('Architect'));
  await page.locator('#prev').click();
  await page.waitForFunction(()=>document.title.includes('Spec miner'));
  await page.locator('#copy').click();
  assert.equal(await page.evaluate(()=>window.copied),await page.locator('#body').textContent());
  await page.evaluate(()=>window.decline=true);
  await page.locator('#copy').click();
  assert.match(await page.locator('#notice').textContent(),/selected/);
  assert.equal(await page.evaluate(()=>getSelection().toString().replace(/\r\n/g,'\n').trim()),(await page.locator('#body').textContent()).replace(/\r\n/g,'\n').trim());
  await page.locator('#target').selectOption('linux');
  await page.waitForFunction(()=>!document.querySelector('#platform').hidden);
  assert.equal(await page.locator('#steps button').count(),5);
  await page.getByRole('button',{name:'Optimize',exact:true}).click();
  await page.waitForFunction(()=>location.hash==='#optimize/linux/1'&&document.title.startsWith('Optimize'));
  await page.locator('#steps button').last().click();
  await page.waitForFunction(()=>document.querySelector('#next').disabled);
  await page.setViewportSize({width:390,height:844});
  await snap('mobile');
  for(const [n,row] of rows.entries()){
    const [flow,target,stage,role,bytes,tokens,digest]=row.split(',');
    const width=[320,390,740,970,1366][n%5];
    await page.setViewportSize({width,height:856});
    const hash='#'+[flow,target,stage].join('/');
    await page.evaluate(h=>location.hash=h,hash);
    await page.waitForFunction(({flow,target,stage})=>
      document.querySelector('#route [aria-pressed=true]').textContent.toLowerCase()===flow&&
      document.querySelector('#target').value===target&&
      document.querySelector('#steps [aria-current=step] .n').textContent===stage,
      {flow,target,stage});
    const state=await page.evaluate(()=>({
      name:document.getElementById('files').lastChild.textContent,
      roleSections:document.querySelectorAll('.note').length,
      guidance:document.getElementById('body').textContent,
      cost:document.getElementById('tokens').textContent,
      wide:document.documentElement.scrollWidth>window.innerWidth,
      end:document.getElementById('next').disabled
    }));
    assert.equal(state.name,'agents/'+role+'.md');
    assert.equal(state.roleSections,4,hash);
    assert.equal(Buffer.byteLength(state.guidance),Number(bytes),hash);
    assert.equal(createHash('sha256').update(state.guidance).digest('hex'),digest,hash);
    assert.equal(state.cost,Number(tokens).toLocaleString('en-US')+' tokens');
    assert.equal(state.end,Number(stage)===plans[flow][target==='windows'?'windows':'default'].length);
    assert(!state.wide,hash+' overflows '+width);
  }
  await page.goto(url+'#bad/route/99');
  await page.waitForFunction(()=>document.title.includes('Spec miner'));
  assert.deepEqual(errors,[]);
  console.log('Passed 97 stage hashes and layouts, all setup choices, MCP JSON, exact Markdown download, keyboard, clipboard and fallback, and bad links with zero network requests.');
} finally {await browser.close()}
