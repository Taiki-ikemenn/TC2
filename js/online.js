/* TC2 online UI: sign-in dialogs, account link flow, online lobby */
(function(){
const {$,$$,esc}=TC2;
let cloudP=null;
TC2.cloudInit=function(){
  if(!cloudP)cloudP=import(new URL('js/cloud.js',document.baseURI).href).then(m=>{TC2.cloud=m.default;return m.default}).catch(e=>{console.warn(e);cloudP=null;return null});
  return cloudP};
const ERR={'auth/invalid-email':'メールアドレスの形がちがいます','auth/user-not-found':'そのアカウントは見つかりません','auth/wrong-password':'パスワードがちがいます','auth/invalid-credential':'メールアドレスかパスワードがちがいます',
  'auth/too-many-requests':'回数が多すぎます。少し待ってください','auth/network-request-failed':'ネットにつながっていません','auth/popup-closed-by-user':'Googleのウィンドウが閉じられました','auth/popup-blocked':'ポップアップがブロックされました','auth/unauthorized-domain':'このサイトはGoogleログインが許可されていません（メールで入ってください）'};
TC2.signInDialog=function(title,lead,onOk){
  const m=TC2.modal(`<h2>${title}</h2><div class="lead">${lead}</div>
   <div class="field"><label>メールアドレス</label><input class="nv" type="email" data-osk="abc" autocomplete="email" data-em placeholder="you@example.com" data-first></div>
   <div class="field"><label>パスワード</label><input class="nv" type="password" data-osk="abc" autocomplete="current-password" data-pw placeholder="6文字以上"></div>
   <div class="msg" data-msg></div>
   <div class="btns"><button class="nv btnP" data-in>${I('link')}サインイン</button><button class="nv btnS glass" data-g>${I('g')}Googleでサインイン</button></div>
   <div style="margin-top:1rem;color:var(--tx3);font-size:.9rem">アカウントは「たいアカウントセンター」で作れます</div>`,{style:'width:min(50rem,94vw)'});
  const msg=$('[data-msg]',m.box);
  const run=async(fn)=>{msg.className='msg';msg.textContent='サインインしています…';
    const c=await TC2.cloudInit();if(!c){msg.textContent='オンラインにつながりません（ネット接続を確認してください）';return}
    try{const u=await fn(c);if(!u&&sessionStorage.getItem('tc2_redirect')){msg.textContent='Googleのページに移動します…';return}}
    catch(e){console.warn(e);msg.className='msg';msg.textContent=ERR[e.code]||('サインインできませんでした（'+(e.code||e.message)+'）');TC2.sfx('err');return}
    msg.className='msg ok';msg.textContent='サインインしました';m.close();
    try{await onOk(c)}catch(e){console.warn(e);TC2.linkError(e)}};
  $('[data-in]',m.box).addEventListener('click',()=>{const em=$('[data-em]',m.box).value.trim(),pw=$('[data-pw]',m.box).value;if(!em||!pw){msg.textContent='メールアドレスとパスワードを入れてね';TC2.sfx('err');return}run(c=>c.signIn(em,pw))});
  $('[data-g]',m.box).addEventListener('click',()=>run(c=>c.google()));
};
TC2.linkError=function(e){TC2.sfx('err');const code=(e&&(e.code||e.message))||'unknown';
  TC2.modal(`<h2>${I('info','1.6rem','color:var(--ng)')} 連携できませんでした</h2><div class="lead" style="line-height:1.9">サインインはできましたが、TC2 のデータを読み書きできませんでした。<br>${code.includes('permission')?'Firestore のルールで、たいアカウントの <b>users/{自分のuid}</b> への書き込みが許可されているか確認してください。':'ネット接続を確認して、もう一度ためしてください。'}</div><div style="margin-top:1rem;color:var(--tx3);font-size:.9rem">エラー: ${TC2.esc(code)}</div>`,{style:'width:min(48rem,92vw)'})};
TC2.linkFlow=function(){const u=TC2.user;sessionStorage.setItem('tc2_link_for',u.id);
  TC2.signInDialog('たいアカウントと連携','サインインすると、このユーザーのデータがクラウドに保存されます。',c=>TC2.completeLink(c));
};
TC2.completeLink=async function(c){const u=TC2.user;{
    const au=c.current();
    const other=TC2.users().find(x=>x.id!==u.id&&x.link&&x.link.uid===au.uid);
    if(other){TC2.toast(`${I('info')} そのアカウントは「${esc(other.name)}」と連携済みです`);return}
    const data=await c.pull(au.uid);let how='merge';
    if(data&&!(u.link&&u.link.uid===au.uid)){
      how=await TC2.choose('クラウドにデータがあります',`「${esc(data.name||'')}」のデータが見つかりました。どうしますか？`,[
        {label:'あわせる',icon:'refresh',sub:'両方の記録をまとめます（おすすめ）',value:'merge'},
        {label:'クラウドのデータを使う',icon:'cloud',sub:'このデバイスの記録は上書き',value:'cloud'},
        {label:'このデバイスのデータを使う',icon:'tablet',sub:'クラウドを上書き',value:'local'}],{noClose:true})||'merge'}
    u.link={uid:au.uid,email:au.email,name:au.displayName||''};
    if(data)c.merge(u,data,how);
    TC2.saveUser(u,true);TC2.applySettings();await c.push(u);if(TC2.syncErr)throw TC2.syncErr;TC2.cloudOK=true;TC2.toast(`${I('cloud')} たいアカウントと連携しました`);TC2.refresh();
  }
};

/* ---------------- online lobby ---------------- */
TC2.onlineLobby=function(g){return new Promise(async res=>{
  const c=await TC2.cloudInit();if(!c){TC2.toast(`${I('info')} オンラインにつながりません`);res(null);return}
  const u=TC2.user;const me={id:u.id,name:u.name,avatar:u.avatar};let done=false;
  const m=TC2.modal(`<h2>${I('globe','1.6rem','color:var(--on)')} オンライン対戦　${esc(g.t)}</h2>
    <div class="opts" style="grid-template-columns:repeat(2,1fr)">
     <button class="nv opt glass" data-a="quick" data-first><span class="oi">${I('bolt')}</span><span><b>クイックマッチ</b><small>待っている人とすぐ対戦</small></span></button>
     <button class="nv opt glass" data-a="create"><span class="oi">${I('plus')}</span><span><b>ルームをつくる</b><small>IDを教えて友だちと</small></span></button>
     <button class="nv opt glass" data-a="join"><span class="oi">${I('hash')}</span><span><b>IDで参加</b><small>6ケタのルームID</small></span></button>
     <button class="nv opt glass" data-a="refresh"><span class="oi">${I('refresh')}</span><span><b>公開ルームを更新</b><small data-cnt>さがしています…</small></span></button>
    </div><div class="scroll" data-list style="max-height:30vh;margin-top:1rem"></div>`,{style:'width:min(60rem,94vw)',onClose:()=>{if(!done)res(null)}});
  async function refresh(){const box=$('[data-list]',m.box);try{const rs=(await c.list(g.id)).filter(r=>r.host.id!==me.id);
      $('[data-cnt]',m.box).textContent=rs.length?`${rs.length}つの部屋が待っています`:'いま待っている部屋はありません';
      box.innerHTML=rs.map(r=>`<button class="nv srow" data-room="${r.code}">${AVA(r.host.avatar,'2.8rem')}<span class="st"><b>${esc(r.host.name)} の部屋</b><small>ID ${r.code}　${Math.max(0,Math.round((Date.now()-r.created)/60000))}分前</small></span><span class="sv">${I('chev')}参加</span></button>`).join('');
      $$('[data-room]',box).forEach(b=>b.addEventListener('click',()=>join(b.dataset.room)))}catch(e){console.warn(e);$('[data-cnt]',m.box).textContent='読み込めませんでした'}}
  refresh();
  async function join(code){const r=await c.join(code,me).catch(e=>({err:'参加できませんでした'}));if(r.err){TC2.toast(`${I('info')} ${r.err}`);TC2.sfx('err');refresh();return}
    done=true;m.close();TC2.toast(`${I('users')} ${esc(r.room.host.name)} と対戦します`);res({code,side:1,room:r.room,api:c})}
  async function host(pub,quick){let code;try{code=await c.createRoom(g.id,me,pub)}catch(e){TC2.toast('ルームを作れませんでした');return}
    done=true;m.close();
    const w=TC2.modal(`<div style="text-align:center"><div class="lead">${quick?'対戦相手をさがしています':'友だちにこのIDを伝えてください'}</div>
      <div style="font-size:4.4rem;font-weight:700;letter-spacing:.2em;margin:1rem 0;font-variant-numeric:tabular-nums">${code.slice(0,3)} ${code.slice(3)}</div>
      <div class="lead" data-w>相手を待っています…</div><div class="btns" style="justify-content:center"><button class="nv btnS glass" data-x data-first>${I('x')}やめる</button></div></div>`,{noClose:true,style:'width:min(40rem,92vw)'});
    let fin=false,poll=null;
    const un=c.watch(code,room=>{if(fin||!room)return;if(room.status==='playing'&&room.guest){fin=true;un();clearInterval(poll);w.close();TC2.sfx('ok');TC2.toast(`${I('users')} ${esc(room.guest.name)} が参加しました`);res({code,side:0,room,api:c})}});
    if(quick)poll=setInterval(async()=>{if(fin)return;try{const rs=(await c.list(g.id)).filter(r=>r.host.id!==me.id&&r.code<code);if(rs.length&&!fin){const r=await c.join(rs[0].code,me);if(r.ok&&!fin){fin=true;un();clearInterval(poll);c.leave(code,0);w.close();res({code:rs[0].code,side:1,room:r.room,api:c})}}}catch(e){}},4000);
    $('[data-x]',w.box).addEventListener('click',()=>{fin=true;un();clearInterval(poll);c.leave(code,0);w.close();res(null)});
  }
  $$('[data-a]',m.box).forEach(b=>b.addEventListener('click',async()=>{const a=b.dataset.a;
    if(a==='refresh')refresh();
    if(a==='create'){const pub=await TC2.choose('ルームの公開','',[{label:'友だちだけ',icon:'lock',sub:'IDを知っている人だけ',value:'p'},{label:'だれでも',icon:'globe',sub:'公開ルームに表示',value:'o'}],{cols:2});if(pub)host(pub==='o',false)}
    if(a==='join'){const inp=document.createElement('input');inp.maxLength=6;let code;
      if(TC2.dev==='pad'){code=await TC2.osk(inp,{mode:'abc'})}else{code=await new Promise(r=>{const mm=TC2.modal(`<h2>ルームIDで参加</h2><div class="field"><input class="nv" inputmode="numeric" maxlength="6" data-osk="abc" placeholder="123456" data-first></div><div class="btns"><button class="nv btnP" data-ok>${I('check')}参加する</button></div>`,{style:'width:min(36rem,92vw)',onClose:()=>r(null)});
        const i=$('input',mm.box);setTimeout(()=>i.focus(),50);$('[data-ok]',mm.box).addEventListener('click',()=>{const v=i.value;mm.close();r(v)})})}
      code=(code||'').replace(/\D/g,'');if(code.length===6)join(code);else if(code)TC2.toast('6ケタの数字を入れてください')}
    if(a==='quick'){try{const rs=(await c.list(g.id)).filter(r=>r.host.id!==me.id);for(const r of rs){const j=await c.join(r.code,me);if(j.ok){done=true;m.close();res({code:r.code,side:1,room:j.room,api:c});return}}}catch(e){}host(true,true)}
  }));
})};
})();

/* Google sign-in via redirect (home-screen app): finish the link after coming back */
addEventListener('load',()=>{if(!sessionStorage.getItem('tc2_redirect'))return;sessionStorage.removeItem('tc2_redirect');
  setTimeout(async()=>{const c=await TC2.cloudInit();if(!c)return;try{const au=await c.redirectResult()||c.current();if(!au){TC2.toast('Googleでサインインできませんでした');return}
    const id=sessionStorage.getItem('tc2_link_for');if(id&&TC2.getUser(id)){document.querySelector('#boot')&&document.querySelector('#boot').remove();TC2.login(id);await TC2.completeLink(c)}}catch(e){TC2.linkError(e)}},800)});
