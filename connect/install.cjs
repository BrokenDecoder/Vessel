// Host integration only. All workflow content comes from the pre-checked Blood catalog.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {createHash,randomBytes}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const win=process.platform==='win32';
const builtins=['codex','claude','opencode','gemini','copilot','antigravity'];
const projectFiles={
  agents:'AGENTS.md',codex:'AGENTS.md',opencode:'AGENTS.md',windsurf:'AGENTS.md',kiro:'AGENTS.md',antigravity:'AGENTS.md',
  claude:'CLAUDE.md',gemini:'GEMINI.md',copilot:'.github/copilot-instructions.md',
  cursor:'.cursor/rules/vessel.mdc',cline:'.clinerules/vessel.md',roo:'.roo/rules/vessel.md'
};
const err=message=>{throw Error(message)};
const ok=(condition,message)=>{if(!condition)err(message)};
const listNames=(s,names)=>{
  if(s==='all')return [...names];
  const list=s.split(',');
  ok(list.length&&list.every(id=>names.includes(id)),'Choose from '+names.join(', '));
  return [...new Set(list)];
};
function detected(id,home) {
  // Discovery only inspects file types. It never runs executables found in PATH.
  const dirs=(process.env.PATH||'').split(path.delimiter).map(s=>s.replace(/^"(.*)"$/,'$1'));
  const command=id==='antigravity'?'agy':id;
  if(id==='antigravity')dirs.push(path.join(home,'.gemini','bin'));
  return dirs.filter(d=>path.isAbsolute(d)).some(dir=>(win?['.exe','.cmd','.ps1','.bat']:['']).some(ext=>{
    try {const s=fs.statSync(path.join(dir,command+ext));return s.isFile()&&(win||!!(s.mode&0o111))}
    catch {return false}
  }));
}
const safeName=name=>typeof name==='string'&&name!==''&&!/[\x00-\x1f\x7f]/.test(name);
function rootPath(value) {
  ok(safeName(value),'Expected a folder path');
  if(win)ok(!/^[/\\]{2}|^[a-z]:(?![\\/])/i.test(value),'Use a local absolute or relative directory');
  const root=path.resolve(value);
  ok(root!==path.parse(root).root,'Select a directory below the filesystem root');
  const st=fs.lstatSync(root);
  ok(st.isDirectory()&&!st.isSymbolicLink(),'Choose an existing, non-linked directory: '+root);
  return fs.realpathSync.native(root);
}
function fileAt(root,rel) {
  ok(/^[.\w/-]+$/.test(rel)&&rel.split('/').every(s=>s&&s!=='.'&&s!=='..'),'Invalid install path');
  return path.join(root,rel);
}
function stat(file) {
  try{return fs.lstatSync(file)}
  catch(e){if(e.code==='ENOENT')return null;throw e}
}
function parents(root,file,create) {
  const parts=path.relative(root,path.dirname(file)).split(path.sep).filter(Boolean);
  ok(!parts.includes('..'),'Path leaves installation directory');
  let dir=root;
  for(const name of parts) {
    dir=path.join(dir,name);
    let s=stat(dir);
    if(!s&&create) {
      fs.mkdirSync(dir,{mode:0o700});
      create.push(dir);
      s=stat(dir);
    }
    if(!s)return false;
    ok(!s.isSymbolicLink()&&s.isDirectory(),'Expected a non-linked directory: '+dir);
  }
  return true;
}
function inspect(root,rel) {
  const file=fileAt(root,rel);
  if(!parents(root,file,null))return {file,rel,root,bytes:null};
  const s=stat(file);
  if(!s)return {file,rel,root,bytes:null};
  ok(s.isFile()&&!s.isSymbolicLink()&&s.nlink===1,'Refusing a linked or special file: '+file);
  ok(s.size<=4*1024*1024,'Instruction file over 4 MiB: '+file);
  const bytes=fs.readFileSync(file);
  return {file,rel,root,bytes,mode:s.mode&0o777};
}
function utf8({bytes,file}) {
  const s=bytes?.toString('utf8')??'';
  ok(!bytes||(!s.includes('\0')&&Buffer.from(s).equals(bytes)),'Preserve non-UTF-8 file manually: '+file);
  return s;
}
const same=(a,b)=>a===null||b===null?a===b:a.equals(b);
const fmt=raw=>Buffer.isBuffer(raw)||raw===null?raw:Buffer.from(raw);
const start='<!-- BEGIN VESSEL BLOOD';
const end='<!-- END VESSEL BLOOD -->';
// Mark only the added span, including the separator. Preserve BOM, CRLF and later user additions.
function mergeRule(file,body,remove) {
  const s=utf8(file),pos=s.indexOf(start);
  const markerError='Vessel rule block changed or duplicated. Review '+file.file;
  if(pos<0) {
    ok(!s.includes(end),markerError);
    if(remove)return file.bytes;
    const nl=s.includes('\r\n')?'\r\n':'\n';
    const pad=s.length===0||s==='\uFEFF'?0:s.endsWith('\n')?1:2;
    return Buffer.from(s+nl.repeat(pad)+block(body,nl,file.bytes===null?'new':'keep',pad));
  }
  ok(s.lastIndexOf(start)===pos&&s.indexOf(end)>pos&&s.indexOf(end)===s.lastIndexOf(end),markerError);
  const m=/^<!-- BEGIN VESSEL BLOOD v1 (keep|new) ([012]) ([a-f0-9]{64}) -->(\r?\n)([\s\S]*?)\r?\n<!-- END VESSEL BLOOD -->(?:\r?\n|$)/.exec(s.slice(pos));
  ok(m,markerError);
  const [,owned,pad,sha,nl,text]=m;
  const prefix=nl.repeat(+pad),before=s.slice(0,pos),after=s.slice(pos+m[0].length);
  ok(before.endsWith(prefix)&&hash(owned+pad+'\n'+text.replace(/\r\n/g,'\n'))===sha,markerError);
  if(remove) {
    const kept=before.slice(0,before.length-prefix.length);
    const restored=kept+(kept&&after&&!kept.endsWith('\n')&&!after.startsWith('\n')?nl:'')+after;
    return owned==='new'&&!restored.length?null:Buffer.from(restored);
  }
  if(text.replace(/\r\n/g,'\n')===body)return file.bytes;
  return Buffer.from(before+block(body,nl,owned,+pad)+after);
}
function block(body,nl,owned,pad) {
  return start+' v1 '+owned+' '+pad+' '+hash(owned+pad+'\n'+body)+' -->'+nl+body.replace(/\n/g,nl)+nl+end+nl;
}
function userUnit(id,home,override) {
  const env=override?{}:process.env;
  const base={
    codex:env.CODEX_HOME||path.join(home,'.codex'),
    claude:env.CLAUDE_CONFIG_DIR||path.join(home,'.claude'),
    opencode:path.join(env.XDG_CONFIG_HOME||path.join(home,'.config'),'opencode'),
    copilot:env.COPILOT_HOME||path.join(home,'.copilot'),gemini:path.join(home,'.gemini'),
    antigravity:path.join(home,'.gemini','config')
  }[id];
  ok(safeName(base)&&path.isAbsolute(base),'Expected an absolute '+id+' configuration directory');
  const rel=path.relative(home,base);
  const inHome=rel&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)&&/^[.\w/\\-]+$/.test(rel);
  const root=inHome?home:rootPath(base);
  const dir=inHome?rel.split(path.sep).join('/')+'/':'';
  ok(root!==home||dir,'Select a dedicated configuration directory for '+id);
  const overrideDoc=id==='codex'?inspect(root,dir+'AGENTS.override.md'):null;
  const filename={
    codex:overrideDoc&&utf8(overrideDoc).trim()?'AGENTS.override.md':'AGENTS.md',
    claude:'rules/vessel.md',opencode:'AGENTS.md',gemini:'GEMINI.md',copilot:'copilot-instructions.md',
    antigravity:'rules/vessel.md'
  }[id];
  // Codex can omit late names from its startup list in a large skill library.
  const prefix=dir+'skills/'+(id==='codex'?'blood-vessel':'vessel');
  const homeAlias='~/'+prefix;
  const location=inHome?homeAlias:path.join(root,prefix).split(path.sep).join('/');
  ok(!/[<>\x60]/.test(location),'Unsupported characters in configuration directory');
  return {id,root,prefix,location,options:[id],rules:{[id]:dir+filename}};
}
function projectUnit(dir,agents) {
  const root=rootPath(dir),prefix='.agents/skills/vessel';
  const rules={...projectFiles};
  if(utf8(inspect(root,'AGENTS.override.md')).trim())rules.codex='AGENTS.override.md';
  return {id:'project',root,prefix,location:prefix,options:agents?listNames(agents,Object.keys(rules)):null,rules};
}
const receiptName=unit=>unit.prefix+'/vessel.install.json';
function units(opts) {
  if(opts.project)return [projectUnit(opts.project,opts.agents)];
  const home=rootPath(opts.home||os.homedir());
  let wanted;
  if(opts.agents&&opts.agents!=='auto')wanted=listNames(opts.agents,builtins);
  else wanted=builtins.filter(id=>{
    if(detected(id,home))return true;
    const unit=userUnit(id,home,opts.home);
    return inspect(unit.root,receiptName(unit)).bytes!==null;
  });
  ok(wanted.length,'No supported CLI detected. Select --agents '+builtins.join(',')+' or use --project DIR.');
  return wanted.map(id=>userUnit(id,home,opts.home));
}
// Git can check a shared project out with either line ending. Only accept
// whole-file conversion. Keep existing receipts and never rewrite a clean checkout.
function otherLineEnding(file) {
  const s=utf8(file);
  if(!s.includes('\n')||/\r(?!\n)/.test(s))return null;
  if(!s.includes('\r'))return Buffer.from(s.replace(/\n/g,'\r\n'));
  if(!s.replace(/\r\n/g,'').includes('\n'))return Buffer.from(s.replace(/\r\n/g,'\n'));
  return null;
}
function makePlan(unit,action) {
  const {root,id,prefix,location,rules}=unit;
  const receipt=inspect(root,receiptName(unit));
  const previous=receipt.bytes===null?null:JSON.parse(utf8(receipt));
  const remove=action==='disconnect';
  const absent=receipt.bytes===null;
  const bad='Unrecognized Vessel receipt: '+receipt.file;
  if(!absent) {
    ok(previous?.format===1&&previous.host===id&&Array.isArray(previous.clients)&&previous.clients.length&&
       previous.clients.every(c=>Object.hasOwn(rules,c))&&previous.hashes&&typeof previous.hashes==='object'&&
       Array.isArray(previous.docs)&&previous.docs.every(r=>typeof r==='string'),bad);
  }
  const prior=previous?.clients||[];
  const requested=unit.options||(prior.length?prior:Object.keys(rules));
  const clients=(remove?prior.filter(c=>!requested.includes(c)):[...new Set([...prior,...requested])]).sort();
  const docs=[...new Set(clients.map(c=>rules[c]))].sort();
  const shared=new Set(['AGENTS.md','AGENTS.override.md','GEMINI.md','CLAUDE.md','copilot-instructions.md']);
  const allowed=new Set(Object.values(rules));
  if(id==='project'||id==='codex'){
    const folder=id==='project'?'':prefix.slice(0,-'skills/blood-vessel'.length);
    allowed.add(folder+'AGENTS.md');allowed.add(folder+'AGENTS.override.md');
  }
  ok((previous?.docs||[]).every(d=>allowed.has(d)),bad);
  const hashes={},changes=[],tracked=new Set(),notes=[];
  function queue(file,next,generated=false) {
    const bytes=fmt(next);
    if(same(file.bytes,bytes))return;
    if(generated&&id==='project'&&bytes!==null&&file.bytes!==null&&same(bytes,otherLineEnding(file)))return;
    changes.push({...file,next:bytes});
  }
  function exclusive(name,value) {
    tracked.add(name);
    const current=inspect(root,name),old=previous?.hashes?.[name];
    if(current.bytes!==null) {
      const exact=old===hash(current.bytes);
      const converted=!exact&&id==='project'&&old?otherLineEnding(current):null;
      ok(exact||(converted&&old===hash(converted)),'Existing or edited file preserved: '+current.file);
    }
    if(value!==null)hashes[name]=hash(value);
    queue(current,value,true);
  }
  if(absent&&remove)return {id,root,clients:[],docs:[],changes,notes,absent};
  const skillName=path.basename(prefix);
  const body=catalog.rule.replace('Use the vessel skill','Use the '+skillName+' skill')
    .replace('@SKILL@',()=>location);
  for(const name of [...new Set([...docs,...(previous?.docs||[])])]) {
    const removing=!docs.includes(name);
    if(shared.has(path.basename(name))) {
      const doc=inspect(root,name);
      if(!removing&&id==='project'&&doc.bytes?.length+Buffer.byteLength(body)+200>32768)
        notes.push(name+' may exceed the project instruction budget. Check the host prompt.');
      if(!removing&&doc.bytes===null&&name==='AGENTS.md'&&id==='project'&&inspect(root,'CLAUDE.md').bytes!==null)
        notes.push('OpenCode will prefer the new AGENTS.md to CLAUDE.md. Keep common guidance in AGENTS.md.');
      if(!removing&&id==='opencode'&&doc.bytes===null&&prefix.startsWith('.config/')&&inspect(root,'.claude/CLAUDE.md').bytes!==null)
        notes.push('OpenCode will prefer its new AGENTS.md to the previous Claude fallback.');
      queue(doc,mergeRule(doc,body,removing));
    } else {
      const front=id==='antigravity'?'---\ntrigger: always_on\ndescription: Use the Vessel skill for Blood programming or ports to Blood.\n---\n\n':
        name.endsWith('.mdc')?'---\ndescription: Vessel workflows for Blood\nalwaysApply: true\n---\n\n':'';
      exclusive(name,removing?null:front+body+'\n');
    }
  }
  for(const [name,content] of Object.entries(catalog.portable)){
    const text=name==='SKILL.md'?content.replace(/^name: vessel$/m,'name: '+skillName):
      name==='agents/openai.yaml'?content.replace('$vessel ',()=>'$'+skillName+' '):content;
    exclusive(prefix+'/'+name,clients.length?text:null);
  }
  for(const file of Object.keys(previous?.hashes||{}))ok(tracked.has(file),bad);
  queue(receipt,clients.length?JSON.stringify({format:1,host:id,clients,docs,hashes},null,2)+'\n':null,true);
  return {id,root,prefix,clients,docs,changes,notes,absent};
}
// Writes use a sibling temporary file. A second read prevents overwriting changed instructions.
function applyFile(file,next,created) {
  const {root,rel,mode}=file;
  const dest=file.file;
  if(next!==null)parents(root,dest,created);
  const verify=()=>ok(same(inspect(root,rel).bytes,file.bytes),'File changed during install: '+dest);
  if(next===null){verify();fs.unlinkSync(dest);return}
  const temp=path.join(path.dirname(dest),'.vessel-'+randomBytes(12).toString('hex')+'.tmp');
  const fd=fs.openSync(temp,'wx',mode??0o600);
  try {
    try{fs.writeFileSync(fd,next);if(mode!==undefined&&!win)fs.fchmodSync(fd,mode);fs.fsyncSync(fd)}
    finally{fs.closeSync(fd)}
    verify();
    if(file.bytes===null) {
      fs.linkSync(temp,dest);
      fs.unlinkSync(temp);
    } else fs.renameSync(temp,dest);
  } finally {try{fs.unlinkSync(temp)}catch(e){if(e.code!=='ENOENT')throw e}}
}
function commit(plans) {
  const all=plans.flatMap(plan=>plan.changes);
  const distinct=new Set(all.map(c=>win?c.file.toLowerCase():c.file));
  ok(distinct.size===all.length,'Two selected hosts refer to the same file');
  const done=[],created=[];
  try {
    for(const file of all) {
      applyFile(file,file.next,created);
      done.push(file);
      ok(same(inspect(file.root,file.rel).bytes,file.next),'Write check failed: '+file.file);
    }
  } catch(e) {
    const failed=[];
    for(const file of done.reverse()) {
      try{applyFile({...file,bytes:file.next},file.bytes,[])}
      catch {failed.push(file.file)}
    }
    for(const dir of created.reverse()){try{fs.rmdirSync(dir)}catch{}}
    err(e.message+(failed.length?'\nReview concurrent changes at '+failed.join(', '):'\nRolled back this run.'));
  }
  // Never recursively remove a user directory. Remove empty skill subdirectories only.
  for(const plan of plans)if(plan.prefix&&!plan.clients.length&&plan.changes.length) {
    for(const part of ['/references','/agents','']){
      const dir=fileAt(plan.root,plan.prefix+part);
      try{if(parents(plan.root,dir,null)&&stat(dir)?.isDirectory())fs.rmdirSync(dir)}catch{}
    }
  }
}
function manage(opts) {
  const plans=units(opts).map(unit=>makePlan(unit,opts.action));
  const preview=opts.dry||opts.action==='status';
  if(!preview)commit(plans);
  const result=plans.map(plan=>{
    const count=plan.changes.length;
    const state=opts.action==='status'?(plan.absent?'missing':count?'outdated':'ready'):
      opts.dry?(count?'pending':'unchanged'):count?(plan.clients.length?'connected':'disconnected'):'unchanged';
    return {host:plan.id,state,root:plan.root,clients:plan.clients,instructions:plan.docs,changes:plan.changes.map(c=>c.rel),notes:plan.notes};
  });
  if(opts.action==='status'&&result.some(row=>row.state!=='ready'))process.exitCode=2;
  if(opts.json)console.log(JSON.stringify(result,null,2));
  else {
    console.log('\n  Vessel   /   Blood workflows\n');
    for(const row of result) {
      console.log('  '+row.host.padEnd(14)+row.state+'  •  '+row.changes.length+' file changes');
      for(const name of row.instructions)console.log('                '+path.join(row.root,name));
      if(opts.dry)for(const name of row.changes)console.log('              > '+name);
      for(const note of row.notes)console.log('              '+note);
    }
    console.log(preview?'\n  Inspection only. No files changed.':
      opts.action==='disconnect'?'\n  Start a fresh session for the change to take effect.':
      '\n  Start a new chat. Ask a Blood question in plain language.\n  No server, API key or model launch is required.');
  }
}
