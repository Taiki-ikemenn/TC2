/* ナンプレ（数独） 問題自動生成 */
(function(){
const D=TC2.draw;
function solve(g,count=false,limit=2){let sols=0;const b=g.slice();
  function cand(i){const r=(i/9)|0,c=i%9,used=new Set();for(let k=0;k<9;k++){used.add(b[r*9+k]);used.add(b[k*9+c])}const br=r-r%3,bc=c-c%3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)used.add(b[(br+y)*9+bc+x]);const o=[];for(let n=1;n<=9;n++)if(!used.has(n))o.push(n);return o}
  function rec(){let best=-1,bc=null;for(let i=0;i<81;i++)if(!b[i]){const cs=cand(i);if(!cs.length)return false;if(!bc||cs.length<bc.length){best=i;bc=cs;if(cs.length===1)break}}
    if(best<0){sols++;return !count||sols>=limit}
    const order=count?bc:TC2.shuffle(bc.slice());for(const n of order){b[best]=n;if(rec())return true}b[best]=0;return false}
  const ok=rec();return count?sols:(ok?b:null)}
function make(clues){const full=solve(new Array(81).fill(0));const p=full.slice();const idx=TC2.shuffle([...Array(81).keys()]);let filled=81;
  for(const i of idx){if(filled<=clues)break;const v=p[i];p[i]=0;if(solve(p,true,2)!==1)p[i]=v;else filled--}return {p,s:full}}
TC2.games.sudoku={help:'縦の列・横の行・太線で囲まれた3×3のブロック、どこにも1〜9が1回ずつ入るように数字を埋めます。<br>{dir} でマスをえらぶ　{l}{r} で入れる数字を切り替え　{a} で入れる　{b} で消す　{x} メモモード。タッチは数字ボタンをタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let P=null,cur=40,num=1,memo=false,t0=0,done=false,lv=1,mist=0;
  const sv=api.load();
  async function setup(fresh){
    if(!fresh&&sv&&sv.p&&!sv.done){const v=await api.choose('ナンプレ','続きから遊びますか？',[{label:'つづきから',icon:'play',value:'c'},{label:'新しい問題',icon:'plus',value:'n'}],{cols:2,noClose:true});if(v==='c'){P=sv;t0=performance.now()-(sv.el||0)*1000;lv=sv.lv||1;return}}
    const v=await api.choose('ナンプレ','難しさを選んでください',[{label:'かんたん',icon:'grid',sub:'ヒント 40',value:1},{label:'ふつう',icon:'grid',sub:'ヒント 32',value:2},{label:'むずかしい',icon:'grid',sub:'ヒント 26',value:3}],{cols:3,noClose:true});lv=v||1;
    api.msg('問題を作っています…');await new Promise(r=>setTimeout(r,30));const g=make([0,40,32,26][lv]);api.msg(null);
    P={p:g.p,s:g.s,u:g.p.slice(),m:new Array(81).fill(0),lv};t0=performance.now();done=false;persist()}
  function persist(){if(P)api.save(Object.assign({},P,{el:Math.round((performance.now()-t0)/1000),done}))}
  function put(n){if(!P||done||P.p[cur])return;if(memo&&n){P.m[cur]^=(1<<n);TC2.tone(900,.03,'sine',.07);persist();return}
    P.u[cur]=n;P.m[cur]=0;if(n&&n!==P.s[cur]){mist++;TC2.tone(220,.08,'triangle',.12)}else TC2.tone(700,.04,'sine',.1);
    if(n){// clear memo of peers
      const r=(cur/9)|0,c=cur%9;for(let i=0;i<81;i++){const rr=(i/9)|0,cc=i%9;if(rr===r||cc===c||(((rr/3)|0)===((r/3)|0)&&((cc/3)|0)===((c/3)|0)))P.m[i]&=~(1<<n)}}
    persist();if(P.u.every((v,i)=>v===P.s[i])){done=true;persist();const sec=Math.round((performance.now()-t0)/1000);api.win();api.best(sec,'low');api.trophy('c'+lv,['','かんたんをクリア','ふつうをクリア','むずかしいをクリア'][lv]);
      api.after(400,()=>api.result({title:'完成！',win:true,coins:[0,25,45,80][lv],coinWhy:'ナンプレ',lines:[['タイム',`${sec/60|0}分${sec%60}秒`],['まちがい',mist+'回']]}))}}
  const bar=api.bar([]);function setBar(){const it=[];for(let n=1;n<=9;n++)it.push({label:String(n),fn:()=>{num=n;put(n);setBar()},first:n===num});it.push({label:'',icon:'trash',fn:()=>put(0)});it.push({label:memo?'メモ ON':'メモ',icon:'edit',fn:()=>{memo=!memo;setBar()}});bar.set(it)}
  bar.el.style.bottom='4.6rem';setBar();
  let geo={};C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left-geo.x0,y=e.clientY-r.top-geo.y0;const c=Math.floor(x/geo.cs),rr=Math.floor(y/geo.cs);if(c>=0&&c<9&&rr>=0&&rr<9){cur=rr*9+c;TC2.sfx('move')}});
  api.loop((dt,t)=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#efe8dc';ctx.fillRect(0,0,w,h);if(!P)return;
    const s=Math.min(w-4*R,h-19*R),x0=(w-s)/2,y0=5*R+(h-19*R-s)/2,cs=s/9;geo={x0,y0,cs};
    ctx.fillStyle='#fffdf8';ctx.fillRect(x0,y0,s,s);
    const r0=(cur/9)|0,c0=cur%9,cv=P.u[cur];
    for(let i=0;i<81;i++){const r=(i/9)|0,c=i%9,x=x0+c*cs,y=y0+r*cs;
      if(r===r0||c===c0||(((r/3)|0)===((r0/3)|0)&&((c/3)|0)===((c0/3)|0))){ctx.fillStyle='rgba(47,95,196,.07)';ctx.fillRect(x,y,cs,cs)}
      if(cv&&P.u[i]===cv){ctx.fillStyle='rgba(233,130,28,.18)';ctx.fillRect(x,y,cs,cs)}
      const v=P.u[i];if(v){const given=!!P.p[i];const wrong=!given&&v!==P.s[i];D.text(ctx,String(v),x+cs/2,y+cs/2+1,cs*.58,given?'#24262b':wrong?'#d2483c':'#2f5fc4',undefined,given?700:500)}
      else if(P.m[i]){for(let n=1;n<=9;n++)if(P.m[i]&(1<<n))D.text(ctx,String(n),x+cs*(.2+((n-1)%3)*.3),y+cs*(.2+(((n-1)/3)|0)*.3),cs*.22,'#8a909b',undefined,500)}}
    for(let k=0;k<=9;k++){ctx.strokeStyle='#2b2f3a';ctx.lineWidth=k%3?1:2.6;ctx.beginPath();ctx.moveTo(x0+k*cs,y0);ctx.lineTo(x0+k*cs,y0+s);ctx.moveTo(x0,y0+k*cs);ctx.lineTo(x0+s,y0+k*cs);ctx.stroke()}
    ctx.strokeStyle='#e9821c';ctx.lineWidth=3.5;ctx.strokeRect(x0+c0*cs+2,y0+r0*cs+2,cs-4,cs-4);
    const sec=Math.round((performance.now()-t0)/1000);api.hud(`<span>${['','かんたん','ふつう','むずかしい'][lv]}</span><span>タイム <b>${sec/60|0}:${String(sec%60).padStart(2,'0')}</b></span><span>入れる数字 <b>${num}</b>${memo?'（メモ）':''}</span>`)});
  api.hints([['dir','マス'],['l','数字'],['a','入れる'],['b','消す'],['x','メモ']]);setup();
  return {onBtn(k){if(!P)return;const r=(cur/9)|0,c=cur%9;
    if(k==='left')cur=r*9+(c+8)%9;if(k==='right')cur=r*9+(c+1)%9;if(k==='up')cur=((r+8)%9)*9+c;if(k==='down')cur=((r+1)%9)*9+c;
    if(['left','right','up','down'].includes(k))TC2.sfx('move');
    if(k==='l'){num=num===1?9:num-1;setBar();TC2.sfx('move')}if(k==='r'){num=num===9?1:num+1;setBar();TC2.sfx('move')}
    if(k==='a')put(num);if(k==='b')put(0);if(k==='x'){memo=!memo;setBar()}},
    destroy(){persist()}};
}};
})();
