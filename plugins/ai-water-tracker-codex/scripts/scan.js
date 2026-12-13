// Finds Claude Code and Codex session logs on this computer and reads what was added since last time.
// Only token counts are kept. Nothing is sent anywhere.
const fs=require('fs'),path=require('path'),os=require('os');
const C=require('./core.js');
const DIR=process.env.AI_WATER_TRACKER_HOME||path.join(os.homedir(),'.ai-water-tracker');
function roots(){
 const h=os.homedir(),r=[];
 const cfg=process.env.CLAUDE_CONFIG_DIR;if(cfg)r.push([path.join(cfg,'projects'),3]);
 r.push([path.join(h,'.claude','projects'),3]);
 const cx=process.env.CODEX_HOME||path.join(h,'.codex');r.push([path.join(cx,'sessions'),4],[path.join(cx,'archived_sessions'),4]);
 return r;
}
function walk(dir,depth,out){
 let es;try{es=fs.readdirSync(dir,{withFileTypes:true})}catch(e){return}
 for(const e of es){const p=path.join(dir,e.name);if(e.isDirectory()&&depth>0&&e.name!=='node_modules')walk(p,depth-1,out);else if(e.isFile()&&e.name.endsWith('.jsonl'))out.push(p)}
}
function load(name,def){try{return JSON.parse(fs.readFileSync(path.join(DIR,name),'utf8'))}catch(e){return def}}
function store(name,obj){fs.mkdirSync(DIR,{recursive:true});const p=path.join(DIR,name),t=p+'.'+process.pid+'.tmp';fs.writeFileSync(t,JSON.stringify(obj));fs.renameSync(t,p)}
const STEP=8e6;
// reads new whole lines of one file from offset `off`; returns [acc, new offset]
function readFrom(p,off,seen){
 let st;try{st=fs.statSync(p)}catch(e){return[null,off]}
 if(st.size<off)off=0;
 const acc={u:C.zero(),prompts:0,calls:0,xp:0},fst={};
 while(st.size>off){
  const len=Math.min(st.size-off,STEP),b=Buffer.alloc(len),fd=fs.openSync(p,'r');
  let n;try{n=fs.readSync(fd,b,0,len,off)}finally{fs.closeSync(fd)}
  const[txt,used]=C.lines(new Uint8Array(b.buffer,b.byteOffset,n));
  if(!used){if(n>=STEP){off+=n;continue}break}
  off+=used;C.add(acc,C.scan(txt,seen,null,fst));
 }
 return[acc,off];
}
// a session is followed by its id, so one that Codex moves to its archive carries on where it was and isn't counted twice
const UID=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const keyOf=p=>{const m=UID.exec(path.basename(p));return m?'id:'+m[0].toLowerCase():p};
const srcOf=p=>/rollout-/.test(path.basename(p))||/[\\/]\.codex[\\/]/.test(p)?'Codex':'Claude Code';
// every transcript: carry on from saved offsets; on the first run ever, start at the end of what's there
function collect(stateName,seen){
 const s=load(stateName,{off:{}}),out=[];for(const[d,n]of roots())walk(d,n,out);
 const first=!s.base,acc={u:C.zero(),prompts:0,calls:0,xp:0},keep={},src={'Claude Code':{files:0,last:0},Codex:{files:0,last:0}};
 for(const p of out){
  const k=keyOf(p);if(k in keep)continue;// the same session under two paths for a moment
  let st;try{st=fs.statSync(p)}catch(e){continue}
  const v=src[srcOf(p)];v.files++;v.last=Math.max(v.last,st.mtimeMs);
  let off=s.off[k]??s.off[p];
  if(off==null)off=first?st.size:0;
  const[a,o]=readFrom(p,off,seen);keep[k]=o;if(a)C.add(acc,a);
 }
 for(const[d]of roots()){const v=src[/(^|[\\/])(archived_)?sessions$/.test(d)?'Codex':'Claude Code'];if(v&&!v.dir)try{v.dir=fs.statSync(d).isDirectory()}catch(e){}}
 store(stateName,{base:1,off:keep});acc.files=Object.keys(keep).length;acc.src=src;return acc;
}
module.exports={DIR,roots,walk,load,store,readFrom,collect,keyOf,C};
