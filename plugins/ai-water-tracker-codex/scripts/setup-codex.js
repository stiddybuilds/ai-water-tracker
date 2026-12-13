#!/usr/bin/env node
// Adds AI Water Tracker's Stop hook to Codex for people who use the Codex CLI without installing the plugin.
//   node setup-codex.js           add the hook to ~/.codex/hooks.json (or $CODEX_HOME/hooks.json)
//   node setup-codex.js --remove  take it out again
// It keeps everything else in that file and saves a copy of it first. Codex asks you to review and trust the hook in /hooks before it runs.
const fs=require('fs'),path=require('path'),os=require('os');
const dir=process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),file=path.join(dir,'hooks.json');
const turn=path.join(__dirname,'turn.js'),cmd=`node "${turn}"`,mine=h=>h&&typeof h.command==='string'&&h.command.includes('turn.js')&&/tidemark|ai-water-tracker/i.test(h.command);
let cfg={};
if(fs.existsSync(file)){try{cfg=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){console.log(`AI Water Tracker left ${file} alone because it isn't valid JSON. Fix it or add the hook by hand.`);process.exit(1)}
 if(!fs.existsSync(file+'.before-ai-water-tracker'))fs.copyFileSync(file,file+'.before-ai-water-tracker')}
cfg.hooks=cfg.hooks||{};const stop=(cfg.hooks.Stop=Array.isArray(cfg.hooks.Stop)?cfg.hooks.Stop:[]);
for(const g of stop)if(g&&Array.isArray(g.hooks))g.hooks=g.hooks.filter(h=>!mine(h));
cfg.hooks.Stop=stop.filter(g=>!g||!Array.isArray(g.hooks)||g.hooks.length);
if(process.argv[2]!=='--remove')cfg.hooks.Stop.push({hooks:[{type:'command',command:cmd,timeout:20}]});
if(!cfg.hooks.Stop.length)delete cfg.hooks.Stop;
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,JSON.stringify(cfg,null,2)+'\n');
console.log(process.argv[2]==='--remove'?`Removed AI Water Tracker's hook from ${file}.`:`Added AI Water Tracker's hook to ${file}. In Codex, open /hooks and trust it, then each reply shows its water and electricity.`);
