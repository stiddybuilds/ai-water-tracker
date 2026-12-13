// AI Water Tracker live core: reads Claude Code and Codex session logs (JSONL) and adds up real token use.
// Shared by the desktop app page and the plugins. Only token counts are read, and nothing leaves the computer.
(function(g){
// Claude: Wh per million tokens, Simon P. Couch (Jan 2026)
const WHM={in:390,out:1950,cw:490,cr:39};
// Codex (OpenAI): Wh per million tokens, from Epoch AI's GPT-4o estimate (Feb 2025): 0.3 Wh per 500-token reply gives 600 for output,
// and 2.4 Wh for a 10,000-token input gives 240 for input. OpenAI publishes no per-token figure; cached input is taken at a tenth of input, as for Claude.
const XWH={in:240,cr:24,out:600};
const zero=()=>({in:0,out:0,cw:0,cr:0,xin:0,xcr:0,xout:0});
const whClaude=u=>(u.in*WHM.in+u.out*WHM.out+u.cw*WHM.cw+u.cr*WHM.cr)/1e6;
const whCodex=u=>((u.xin||0)*XWH.in+(u.xcr||0)*XWH.cr+(u.xout||0)*XWH.out)/1e6;
const whOf=u=>whClaude(u)+whCodex(u);
const tokClaude=u=>u.in+u.out+u.cw+u.cr,tokCodex=u=>(u.xin||0)+(u.xcr||0)+(u.xout||0);
const tokOf=u=>tokClaude(u)+tokCodex(u);
// each AI's share of a batch: {Claude:{wh,tok,n}, Codex:{wh,tok,n}}, only those with any use
function byAI(a){const r={},c={wh:whClaude(a.u),tok:tokClaude(a.u),out:a.u.out||0,n:a.prompts-(a.xp||0)},x={wh:whCodex(a.u),tok:tokCodex(a.u),out:a.u.xout||0,n:a.xp||0};
 if(c.wh>0||c.n>0)r.Claude=c;if(x.wh>0||x.n>0)r.Codex=x;return r}
function isPrompt(j){
 if(j.type==='event_msg')return !!(j.payload&&j.payload.type==='user_message');// Codex
 if(j.type!=='user'||j.isMeta||j.isSidechain||j.isCompactSummary||j.toolUseResult)return false;
 const m=j.message;if(!m||m.role!=='user')return false;const c=m.content;
 if(typeof c==='string'){const s=c.trimStart();return !!s&&!s.startsWith('<command-')&&!s.startsWith('<local-command')&&!s.startsWith('Caveat:')}
 return Array.isArray(c)&&c.some(x=>x&&x.type==='text')&&!c.some(x=>x&&x.type==='tool_result');
}
const remember=(seen,k,v)=>{seen.delete(k);seen.set(k,v);if(seen.size>30000)seen.delete(seen.keys().next().value)};
// seen: Map of what's been counted already. Claude: message id -> usage (a message's usage repeats on each of its lines).
// Codex: its running total per session, so a repeated or replayed token count isn't counted twice.
// fst: optional state for one file (Codex's last running total, for logs that give only running totals)
function scan(text,seen,acc,fst){
 acc=acc||{u:zero(),prompts:0,calls:0,xp:0};fst=fst||{};
 for(const line of text.split('\n')){
  if(line.length<20)continue;let j;try{j=JSON.parse(line)}catch(e){continue}
  if(!j||typeof j!=='object')continue;
  if(j.type==='assistant'&&j.message&&j.message.usage&&j.message.model!=='<synthetic>'){
   const x=j.message.usage,u={in:+x.input_tokens||0,out:+x.output_tokens||0,cw:+x.cache_creation_input_tokens||0,cr:+x.cache_read_input_tokens||0};
   // one model call is logged on several lines (one per part of the reply), and the same call can show up again in another
   // copy of the session, sometimes with only some of its ids. So a call is known by any of: its message id, its request id,
   // or what it read (model + input + cache sizes, which stay the same on every line of one call), and counted once.
   const ks=[j.message.id,j.requestId,u.in+u.cw+u.cr>0?'fp:'+[j.message.model,u.in,u.cw,u.cr].join(','):null].filter(Boolean);
   let was=null;for(const k of ks){was=seen.get(k);if(was)break}
   if(!was)acc.calls++;
   for(const k in u){const d=u[k]-(was?was[k]:0);if(d>0)acc.u[k]+=d}
   const v=was?{in:Math.max(was.in,u.in),out:Math.max(was.out,u.out),cw:Math.max(was.cw,u.cw),cr:Math.max(was.cr,u.cr)}:u;
   for(const k of ks)remember(seen,k,v);
   if(j.message.stop_reason==='end_turn')acc.end=(acc.end||0)+1;// the reply is finished
  }else if(j.type==='event_msg'&&j.payload&&j.payload.type==='token_count'){
   const info=j.payload.info;if(!info)continue;
   const T=info.total_token_usage,L=info.last_token_usage;
   let d=null;
   if(T){const k='cx:'+[T.input_tokens,T.cached_input_tokens,T.output_tokens,T.reasoning_output_tokens,T.total_tokens].join(',');
    if(seen.has(k))continue;remember(seen,k,1);
    if(!L&&fst.xT)d={input_tokens:T.input_tokens-fst.xT.input_tokens,cached_input_tokens:T.cached_input_tokens-fst.xT.cached_input_tokens,output_tokens:T.output_tokens-fst.xT.output_tokens};
    fst.xT={input_tokens:+T.input_tokens||0,cached_input_tokens:+T.cached_input_tokens||0,output_tokens:+T.output_tokens||0};
   }
   if(L)d=L;if(!d)continue;
   const i=Math.max(0,+d.input_tokens||0),c=Math.min(i,Math.max(0,+d.cached_input_tokens||0)),o=Math.max(0,+d.output_tokens||0);// cached input is part of input
   if(!i&&!o)continue;
   acc.u.xin+=i-c;acc.u.xcr+=c;acc.u.xout+=o;acc.calls++;
  }else if(j.type==='event_msg'&&j.payload&&j.payload.type==='task_complete'){acc.end=(acc.end||0)+1;
  }else if(isPrompt(j)){acc.prompts++;if(j.type==='event_msg')acc.xp=(acc.xp||0)+1}
 }
 return acc;
}
// bytes from a file read: use whole lines only; returns [text, bytes used]
function lines(bytes){let e=bytes.length;while(e>0&&bytes[e-1]!==10)e--;return[new TextDecoder().decode(bytes.subarray(0,e)),e]}
const add=(a,b)=>{for(const k in a.u)a.u[k]+=b.u[k]||0;a.prompts+=b.prompts;a.calls+=b.calls;a.xp=(a.xp||0)+(b.xp||0);a.end=(a.end||0)+(b.end||0);return a};
const X={WHM,XWH,zero,whOf,whClaude,whCodex,tokOf,byAI,scan,lines,add,isPrompt};
if(typeof module!=='undefined'&&module.exports)module.exports=X;else g.TMCORE=X;
})(typeof globalThis!=='undefined'?globalThis:this);
