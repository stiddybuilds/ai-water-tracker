// The optional desktop icon: a clickable shortcut that opens AI Water Tracker without typing anything.
// Off unless the user turns it on. Everything it makes is listed in settings.json so it can be removed again.
//   Windows: a shortcut on the desktop.  Mac: an app in ~/Applications, plus a link to it on the desktop.
//   Linux: an entry in the app menu, plus a copy on the desktop.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const S=require('./scan.js');
const NAME='AI Water Tracker',SERVER=path.join(__dirname,'server.js'),ICON=path.join(__dirname,'..','app','icon.png');

// a small opener in the tracker's own folder; the icon points here, so it keeps working after the plugin updates
function launcherText(){return `// Opens AI Water Tracker. Made by the AI Water Tracker plugin for its desktop icon.
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
let srv=${JSON.stringify(SERVER)};
if(!fs.existsSync(srv)){// the plugin moved when it updated: use the newest installed copy (Claude Code's or Codex's)
 let best=0;const bases=[process.env.CLAUDE_CONFIG_DIR,path.join(os.homedir(),'.claude'),process.env.CODEX_HOME,path.join(os.homedir(),'.codex')].filter(Boolean).map(b=>path.join(b,'plugins','cache'));
 for(const b of bases)for(const m of ls(b))for(const v of ls(path.join(b,m,'ai-water-tracker'))){const p=path.join(b,m,'ai-water-tracker',v,'scripts','server.js');try{const t=fs.statSync(p).mtimeMs;if(t>best){best=t;srv=p}}catch(e){}}
}
function ls(d){try{return fs.readdirSync(d)}catch(e){return[]}}
cp.spawn(process.execPath,[srv,'--open'],{stdio:'ignore',detached:true,windowsHide:true}).unref();
`}
function writeLauncher(){fs.mkdirSync(S.DIR,{recursive:true});const p=path.join(S.DIR,'open.js');fs.writeFileSync(p,launcherText());return p}
// called each time the tracker opens: keeps the opener pointing at this copy of the plugin
function refresh(){try{if(fs.existsSync(path.join(S.DIR,'open.js')))writeLauncher()}catch(e){}}

