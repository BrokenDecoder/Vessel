function usage(){
  console.log([
    'Vessel • connect Blood workflows to a coding assistant',
    '',
    '  vessel-connect                       Connect installed CLIs for this user',
    '  vessel-connect connect --dry-run     Preview every proposed change',
    '  vessel-connect status                Inspect the current connection',
    '  vessel-connect disconnect            Remove only owned files and blocks',
    '  vessel-connect --project DIR         Install in one existing project instead',
    '  Drag a folder onto the Windows executable for the same project setup.',
    '  vessel-connect --agents claude,codex Select one or more hosts',
    '  vessel-connect mcp                   Serve read-only MCP over stdio',
    '  vessel-connect mcp-config            Print a stdio client entry',
    '  vessel-connect prompt                Print standalone instructions',
    '  vessel-connect prompt port windows 1 Print a workflow, optionally one stage',
    '',
    'Personal hosts: '+builtins.join(', '),
    'Project hosts: '+Object.keys(projectFiles).join(', '),
    'Management flags: --json, --home DIR, --project DIR, --agents LIST, --dry-run.',
    'A custom home ignores host path overrides. A project uses one shared skill.',
    'Status exits 2 on missing or outdated files. Errors exit 1.'
  ].join('\n'));
}
function options(args) {
  const action=args[0]&&!args[0].startsWith('--')?args.shift():'connect';
  ok(['connect','disconnect','status'].includes(action),'Unknown command. Use --help.');
  const opts={action};
  while(args.length){
    const flag=args.shift();
    ok(['--agents','--home','--project','--dry-run','--json'].includes(flag),'Unknown option. Use --help.');
    const key=flag==='--dry-run'?'dry':flag.slice(2);
    ok(!Object.hasOwn(opts,key),'Duplicate '+flag);
    if(['json','dry'].includes(key))opts[key]=true;
    else{
      const value=args.shift();
      ok(safeName(value)&&value.trim()&&!value.startsWith('--'),'Missing value for '+flag);
      opts[key]=value;
    }
  }
  ok(!(opts.home&&opts.project),'Choose --project or --home');
  return opts;
}
const single=Number(process.versions.node.split('.')[0])>=20&&require('node:sea').isSea();
async function main(argv) {
  if(argv.length===1&&['--help','-h','help'].includes(argv[0]))return usage();
  if(single&&argv.length===1&&argv[0]==='--node-license')return process.stdout.write(require('node:sea').getAsset('node-license','utf8'));
  if(single&&argv.length===1&&path.isAbsolute(argv[0])&&stat(argv[0])?.isDirectory())
    return manage({action:'connect',project:argv[0],agents:'all'});
  if(argv.length===1&&argv[0]==='mcp')return serve(process.stdin,process.stdout);
  if(argv.length===1&&argv[0]==='mcp-config'){
    const args=single?['mcp']:[path.resolve(process.argv[1]),'mcp'];
    return console.log(JSON.stringify({mcpServers:{vessel:{command:process.execPath,args}}},null,2));
  }
  if(argv[0]==='prompt'){
    if(argv.length===1)return process.stdout.write(universal());
    ok([3,4].includes(argv.length)&&(!argv[3]||/^[1-6]$/.test(argv[3])),'Use prompt WORKFLOW TARGET [STAGE]');
    return console.log(render(argv[1],argv[2],argv.length===4?Number(argv[3]):undefined));
  }
  manage(options([...argv]));
}
const argv=process.argv.slice(2);
main(argv).catch(e=>{
  process.exitCode=1;
  console.error('Vessel: '+String(e.message).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,' '));
}).finally(()=>{
  if(single&&(!argv.length||(argv.length===1&&path.isAbsolute(argv[0])))&&process.stdin.isTTY&&process.stdout.isTTY) {
    process.stdout.write('\n  Press Enter to close.');
    process.stdin.once('data',()=>process.stdin.pause());
  }
});
