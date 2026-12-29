/** Offline line-protocol client. No package manager, network, tools or model required. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {readFileSync}=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const exe=process.env.VESSEL_TEST_EXE;
const cli=exe?[path.resolve(exe)]:[process.execPath,path.join(root,'vessel-connect.cjs')];
const launch=(args,input='')=>{
  const r=spawnSync(cli[0],[...cli.slice(1),...args],{input,encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024,windowsHide:true});
  assert.equal(r.status,0,r.stderr||r.error?.message);assert.equal(r.stderr,'');
  return r.stdout;
};
const rpc=(method,id,params={})=>({jsonrpc:'2.0',id,method,params});
const init=rpc('initialize',0,{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}});
const notify=rpc('notifications/initialized');
const request=(id,args,name='vessel_guide')=>rpc('tools/call',id,{name,arguments:args});
const exchange=messages=>launch(['mcp'],messages.map(m=>typeof m==='string'?m:JSON.stringify(m)).join('\r\n')).trim().split(/\r?\n/).map(s=>JSON.parse(s));
const get=name=>readFileSync(path.join(root,name),'utf8');
const plans=JSON.parse(get('workflows/plans.json'));
test('the client configuration launches the exact same local server without a shell',()=>{
  const {vessel}=JSON.parse(launch(['mcp-config'])).mcpServers;
  assert.equal(path.normalize(vessel.command),path.normalize(cli[0]));
  assert.deepEqual(vessel.args,[...cli.slice(1),'mcp']);
});
test('the handshake lists only read-only tools, resources and a prompt',()=>{
  const [start,tools,res,prompts,ping]=exchange([init,notify,rpc('tools/list','tools'),rpc('resources/list',2),rpc('prompts/list',3),rpc('ping',4)]);
  assert.equal(start.id,0);
  assert.equal(start.result.protocolVersion,'2025-11-25');
  assert.match(start.result.instructions,/Blood/);
  assert.deepEqual(Object.keys(start.result.capabilities).sort(),['prompts','resources','tools']);
  assert.deepEqual(tools.result.tools.map(t=>t.name),['vessel_guide','vessel_plan']);
  assert(tools.result.tools.every(t=>t.annotations.readOnlyHint&&!t.annotations.destructiveHint&&!t.annotations.openWorldHint&&!t.inputSchema.additionalProperties));
  assert.equal(res.result.resources[0].uri,'vessel://blood/guide');
  assert.equal(prompts.result.prompts[0].name,'vessel');
  assert.deepEqual(ping.result,{});
});
test('all 97 stage choices and 24 full workflows agree with the Blood plan and selected guidance',()=>{
  const cases=[];
  for(const [flow,roles] of Object.entries(plans))for(const target of ['windows','macos','linux']){
    const plan=target==='windows'?roles.windows:roles.default;
    cases.push({flow,target,plan});
    plan.forEach((role,i)=>cases.push({flow,target,plan,role,stage:i+1}));
  }
  const rows=exchange([init,notify,...cases.map(({flow,target,stage},i)=>request(i+1,{workflow:flow,target,stage}))]).slice(1);
  assert.equal(rows.length,121);
  for(const [i,row] of rows.entries()){
    const {flow,stage,role,target,plan}=cases[i];
    assert.equal(row.id,i+1);
    assert(!row.result.isError);
    const msg=row.result.content[0].text;
    for(const part of ['contracts','verification'])assert(msg.includes(get('rules/blood/'+part+'.md').trim().replace(/\r\n/g,'\n')));
    assert.equal(msg.includes('# Port acceptance'),['port','native','optimize'].includes(flow));
    assert.equal(msg.includes('# Windows host behavior'),target==='windows');
    const active=[...msg.matchAll(/^## Stage ([0-9]) • ([a-z-]+)$/gm)].map(m=>[+m[1],m[2]]);
    assert.deepEqual(active,stage?[[stage,role]]:plan.map((role,n)=>[n+1,role]));
    for(const [,name] of active)assert(msg.includes(get('agents/'+name+'.md').trim().replace(/\r\n/g,'\n').split('---\n').at(-1)));
  }
});
test('plan, prompt, text client and the self-contained resource agree',()=>{
  const args={workflow:'port',target:'windows',stage:4};
  const [intro,guide,plan,prompt,resource]=exchange([init,notify,request(1,args),
    request(2,{workflow:'review',target:'linux'},'vessel_plan'),
    rpc('prompts/get',3,{name:'vessel',arguments:{...args,stage:'4'}}),
    rpc('resources/read',4,{uri:'vessel://blood/guide'})]);
  const text=guide.result.content[0].text;
  assert.equal(text,prompt.result.messages[0].content.text);
  assert.equal(text,launch(['prompt','port','windows','4']).trim());
  assert(!plan.result.content[0].text.includes('# Blood contracts'));
  const all=resource.result.contents[0].text;
  assert.equal(all,launch(['prompt']));
  assert.equal(get('Vessel.md'),all,'Standalone Markdown must match the MCP resource byte for byte');
  const embedded=get('guide.html').match(/<script id="data" type="application\/json">([\s\S]+?)<\/script>/);
  assert.equal(JSON.parse(embedded[1]).attachment,all,'Offline download must match the MCP resource');
  assert.equal((all.match(/^# Workflow • /gm)||[]).length,8);
  assert.equal((all.match(/^# Role • /gm)||[]).length,17);
  assert(!all.includes('references/'));
});
test('unknown names, missing keys, path arguments and out-of-range stages do not select files',()=>{
  const a={workflow:'port',target:'linux'};
  const cases=[null,[],{}, {...a,extra:true},{...a,path:'AGENTS.md'},{...a,workflow:'toString'},{...a,target:'Windows'},
    ...[6,1.5,-2,0,null,'2',false,{}].map(stage=>({...a,stage}))];
  const rows=exchange([init,...cases.map((args,i)=>request(i+1,args)),request(17,a,'connect'),
    rpc('resources/read',18,{uri:'file:///AGENTS.md'}),rpc('prompts/get',19,{name:'vessel',arguments:{...a,stage:'1a'}}),
    rpc('unknown',20),request(21,a)]).slice(1);
  for(const row of rows.slice(0,cases.length))assert(row.result.isError);
  // MCP resources/read uses -32002 for a resource that does not exist.
  assert.deepEqual(rows.slice(cases.length,-1).map(r=>r.error.code),[-32602,-32002,-32602,-32601]);
  assert(!rows.at(-1).result.isError);
});
test('bad framing, large lines and malformed requests are bounded without dropping the next ID',()=>{
  const rows=exchange([rpc('tools/list',1),'bad',init,'',notify,'x'.repeat(70000),null,[],rpc('ping','ok')]);
  assert.deepEqual(rows.map(r=>r.error?.code),[-32002,-32700,undefined,-32600,-32600,-32600,undefined]);
  assert.equal(rows.at(-1).id,'ok');
});
