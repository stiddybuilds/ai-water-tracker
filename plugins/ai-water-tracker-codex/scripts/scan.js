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
function readFrom(p,off,seen,fst){
 let st;try{st=fs.statSync(p)}catch(e){return[null,off]}
 if(st.size<off)off=0;
 const acc={u:C.zero(),prompts:0,calls:0,xp:0};fst=fst||{};
 while(st.size>off){
  const len=Math.min(st.size-off,STEP),b=Buffer.alloc(len),fd=fs.openSync(p,'r');
  let n;try{n=fs.readSync(fd,b,0,len,off)}finally{fs.closeSync(fd)}
  const[txt,used]=C.lines(new Uint8Array(b.buffer,b.byteOffset,n));
  if(!used){if(n>=STEP){off+=n;continue}break}
  off+=used;C.add(acc,C.scan(txt,seen,null,fst));
 }
 return[acc,off];
}
const UID=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const isCx=p=>/^rollout-.*\.jsonl$/i.test(path.basename(p));
// a Claude session is followed by its id, so the same session under two paths isn't counted twice. A Codex log by its file
// name, which stays the same when Codex moves it to its archive (so it carries on where it was), and differs when Codex
// starts a new log for the same session (a revert)
const keyOf=p=>{const b=path.basename(p);if(isCx(b))return'cx:'+b.toLowerCase();const m=UID.exec(b);return m?'id:'+m[0].toLowerCase():p};
const srcOf=p=>isCx(p)?'Codex':'Claude Code';
const cxId=b=>{const m=UID.exec(b);return m?m[0].toLowerCase():''};
const cxTs=b=>(/^rollout-([0-9T:-]+?)-[0-9a-f]{8}-/i.exec(b)||[])[1]||'';
// a Codex log's own header, read before its events, so a fork knows its parent before anything is counted
function cxHead(p,fst){
 let b;try{const fd=fs.openSync(p,'r');try{b=Buffer.alloc(262144);b=b.subarray(0,fs.readSync(fd,b,0,b.length,0))}finally{fs.closeSync(fd)}}catch(e){return}
 for(const line of b.toString('utf8').split('\n')){let j;try{j=JSON.parse(line)}catch(e){continue}if(j&&j.type==='session_meta'){C.scan(line,new Map(),null,fst);return}}
}
// what the logs this one copied its start from hold: its parents (fork, subagent) and older logs of the same session (revert)
const INH=new Map();
function cxInherit(p,fst,all){
 const k=keyOf(p);if(INH.has(k))return INH.get(k);
 const b=path.basename(p),id=fst.cxId||cxId(b),anc=new Set(fst.anc||[]),set=new Set(),seenB=new Set([b.toLowerCase()]);
 for(const q of all){const qb=path.basename(q);if(!isCx(qb)||seenB.has(qb.toLowerCase()))continue;const qi=cxId(qb);
  if(!(anc.has(qi)||(qi===id&&cxTs(qb)<cxTs(b))))continue;seenB.add(qb.toLowerCase());
  let off=0;for(;;){let st;try{st=fs.statSync(q)}catch(e){break}if(off>=st.size)break;
   const len=Math.min(st.size-off,STEP),buf=Buffer.alloc(len),fd=fs.openSync(q,'r');let n;try{n=fs.readSync(fd,buf,0,len,off)}finally{fs.closeSync(fd)}
   const[txt,used]=C.lines(new Uint8Array(buf.buffer,buf.byteOffset,n));if(!used){off+=n;continue}off+=used;C.cxPrints(txt,set)}
 }
 const r=set.size?set:null;INH.set(k,r);return r;
}
// every transcript: carry on from saved offsets; on the first run ever, start at the end of what's there
// only: read just one AI's logs ('Codex' for the Claude Code hook, which reads Claude's own reply from its transcript)
function collect(stateName,seen,only){
 const s=load(stateName,{off:{}});let out=[];for(const[d,n]of roots())walk(d,n,out);if(only)out=out.filter(p=>srcOf(p)===only);
 const first=!s.base,acc={u:C.zero(),prompts:0,calls:0,xp:0},keep={},cxk={},src={'Claude Code':{files:0,last:0},Codex:{files:0,last:0}},cs=s.cx||{};
 for(const p of out){
  const k=keyOf(p);if(k in keep)continue;// the same session under two paths for a moment
  let st;try{st=fs.statSync(p)}catch(e){continue}
  const v=src[srcOf(p)];v.files++;v.last=Math.max(v.last,st.mtimeMs);
  let off=s.off[k]??s.off[p];
  if(off==null)off=first?st.size:0;
  let fst;
  if(isCx(p)){fst=cs[k]||{};cxk[k]=fst;
   if(off<st.size){if(fst.cxId==null)cxHead(p,fst);
    const id=cxId(path.basename(p));if((fst.anc&&fst.anc.length)||out.some(q=>q!==p&&isCx(q)&&path.basename(q)!==path.basename(p)&&cxId(path.basename(q))===id))fst.inh=cxInherit(p,fst,out)}}
  const[a,o]=readFrom(p,off,seen,fst);keep[k]=o;if(a)C.add(acc,a);
 }
 for(const[d]of roots()){const v=src[/(^|[\\/])(archived_)?sessions$/.test(d)?'Codex':'Claude Code'];if(v&&!v.dir)try{v.dir=fs.statSync(d).isDirectory()}catch(e){}}
 // what each Codex log needs next time: its id, parents, whether Codex started it, its last token events (inh is rebuilt, not saved)
 const cxs={};for(const k in cxk){const f=cxk[k];cxs[k]={cxId:f.cxId,anc:f.anc,sub:f.sub,last:f.last,xT:f.xT}}
 store(stateName,{base:1,off:keep,cx:cxs});acc.files=Object.keys(keep).length;acc.src=src;return acc;
}
module.exports={DIR,roots,walk,load,store,readFrom,collect,keyOf,srcOf,isCx,C};
