#!/usr/bin/env node
// Serves the AI Water Tracker game on this computer only (127.0.0.1) and feeds it your Claude Code and Codex use.
//   node server.js --open   start it if needed, then open it in your browser
//   node server.js --serve  run the server in the foreground
//   node server.js --hook   (Claude Code start) open it quietly, only if "Keep the stream link ready" is on
const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');
const major=+process.versions.node.split('.')[0];
if(major<18){console.log(`AI Water Tracker needs Node.js 18 or newer; this is ${process.version}.`);process.exit(1)}
const S=require('./scan.js'),SC=require('./shortcut.js');
const APP=path.join(__dirname,'..','app'),PORTS=[47321,47322,47323,47324],IDLE=30*60e3;
const TYPES={'.html':'text/html; charset=utf-8','.wav':'audio/wav','.js':'text/javascript','.png':'image/png'};
const hello=port=>new Promise(r=>{const q=http.get({host:'127.0.0.1',port,path:'/api/hello',timeout:800},res=>{let b='';res.on('data',d=>b+=d).on('end',()=>r(b.includes('"ai-water-tracker"')))});q.on('error',()=>r(false)).on('timeout',()=>{q.destroy();r(false)})});
// "Keep the stream link ready", off unless the user turns it on in the page
const keepOn=()=>!!S.load('settings.json',{}).keep;
function serve(){
 const seen=new Map();let lastPoll=Date.now(),port=0,lastTick=0,info={files:0,src:{}};
 // what each reply used, numbered, so every open page (the game and a stream widget) gets every reply once
 const feed=S.load('feed.json',{seq:0,b:[]});if(!Array.isArray(feed.b)||!(feed.seq>=0)){feed.seq=0;feed.b=[]}
 const tick=()=>{lastTick=Date.now();let a;try{a=S.collect('page.json',seen)}catch(e){return}info={files:a.files||0,src:a.src||{}};
  if(a.calls||a.prompts||a.end||S.C.tokOf(a.u)>0){feed.seq++;feed.b.push([feed.seq,{u:a.u,prompts:a.prompts,calls:a.calls,xp:a.xp||0,end:a.end||0,xc:a.xc||0,xe:a.xe||0}]);if(feed.b.length>3000)feed.b.splice(0,feed.b.length-3000);try{S.store('feed.json',feed)}catch(e){}}};
 const srv=http.createServer((req,res)=>{
  const host=String(req.headers.host||'');
  if(host!==`127.0.0.1:${port}`&&host!==`localhost:${port}`){res.writeHead(403).end();return}// no DNS rebinding
  if(req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403).end();return}// other websites can't read or drain the feed
  const u=new URL(req.url,'http://x'),h={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  if(u.pathname==='/api/hello'){res.writeHead(200,{...h,'Content-Type':'application/json'}).end('{"app":"ai-water-tracker"}');return}
  if(u.pathname==='/api/poll'){
   lastPoll=Date.now();if(Date.now()-lastTick>1000)tick();
   const since=parseInt(u.searchParams.get('since'),10),a={u:S.C.zero(),prompts:0,calls:0,xp:0,end:0,xc:0,xe:0};
   if(since>=0&&since<=feed.seq)for(const[n,b]of feed.b)if(n>since)S.C.add(a,b);// a page new to this list starts from now
   res.writeHead(200,{...h,'Content-Type':'application/json'}).end(JSON.stringify({...a,seq:feed.seq,files:info.files,src:info.src}));return;
  }
  if(u.pathname==='/api/settings'){
   if(req.method==='GET'){res.writeHead(200,{...h,'Content-Type':'application/json'}).end(JSON.stringify({keep:keepOn(),line:S.load('settings.json',{}).line!==false,icon:SC.has()}));return}
   if(req.method!=='POST'||req.headers['x-awt']!=='1'||!/^application\/json/.test(String(req.headers['content-type']||''))){res.writeHead(400,h).end();return}
   let b='';req.on('data',d=>{b+=d;if(b.length>1e4)req.destroy()});
   req.on('end',()=>{try{const j=JSON.parse(b),o=S.load('settings.json',{});for(const k of['keep','line'])if(typeof j[k]==='boolean')o[k]=j[k];S.store('settings.json',o);res.writeHead(204,h).end()}catch(e){res.writeHead(400,h).end()}});
   return;
  }
  // the optional desktop icon: {on:true} makes it, {on:false} removes it
  if(u.pathname==='/api/icon'){
   if(req.method!=='POST'||req.headers['x-awt']!=='1'||!/^application\/json/.test(String(req.headers['content-type']||''))){res.writeHead(400,h).end();return}
   let b='';req.on('data',d=>{b+=d;if(b.length>1e3)req.destroy()});
   req.on('end',()=>{let j;try{j=JSON.parse(b)}catch(e){res.writeHead(400,h).end();return}
    let r;try{r=j.on?SC.make():SC.remove();r.ok=true}catch(e){r={ok:false}}
    r.icon=SC.has();res.writeHead(200,{...h,'Content-Type':'application/json'}).end(JSON.stringify({ok:r.ok,icon:r.icon,where:j.on&&r.ok?where():''}))});
   return;
  }
  // the page keeps a copy of its progress here, because it can open on a different port next time and each port has its own storage
  if(u.pathname==='/api/load'){res.writeHead(200,{...h,'Content-Type':'application/json'}).end(JSON.stringify(S.load('progress.json',{})));return}
  if(u.pathname==='/api/save'){
   if(req.method!=='POST'||req.headers['x-awt']!=='1'||!/^application\/json/.test(String(req.headers['content-type']||''))){res.writeHead(400,h).end();return}
   let b='',big=false;req.on('data',d=>{b+=d;if(b.length>1e6){big=true;req.destroy()}});
   req.on('end',()=>{if(big)return;try{const j=JSON.parse(b);if(!j||typeof j.S!=='object')throw 0;const old=S.load('progress.json',{});
     if(!(old.S&&old.S.at>(j.S.at||0)))S.store('progress.json',{S:j.S,LD:j.LD&&{day:j.LD.day}});res.writeHead(204,h).end()}catch(e){res.writeHead(400,h).end()}});
   return;
  }
  let rel=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1));
  if(!/^(index\.html|audio\/[a-z0-9_]+\.wav)$/.test(rel)){res.writeHead(404,h).end('Not found');return}
  fs.readFile(path.join(APP,rel),(e,b)=>{if(e){res.writeHead(404,h).end('Not found');return}res.writeHead(200,{...h,'Content-Type':TYPES[path.extname(rel)]||'application/octet-stream'}).end(b)});
 });
 let i=0;const tryPort=()=>{port=PORTS[i];srv.listen(port,'127.0.0.1')};
 srv.on('error',e=>{if(e.code==='EADDRINUSE'&&++i<PORTS.length)tryPort();else{console.error('AI Water Tracker could not start: '+e.message);process.exit(1)}});
 srv.on('listening',()=>{console.log(`AI Water Tracker is running at http://127.0.0.1:${port}/`);tick()});// first run ever: start counting from now
 tryPort();
 setInterval(()=>{if(!keepOn()&&Date.now()-lastPoll>IDLE)process.exit(0)},60e3).unref();// closes when nothing has shown it for 30 minutes, unless the stream link is kept ready
}
function openUrl(url){
 const c=process.platform==='darwin'?['open',[url]]:process.platform==='win32'?['cmd',['/c','start','',url]]:['xdg-open',[url]];
 try{const k=cp.spawn(c[0],c[1],{stdio:'ignore',detached:true});k.on('error',()=>console.log('Open it in your browser: '+url));k.unref()}catch(e){}
}
// where the icon went, in words for the page and the command line
function where(){return process.platform==='win32'?'on your desktop':process.platform==='darwin'?'in your Applications folder'+((S.load('settings.json',{}).icon||[]).length>1?' and on your desktop':''):'in your apps menu'+((S.load('settings.json',{}).icon||[]).length>1?' and on your desktop':'')}
async function open(){
 SC.refresh();
 for(const p of PORTS)if(await hello(p)){const url=`http://127.0.0.1:${p}/`;if(!process.argv.includes('--no-browser'))openUrl(url);console.log(`AI Water Tracker is already running. Opened ${url}`);return}
 const child=cp.spawn(process.execPath,[__filename,'--serve'],{detached:true,stdio:'ignore',windowsHide:true});child.unref();
 for(let k=0;k<40;k++){await new Promise(r=>setTimeout(r,150));for(const p of PORTS)if(await hello(p)){const url=`http://127.0.0.1:${p}/`;if(!process.argv.includes('--no-browser'))openUrl(url);console.log(`AI Water Tracker opened at ${url} It counts your Claude Code use from now on, and closes by itself 30 minutes after nothing is showing it.`);return}}
 console.log('AI Water Tracker could not start its page on this computer.');process.exitCode=1;
}
// when Claude Code starts: open the tracker quietly, but only if the user turned on "Keep the stream link ready"
async function hook(){
 SC.refresh();
 if(!keepOn())return;
 for(const p of PORTS)if(await hello(p))return;
 cp.spawn(process.execPath,[__filename,'--serve'],{detached:true,stdio:'ignore',windowsHide:true}).unref();
}
if(process.argv.includes('--icon')){try{SC.make();console.log('Added the AI Water Tracker icon '+where()+'. Click it any time to open the tracker.')}catch(e){console.log('Could not add the desktop icon on this computer.');process.exitCode=1}}
else if(process.argv.includes('--no-icon')){const r=SC.remove();console.log(r.gone.length?'Removed the AI Water Tracker desktop icon.':'There was no AI Water Tracker desktop icon to remove.')}
else if(process.argv.includes('--serve'))serve();else if(process.argv.includes('--hook'))hook().catch(()=>{});else open();
