/* TC2 software update: polls version.json, shows badge/toast, reloads to the newest build */
(function(){
const U=TC2.upd={remote:null,available:false,lastCheck:0,checking:false,err:null,log:[]};
const cmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0)}return 0};
TC2.verCmp=cmp;
U.check=async function(manual){if(U.checking)return;U.checking=true;U.err=null;if(manual)TC2.toast(`${I('refresh')} アップデートを確認しています…`,1200);
  try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();U.remote=j;U.log=j.log||[];U.lastCheck=Date.now();
    const was=U.available;U.available=cmp(j.version,TC2.ver)>0;
    if(U.available&&(!was||manual)){TC2.sfx('notify');TC2.toast(`${I('cloud')} 新しいバージョン <b>${TC2.esc(j.version)}</b> があります　設定 › ソフトウェアアップデート`,5000)}
    else if(manual&&!U.available)TC2.toast(`${I('check')} 最新のバージョンです（${TC2.ver}）`)}
  catch(e){U.err='確認できませんでした（オフライン？）';if(manual)TC2.toast(`${I('info')} ${U.err}`)}
  U.checking=false;document.dispatchEvent(new CustomEvent('tc2:update'));
  document.querySelectorAll('[data-go="settings"]').forEach(b=>b.classList.toggle('badge',U.available))};
U.apply=function(){TC2.toast(`${I('refresh')} 最新のバージョンに更新しています…`,3000);try{localStorage.setItem('tc2_prev_ver',TC2.ver)}catch(e){}
  setTimeout(()=>{location.replace(location.pathname+'?v='+encodeURIComponent((U.remote&&U.remote.version)||'')+'&t='+Date.now())},600)};
// almost always checking: every 60s, when the tab comes back, when going online
setInterval(()=>{const auto=!TC2.user||TC2.user.settings.autoUpd!==false;if(auto&&!document.hidden)U.check()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-U.lastCheck>15000)U.check()});
addEventListener('online',()=>U.check());
setTimeout(()=>U.check(),2500);
// after update notice
addEventListener('load',()=>{try{const p=localStorage.getItem('tc2_prev_ver');if(p&&p!==TC2.ver){localStorage.removeItem('tc2_prev_ver');setTimeout(()=>TC2.toast(`${I('check')} バージョン ${TC2.ver} にアップデートしました`,4000),4000)}}catch(e){}});
})();
