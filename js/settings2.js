/* TC2 extra settings: 見やすさ・ゲーム・お知らせ・時計・プライバシー・ホーム */
(function(){
TC2.OPTS={
 access:['見やすさ',[['fontSize','文字の大きさ','メニューやせつめいの文字',['ふつう','大きい','とても大きい']],['motion','動きをへらす','画面の切りかえアニメーションをなくす',['オフ','オン']],['contrast','くっきり表示','文字や枠をこくする',['オフ','オン']],['thick','えらんでいる枠を太く','コントローラーで見やすく',['オフ','オン']]]],
 game:['ゲーム',[['autoPause','自動ポーズ','ほかのアプリにしたらゲームを止める',['オン','オフ']],['vib','振動','コントローラー・スマホの振動',['オン','オフ']],['fps','FPS表示','ゲーム中に1秒あたりのコマ数を表示',['オフ','オン']],['defLevel','NPCの強さ','毎回えらぶか、いつも同じにするか',['毎回えらぶ','よわい','ふつう','つよい']]]],
 notice:['お知らせ',[['toastPos','お知らせの位置','',['上','下']],['toastTime','お知らせの表示時間','',['ふつう','長い','短い']],['coinToast','コインのお知らせ','コインをもらったときの表示',['表示','表示しない']]]],
 clock:['時計と日付',[['clock24','時計の表示','',['24時間','12時間（午前・午後）']],['showSec','秒を表示','',['オフ','オン']],['showDate','日付を表示','',['オフ','オン']]]],
 privacy:['プライバシー',[['presence','遊んでいるゲームをフレンドに見せる','',['見せる','見せない']],['rankName','ランキングに名前を出す','出さないときは「プレイヤー」と表示',['出す','出さない']]]],
 home:['ホーム',[['showSys','ホームにソフトを表示','ミッション・くじ引きなどのタイル',['表示','表示しない']],['blur','背景のぼかし','',['ふつう','強い','なし']]]],
};
TC2.opt=k=>{const u=TC2.user;return u&&u.settings.x2&&u.settings.x2[k]||0};
const h=document.documentElement,st=document.createElement('style');st.textContent=`
html[data-fs="1"] .srow,html[data-fs="1"] .desc,html[data-fs="1"] .lead,html[data-fs="1"] .t,html[data-fs="1"] .toast{font-size:1.15em}
html[data-fs="2"] .srow,html[data-fs="2"] .desc,html[data-fs="2"] .lead,html[data-fs="2"] .t,html[data-fs="2"] .toast{font-size:1.32em}
html[data-motion="1"] *{transition:none!important;animation:none!important}
html[data-contrast="1"]{--tx2:#2b2f3a;--tx3:#3a3f4a}html[data-contrast="1"] .glass,html[data-contrast="1"] .glass2{background:rgba(255,255,255,.94)!important;border-color:#2b2f3a!important}
html[data-thick="1"] .f{box-shadow:0 0 0 5px var(--ac)!important}
html[data-tpos="1"] #toasts{top:auto!important;bottom:calc(6rem + var(--sab,0px))!important}
html[data-blur="1"] #bg .art{filter:blur(70px) saturate(1.2)!important}html[data-blur="2"] #bg .art{filter:none!important}`;document.head.appendChild(st);
function apply(){const o=TC2.opt;h.dataset.fs=o('fontSize');h.dataset.motion=o('motion');h.dataset.contrast=o('contrast');h.dataset.thick=o('thick');h.dataset.tpos=o('toastPos');h.dataset.blur=o('blur')}
const oA=TC2.applySettings;TC2.applySettings=()=>{oA();apply()};
const oT=TC2.toast;TC2.toast=(html,ms=2600)=>{if(TC2.opt('coinToast')===1&&String(html).includes('<b>+'))return;return oT(html,ms*[1,1.8,.6][TC2.opt('toastTime')])};
TC2.timeStr=()=>{const d=new Date(),o=TC2.opt;let hh=d.getHours(),pre='';if(o('clock24')===1){pre=hh<12?'午前':'午後';hh=hh%12||12}
  return (o('showDate')?`${d.getMonth()+1}/${d.getDate()} `:'')+pre+hh+':'+String(d.getMinutes()).padStart(2,'0')+(o('showSec')?':'+String(d.getSeconds()).padStart(2,'0'):'')};
const vb=navigator.vibrate&&navigator.vibrate.bind(navigator);if(vb)navigator.vibrate=(...a)=>TC2.opt('vib')===1?false:vb(...a);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&TC2.curGame&&TC2.opt('autoPause')===0&&!TC2.curGame.api.paused)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});
const oC=TC2.choose;TC2.choose=(t,...r)=>{const l=TC2.opt('defLevel');if(t==='NPCの強さ'&&l)return Promise.resolve(l);return oC(t,...r)};
const oS=TC2.sysTiles;TC2.sysTiles=()=>TC2.opt('showSys')===1?[]:oS();
let fe=null,fc=0,ft=performance.now();(function fl(t){fc++;if(t-ft>1000){const on=TC2.opt('fps')===1&&TC2.curGame;if(on){if(!fe){fe=document.createElement('div');fe.style.cssText='position:fixed;left:1rem;bottom:1rem;z-index:200;font:700 14px monospace;background:rgba(0,0,0,.55);color:#fff;padding:.2rem .5rem;border-radius:.4rem';document.body.appendChild(fe)}fe.textContent=fc+' FPS'}else if(fe){fe.remove();fe=null}fc=0;ft=t}requestAnimationFrame(fl)})(ft);
})();