const png=()=>fs.readFileSync(ICON);
function ico(b){const h=Buffer.alloc(22);h.writeUInt16LE(0,0);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=0;h[7]=0;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(b.length,14);h.writeUInt32LE(22,18);return Buffer.concat([h,b])}
function icns(b){const e=Buffer.alloc(8);e.write('ic08',0);e.writeUInt32BE(b.length+8,4);const h=Buffer.alloc(8);h.write('icns',0);h.writeUInt32BE(b.length+16,4);return Buffer.concat([h,e,b])}
const shq=s=>"'"+String(s).replace(/'/g,"'\\''")+"'";
function desktopDir(home,plat){
 if(plat==='linux'){try{const d=cp.execFileSync('xdg-user-dir',['DESKTOP'],{encoding:'utf8',timeout:3000}).trim();if(d&&d!==home)return d}catch(e){}}
 return path.join(home,'Desktop');
}

function make(opt={}){
 const plat=opt.plat||process.platform,home=opt.home||os.homedir(),node=opt.node||process.execPath,made=[];
 const L=writeLauncher(),dir=S.DIR;
 if(plat==='win32'){
  fs.writeFileSync(path.join(dir,'icon.ico'),ico(png()));
  const ps="$d=[Environment]::GetFolderPath('Desktop');$p=Join-Path $d 'AI Water Tracker.lnk';$s=(New-Object -ComObject WScript.Shell).CreateShortcut($p);"+
   "$s.TargetPath=$env:AWT_NODE;$s.Arguments='\"'+$env:AWT_OPEN+'\"';$s.WorkingDirectory=$env:AWT_DIR;$s.WindowStyle=7;$s.IconLocation=$env:AWT_ICO;$s.Description='Open AI Water Tracker';$s.Save();Write-Output $p";
  if(opt.dry)return{ps};
  const out=cp.execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',ps],{encoding:'utf8',timeout:20000,windowsHide:true,
   env:{...process.env,AWT_NODE:node,AWT_OPEN:L,AWT_DIR:dir,AWT_ICO:path.join(dir,'icon.ico')}}).trim().split(/\r?\n/).pop();
  if(out&&fs.existsSync(out))made.push(out);else throw new Error('Windows did not make the shortcut');
 }else if(plat==='darwin'){
  const app=path.join(home,'Applications',NAME+'.app'),C=path.join(app,'Contents');
  fs.mkdirSync(path.join(C,'MacOS'),{recursive:true});fs.mkdirSync(path.join(C,'Resources'),{recursive:true});
  fs.writeFileSync(path.join(C,'Info.plist'),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>${NAME}</string><key>CFBundleDisplayName</key><string>${NAME}</string>
<key>CFBundleIdentifier</key><string>com.stiddybuilds.ai-water-tracker</string><key>CFBundleVersion</key><string>1</string>
<key>CFBundlePackageType</key><string>APPL</string><key>CFBundleExecutable</key><string>open-tracker</string>
<key>CFBundleIconFile</key><string>icon</string><key>LSUIElement</key><true/>
</dict></plist>
`);
  fs.writeFileSync(path.join(C,'Resources','icon.icns'),icns(png()));
  const ex=path.join(C,'MacOS','open-tracker');
  fs.writeFileSync(ex,`#!/bin/sh\n# Opens AI Water Tracker\nN=${shq(node)}\n[ -x "$N" ] || N=$(/bin/zsh -lc 'command -v node' 2>/dev/null)\nexec "$N" ${shq(L)}\n`);fs.chmodSync(ex,0o755);
  made.push(app);
  const link=path.join(desktopDir(home,plat),NAME);
  try{try{fs.unlinkSync(link)}catch(e){}fs.symlinkSync(app,link);made.push(link)}catch(e){}// the desktop can be off limits on a Mac; the app is still in Applications
 }else{
  fs.writeFileSync(path.join(dir,'icon.png'),png());
  const sh=path.join(dir,'open.sh');
  fs.writeFileSync(sh,`#!/bin/sh\n# Opens AI Water Tracker\nN=${shq(node)}\n[ -x "$N" ] || N=$(command -v node)\nexec "$N" ${shq(L)}\n`);fs.chmodSync(sh,0o755);
  const q=s=>'"'+String(s).replace(/(["`$\\])/g,'\\$1')+'"';
  const entry=`[Desktop Entry]\nType=Application\nName=${NAME}\nComment=See the water your Claude Code use takes\nExec=${q(sh)}\nIcon=${path.join(dir,'icon.png')}\nTerminal=false\nCategories=Utility;\n`;
  const apps=path.join(process.env.XDG_DATA_HOME||path.join(home,'.local','share'),'applications');
  fs.mkdirSync(apps,{recursive:true});const a=path.join(apps,'ai-water-tracker.desktop');fs.writeFileSync(a,entry);fs.chmodSync(a,0o755);made.push(a);
  const dd=desktopDir(home,plat);
  if(fs.existsSync(dd)){const d=path.join(dd,'ai-water-tracker.desktop');fs.writeFileSync(d,entry);fs.chmodSync(d,0o755);made.push(d);
   try{cp.execFileSync('gio',['set',d,'metadata::trusted','true'],{stdio:'ignore',timeout:3000})}catch(e){}}// lets GNOME open it without asking
 }
 const o=S.load('settings.json',{});o.icon=made;S.store('settings.json',o);
 return{made};
}
function remove(){
 const o=S.load('settings.json',{}),gone=[];
 for(const p of o.icon||[]){try{const st=fs.lstatSync(p);if(st.isDirectory()&&!st.isSymbolicLink()){if(p.endsWith(NAME+'.app'))fs.rmSync(p,{recursive:true,force:true})}else fs.unlinkSync(p);gone.push(p)}catch(e){}}
 for(const f of['open.js','open.sh','icon.png','icon.ico'])try{fs.unlinkSync(path.join(S.DIR,f))}catch(e){}// the opener's own files
 delete o.icon;S.store('settings.json',o);return{gone};
}
const has=()=>{const l=S.load('settings.json',{}).icon;return Array.isArray(l)&&l.some(p=>{try{fs.lstatSync(p);return true}catch(e){return false}})};
module.exports={make,remove,has,refresh,ico,icns,launcherText};
