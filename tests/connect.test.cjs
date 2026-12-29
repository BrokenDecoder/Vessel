/** Filesystem integration tests. Only generated temporary project and user folders are modified. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const base=path.resolve(__dirname,'..');
const script=path.join(base,'vessel-connect.cjs');
const exe=process.env.VESSEL_TEST_EXE;
const tool=exe?[path.resolve(exe)]:[process.execPath,script];
const fixtures=fs.mkdtempSync(path.join(os.tmpdir(),'Vessel 空 & offline '));
const env={...process.env,HOME:fixtures,USERPROFILE:fixtures,CODEX_HOME:path.join(fixtures,'.codex'),
  CLAUDE_CONFIG_DIR:path.join(fixtures,'.claude'),XDG_CONFIG_HOME:path.join(fixtures,'.config')};
const run=(args,more={})=>spawnSync(tool[0],[...tool.slice(1),...args],{
  encoding:'utf8',timeout:20000,cwd:fixtures,env,windowsHide:true,maxBuffer:16*1024*1024,...more
});
const cli=(args,exit=0,more={})=>{
  const p=run([...args,'--json'],more);
  assert.equal(p.status,exit,p.error?.message||p.stderr||p.stdout.slice(0,300));
  return exit===1?p.stderr:JSON.parse(p.stdout);
};
const read=f=>fs.readFileSync(f,'utf8');
const put=(file,s)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s)};
const temp=()=>fs.mkdtempSync(path.join(fixtures,'sample '));
const files=(d,rel='')=>fs.readdirSync(path.join(d,rel),{withFileTypes:true}).flatMap(ent=>{
  const name=rel?rel+'/'+ent.name:ent.name;
  assert(!ent.isSymbolicLink());
  return ent.isDirectory()?files(d,name):[name];
}).sort();
const snapshot=dir=>files(dir).map(name=>[name,fs.readFileSync(path.join(dir,name))]);
test.after(()=>fs.rmSync(fixtures,{force:true,recursive:true,maxRetries:4,retryDelay:150}));

test('all six personal layouts include matching rules and one self-contained skill each',()=>{
  const home=temp(),opts=['--home',home,'--agents','all'];
  assert.equal(cli(['--dry-run',...opts]).length,6);
  assert.deepEqual(fs.readdirSync(home),[]);
  assert(cli(['status',...opts],2).every(r=>r.state==='missing'));
  const plans=cli(opts);
  assert.deepEqual(plans.map(p=>p.host),['codex','claude','opencode','gemini','copilot','antigravity']);
  for(const p of plans) {
    const name=p.changes.find(s=>s.endsWith('/SKILL.md'));
    const folder=path.join(home,path.dirname(name));
    assert(read(path.join(home,p.instructions[0])).includes('~/'+name));
    const codex=p.host==='codex';
    assert.equal(path.basename(folder),codex?'blood-vessel':'vessel');
    for(const file of files(path.join(base,'connect/vessel'))){
      const source=read(path.join(base,'connect/vessel',file));
      const expected=codex?source.replace(/^name: vessel$/m,'name: blood-vessel').replace('$vessel ','$blood-vessel '):source;
      assert.equal(read(path.join(folder,file)),expected);
    }
    assert(read(path.join(home,p.instructions[0])).includes('Use the '+path.basename(folder)+' skill automatically.'));
    for(const m of read(path.join(home,name)).matchAll(/\]\((references\/[a-z]+\.md)\)/g))
      assert(fs.statSync(path.join(folder,m[1])).size>80);
  }
  const original=snapshot(home);
  assert(cli(opts).every(p=>!p.changes.length));
  assert(cli(['status',...opts]).every(p=>p.state==='ready'));
  assert.deepEqual(snapshot(home),original);
  cli(['disconnect',...opts]);cli(['disconnect',...opts]);
  assert.deepEqual(files(home),[]);
});
test('discovery checks PATH without running a detected command',()=>{
  const home=temp(),bin=path.join(home,'tools');
  for(const host of ['codex','claude','opencode']) {
    const name=path.join(bin,host+(process.platform==='win32'?'.cmd':''));
    put(name,'!NOT AN EXECUTABLE!');
    fs.chmodSync(name,0o700);
  }
  const f=cli(['--home',home],0,{env:{...env,Path:bin,PATH:bin}});
  assert.deepEqual(f.map(r=>r.host),['codex','claude','opencode']);
  assert(!fs.existsSync(path.join(home,'.gemini')));
});
test('Antigravity is discovered in the standard agy location independently of Gemini CLI',()=>{
  const home=temp(),bin=path.join(home,'.gemini','bin'),cliFile=path.join(bin,process.platform==='win32'?'agy.exe':'agy');
  put(cliFile,'dummy');fs.chmodSync(cliFile,0o700);
  const local={env:{...env,Path:home,PATH:home}};
  const opts=['--home',home],original=snapshot(home);
  assert.deepEqual(cli(opts,0,local).map(r=>r.host),['antigravity']);
  assert(!fs.existsSync(path.join(home,'.gemini','GEMINI.md')));
  const rule=read(path.join(home,'.gemini/config/rules/vessel.md'));
  assert.match(rule,/^---\ntrigger: always_on\ndescription: .+\n---\n/);
  assert(rule.includes('~/.gemini/config/skills/vessel/SKILL.md'));
  fs.unlinkSync(cliFile);
  assert.equal(cli(['status',...opts],0,local)[0].state,'ready');
  cli(['disconnect',...opts],0,local);
  put(cliFile,'dummy');
  assert.deepEqual(snapshot(home),original);
});
test('BOM, CRLF, no final newline, a large managed file and empty existing files survive exact removal',()=>{
  const dir=temp(),opts=['--project',dir];
  const map={'AGENTS.md':'\ufeff<!-- BEGIN ECC -->\r\n'+'abc'.repeat(97000)+'\r\n<!-- END ECC -->',
    'GEMINI.md':'','CLAUDE.md':'# My rules\nkeep these\n','.github/copilot-instructions.md':'π 🫀'};
  for(const [file,body] of Object.entries(map))put(path.join(dir,file),body);
  const original=snapshot(dir),[plan]=cli(opts);
  assert.equal(plan.clients.length,12);
  assert.equal(plan.instructions.length,7);
  for(const [file,body] of Object.entries(map)){
    const s=read(path.join(dir,file));
    assert(s.startsWith(body));assert.equal(s.split('BEGIN VESSEL BLOOD').length,2);
  }
  assert(read(path.join(dir,'.cursor/rules/vessel.mdc')).startsWith('---\ndescription:'));
  assert(!read(path.join(dir,'AGENTS.md')).replace(/\r\n/g,'').includes('\n'));
  assert.equal(cli(opts)[0].changes.length,0);
  assert.equal(cli(['disconnect','--dry-run',...opts])[0].state,'pending');
  assert.equal(cli(['status',...opts])[0].state,'ready');
  cli(['disconnect',...opts]);assert.deepEqual(snapshot(dir),original);
});
test('a project checkout with LF or CRLF remains ready, byte-stable and removable',()=>{
  for(const nl of ['\n','\r\n']){
    const dir=temp(),opts=['--project',dir];
    const checkout=text=>text.replace(/\r\n/g,'\n').replace(/\n/g,nl);
    const original={'AGENTS.md':'# Project rules\nKeep this line\n','CLAUDE.md':'# Context\nNo final newline'};
    for(const [name,body] of Object.entries(original))put(path.join(dir,name),body);
    cli(opts);
    for(const name of files(dir)){
      const f=path.join(dir,name);
      put(f,checkout(read(f)));
    }
    const checkedOut=snapshot(dir);
    const [status]=cli(['status',...opts]);
    assert.equal(status.state,'ready');
    assert.deepEqual(status.changes,[]);
    assert.deepEqual(cli(opts)[0].changes,[]);
    assert.deepEqual(snapshot(dir),checkedOut);
    cli(['disconnect',...opts]);
    assert.deepEqual(files(dir),Object.keys(original));
    for(const [name,body] of Object.entries(original))assert.equal(read(path.join(dir,name)),checkout(body));
  }
});
test('a converted project still protects edited files and personal profiles keep byte checks',()=>{
  const project=temp(),home=temp(),partial=temp();
  for(const [dir,args,skill,edit] of [
    [project,['--project',project],'.agents/skills/vessel',s=>s.replace('Blood','My project')],
    [partial,['--project',partial],'.agents/skills/vessel',s=>s.replace('\r\n','\n')],
    [home,['--home',home,'--agents','claude'],'.claude/skills/vessel',s=>s]
  ]){
    cli(args);
    const file=path.join(dir,skill,'SKILL.md');
    put(file,edit(read(file).replace(/\r?\n/g,'\r\n')));
    const before=snapshot(dir);
    for(const op of ['status','connect','disconnect'])assert.match(cli([op,...args],1),/edited file preserved/);
    assert.deepEqual(snapshot(dir),before);
  }
});
test('manual edits outside the managed block survive uninstall',()=>{
  const dir=temp(),opts=['--project',dir,'--agents','agents'];
  const f=path.join(dir,'AGENTS.md');put(f,'unrelated');
  cli(opts);fs.appendFileSync(f,'new text\n');
  cli(opts);cli(['disconnect',...opts]);assert.equal(read(f),'unrelated\nnew text\n');
});
test('user changes inside the block or to owned profiles stop all writes',()=>{
  for(const rel of ['AGENTS.md','.agents/skills/vessel/references/port.md','.cursor/rules/vessel.mdc']) {
    const dir=temp(),opts=['--project',dir],f=path.join(dir,rel);
    cli(opts);put(f,read(f).replace('Vessel','changed'));
    const previous=snapshot(dir);
    for(const op of ['status','connect','disconnect'])cli([op,...opts],1);
    assert.deepEqual(snapshot(dir),previous);
  }
});
test('a missing reference is restored and unrelated additions survive uninstall',()=>{
  const dir=temp(),opts=['--project',dir];
  cli(opts);const file=path.join(dir,'.agents/skills/vessel/references/port.md');
  fs.unlinkSync(file);
  assert.deepEqual(cli(['status',...opts],2)[0].changes,['.agents/skills/vessel/references/port.md']);
  assert.deepEqual(cli(opts)[0].changes,['.agents/skills/vessel/references/port.md']);
  put(file+'.mine','keep');
  cli(['disconnect',...opts]);assert.deepEqual(files(dir),['.agents/skills/vessel/references/port.md.mine']);
});
test('a foreign skill on the last host aborts the entire plan before the first write',()=>{
  const dir=temp(),p=path.join(dir,'.copilot/skills/vessel/SKILL.md');
  put(p,'Existing user skill');
  const prev=snapshot(dir);
  assert.match(cli(['--home',dir,'--agents','all'],1),/preserved/);
  assert.deepEqual(snapshot(dir),prev);
});
test('duplicate markers, bad bytes, unsupported flags and ambiguous destinations refuse changes',()=>{
  for(const content of [Buffer.from([255,254,0]),'<!-- BEGIN VESSEL BLOOD','<!-- END VESSEL BLOOD -->','a\0z']){
    const dir=temp();put(path.join(dir,'AGENTS.md'),content);
    const prev=snapshot(dir);cli(['--project',dir],1);assert.deepEqual(snapshot(dir),prev);
  }
  const dir=temp();
  for(const args of [['--agents','unknown'],['--agents','codex,'],['--project',dir],['--home',dir],['--status'],['--agents','--dry-run']])
    cli(['--home',dir,...args],1);
  assert.deepEqual(files(dir),[]);
});
test('an existing override is honored and removing it moves the binding to the fallback',()=>{
  const dir=temp(),opts=['--home',dir,'--agents','codex'];
  const f=path.join(dir,'.codex/AGENTS.override.md'),d=path.join(dir,'.codex/AGENTS.md');
  put(f,'override');put(d,'ordinary');cli(opts);
  assert(read(f).includes('Vessel'));assert.equal(read(d),'ordinary');
  fs.unlinkSync(f);cli(opts);assert(read(d).includes('Vessel'));
  cli(['disconnect',...opts]);assert.equal(read(d),'ordinary');assert(!fs.existsSync(f));
});
test('project groups share one skill and one AGENTS.md until their last subscriber disconnects',()=>{
  const dir=temp(),args=['--project',dir];
  cli([...args,'--agents','codex']);cli([...args,'--agents','opencode,claude']);
  const f=path.join(dir,'AGENTS.md');
  assert.equal(read(f).split('BEGIN VESSEL').length,2);
  cli(['disconnect',...args,'--agents','codex']);
  assert(fs.existsSync(f));assert(fs.existsSync(path.join(dir,'CLAUDE.md')));
  cli(['disconnect',...args,'--agents','opencode']);assert(!fs.existsSync(f));
  assert(fs.existsSync(path.join(dir,'.agents/skills/vessel/SKILL.md')));
  cli(['disconnect',...args]);assert.deepEqual(files(dir),[]);
});
test('no writes through junctions, symbolic parents or files with other hard links',()=>{
  const dir=temp(),foreign=temp(),junction=path.join(dir,'.agents');
  fs.symlinkSync(foreign,junction,process.platform==='win32'?'junction':'dir');
  cli(['--project',dir],1);assert.deepEqual(files(foreign),[]);
  assert.deepEqual(fs.readdirSync(dir),['.agents']);
  const d=temp(),p=path.join(foreign,'original');put(p,'keep');fs.linkSync(p,path.join(d,'AGENTS.md'));
  cli(['--project',d],1);assert.equal(read(p),'keep');
});
test('a write fault rolls back the exact original bytes and removes temporary files',{skip:!!exe},()=>{
  const dir=temp();put(path.join(dir,'AGENTS.md'),'my policy\n');
  const before=snapshot(dir);
  const res=spawnSync(process.execPath,['-e',[
    "const fs=require('node:fs');const orig=fs.linkSync;let once=true;",
    "fs.linkSync=(a,b)=>{if(once&&b.endsWith('port.md')){once=false;throw Error('injected write failure')}return orig(a,b)};",
    "process.argv=[process.execPath,process.argv[1],'--project',process.argv[2]];require(process.argv[1])"
  ].join(''),script,dir],{cwd:dir,env,encoding:'utf8',timeout:20000});
  assert.equal(res.status,1);assert.match(res.stderr,/Rolled back/);assert.deepEqual(snapshot(dir),before);
});
test('the Windows single-file launcher accepts a dropped project, includes its runtime license and is reversible',{skip:!exe},()=>{
  const dir=temp();cli(['--project',dir,'--agents','codex']);
  const r=run([dir]);assert.equal(r.status,0,r.stderr);
  assert.equal(cli(['status','--project',dir])[0].clients.length,12);
  assert.equal(cli(['status','--project',dir])[0].state,'ready');
  assert.match(run(['--node-license']).stdout,/Node\.js is licensed/);
  cli(['disconnect','--project',dir]);assert.deepEqual(files(dir),[]);
});
test('project receipt cannot redirect removal to an unrelated file',()=>{
  const dir=temp(),args=['--project',dir],p=path.join(dir,'.agents/skills/vessel/vessel.install.json');
  cli(args);const state=JSON.parse(read(p));state.docs.push('../something');
  put(p,JSON.stringify(state));const prev=snapshot(dir);
  cli(['disconnect',...args],1);assert.deepEqual(prev,snapshot(dir));
});
