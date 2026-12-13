#!/usr/bin/env node
// Stop hook for Claude Code: adds up the tokens of the reply that just ended and shows its water and electricity.
// It also adds any Codex use since last time to today's total. With --today it prints today's totals. Nothing is sent anywhere.
const fs=require('fs'),path=require('path'),S=require('./scan.js'),C=S.C;
const RATIO=2.8;// mL of water per Wh, OpenAI's ratio, counting water used to make the electricity
const fmtV=ml=>ml<1000?(ml<10?ml.toFixed(1):Math.round(ml))+' mL':(ml/1000).toFixed(ml<1e4?2:1)+' L';
const fmtE=wh=>wh<1000?(wh<10?wh.toFixed(1):Math.round(wh))+' Wh':(wh/1000).toFixed(2)+' kWh';
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function today(){const t=S.load('days.json',{})[dayKey()]||{wh:0,n:0,tok:0};return t}
// Codex doesn't run this hook, so its use since last time is read from its own logs and added to today
// two Claude windows can finish at the same moment: only one reads Codex at a time (the other's share is read next time)
function addCodex(){const L=path.join(S.DIR,'hookcx.lock');try{fs.mkdirSync(S.DIR,{recursive:true});try{fs.mkdirSync(L)}catch(e){if(Date.now()-fs.statSync(L).mtimeMs<30000)return;fs.rmdirSync(L);fs.mkdirSync(L)}}catch(e){return}
 try{const a=S.collect('hookcx.json',new Map(),'Codex');if(!a.calls&&!a.xp)return;
 const days=S.load('days.json',{}),k=dayKey(),t=days[k]||{wh:0,n:0,tok:0},wh=C.whCodex(a.u);
 t.wh+=wh;t.n+=a.xp||0;t.tok+=C.tokOf(a.u);t.by=t.by||{};if(wh>0)t.by.Codex=(t.by.Codex||0)+wh;days[k]=t;S.store('days.json',days)}catch(e){}finally{try{fs.rmdirSync(L)}catch(e){}}}
const split=t=>{const b=Object.entries(t.by||{}).filter(([k,v])=>v>0);return b.length>1?' ('+b.map(([k,v])=>k+' '+fmtV(v*RATIO)).join(', ')+')':''};
// always answer with JSON, even when there is nothing to say
const say=o=>process.stdout.write(JSON.stringify(o||{}));
if(process.argv[2]==='--today'){
 addCodex();const t=today();
 console.log(t.wh?`Today: about ${fmtV(t.wh*RATIO)} of water${split(t)} and ${fmtE(t.wh)} of electricity, from ${t.tok.toLocaleString()} tokens across ${t.n} replies.`:'No Claude Code or Codex use counted yet today. AI Water Tracker counts replies from when its hook was added.');
 process.exit(0);
}
let raw='';process.stdin.on('data',d=>raw+=d).on('end',()=>setTimeout(run,700));// the transcript can lag the reply by a moment
function run(){
 try{
  const inp=JSON.parse(raw||'{}'),p=inp.transcript_path;if(!p||!fs.existsSync(p))return say();
  const st=S.load('hook.json',{off:{}}),seen=new Map();
  let off=st.off[p];
  if(off==null){// first reply seen in this session: count from this reply's prompt, not the whole history
   off=startOfLastPrompt(p);
  }
  const[a,o]=S.readFrom(p,off,seen);st.off[p]=o;
  // forget sessions untouched for two weeks
  for(const k in st.off)if(k!==p){try{if(Date.now()-fs.statSync(k).mtimeMs>14*864e5)delete st.off[k]}catch(e){delete st.off[k]}}
  S.store('hook.json',st);addCodex();
  if(!a||!a.calls)return say();
  const wh=C.whOf(a.u),tok=C.tokOf(a.u),days=S.load('days.json',{}),k=dayKey(),t=days[k]||{wh:0,n:0,tok:0};
  t.wh+=wh;t.n+=1;t.tok+=tok;t.by=t.by||{};const parts=C.byAI(a);for(const ai in parts)t.by[ai]=(t.by[ai]||0)+parts[ai].wh;days[k]=t;for(const d of Object.keys(days).sort().slice(0,-60))delete days[d];S.store('days.json',days);
  if(String(process.env.CLAUDE_PLUGIN_OPTION_SHOW_TURN_LINE).toLowerCase()==='false'||String(process.env.AI_WATER_TRACKER_TURN_LINE).toLowerCase()==='false'||S.load('settings.json',{}).line===false)return say();
  say({systemMessage:`AI Water Tracker: this reply took about ${fmtV(wh*RATIO)} of water and ${fmtE(wh)}. Today: ${fmtV(t.wh*RATIO)}${split(t)}.`});
 }catch(e){say()/* never get in the way of Claude Code */}
}
function startOfLastPrompt(p){
 try{const b=fs.readFileSync(p),lines=b.toString('utf8').split('\n');let pos=b.length,at=-1;
  for(let i=lines.length-1;i>=0;i--){pos-=Buffer.byteLength(lines[i])+(i<lines.length-1?1:0);let j;try{j=JSON.parse(lines[i])}catch(e){continue}if(C.isPrompt(j)){at=pos;break}}
  return at<0?b.length:at;
 }catch(e){return 0}
}
