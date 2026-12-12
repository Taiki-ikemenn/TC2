/* 計算ゲームファミリー：たし算・ひき算・かけ算・わり算・ミックス・穴うめ・大小・10をつくる */
(function(){
const D=TC2.draw;
TC2.fam.mathq=function(g,p){
  const op=p.op,lo=p.lo||1,hi=p.hi||9,mode=p.mode||'time',T=p.time||60,Q=p.q||20;
  const OPN={add:'たし算',sub:'ひき算',mul:'かけ算',div:'わり算',mix:'たし算・ひき算・かけ算・わり算',missing:'□にあてはまる数',compare:'どちらが大きいか',make10:'あわせて10（や100）になる数',double:'2倍の数',chain:'つづけて計算'}[op];
  const MH={time:`${T}秒でできるだけたくさん正解しよう。まちがえると2秒へります。`,q:`${Q}問をどれだけ速く正解できるか。まちがえるとやり直し。`,sudden:'まちがえるまでずっと続く。何問れんぞくで正解できるか。'}[mode];
  TC2.games[g.id]={help:`${OPN}の問題。4つの答えから正しいものをえらびます。${MH}<br>{dir} でえらび {a} で答える。タッチは答えをタップ。`,
  create(api){
    const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let q,cur=0,ok=0,ng=0,t0=null,left=T,fb=null,streak=0;
    function gen(){let text,ans;const o=op==='mix'?['add','sub','mul','div'][R(0,3)]:op;
      if(o==='add'){const a=R(lo,hi),b=R(lo,hi);text=`${a} ＋ ${b}`;ans=a+b}
      else if(o==='sub'){const a=R(lo,hi),b=R(lo,hi);const x=Math.max(a,b),y=Math.min(a,b);text=`${x+(op==='mix'?0:0)} − ${y}`;ans=x-y}
      else if(o==='mul'){const a=R(lo,hi),b=R(lo,Math.min(hi,12));text=`${a} × ${b}`;ans=a*b}
      else if(o==='div'){const b=R(Math.max(2,lo),Math.min(hi,12)),a=R(lo,Math.min(hi,12));text=`${a*b} ÷ ${b}`;ans=a}
      else if(o==='missing'){const a=R(lo,hi),b=R(lo,hi),k=R(0,2);if(k===0){text=`□ ＋ ${b} ＝ ${a+b}`;ans=a}else if(k===1){text=`${a+b} − □ ＝ ${a}`;ans=b}else{const c=R(2,9),d=R(2,9);text=`□ × ${d} ＝ ${c*d}`;ans=c}}
      else if(o==='compare'){const a=[R(lo,hi),R(lo,hi)],b=[R(lo,hi),R(lo,hi)];const va=a[0]+a[1],vb=b[0]+b[1];if(va===vb)return gen();text=`${a[0]}＋${a[1]}　と　${b[0]}＋${b[1]}`;q={text,ch:[`${a[0]}＋${a[1]}`,`${b[0]}＋${b[1]}`],ans:va>vb?0:1,two:true};return}
      else if(o==='make10'){const tgt=hi>=50?100:10;const a=R(1,tgt-1);text=`${a} と あわせて ${tgt}`;ans=tgt-a}
      else if(o==='double'){const a=R(lo,hi);text=`${a} の 2倍`;ans=a*2}
      else if(o==='chain'){const a=R(lo,hi),b=R(lo,hi),c=R(1,Math.min(a+b-1,hi));text=`${a} ＋ ${b} − ${c}`;ans=a+b-c}
      const set=new Set([ans]);let guard=0;while(set.size<4&&guard++<50){const d=ans+[-10,-2,-1,1,2,10,R(-5,5)][R(0,6)];if(d>=0&&d!==ans)set.add(d)}while(set.size<4)set.add(ans+set.size*3);
      const ch=TC2.shuffle([...set]);q={text,ch:ch.map(String),ans:ch.indexOf(ans)}}
    gen();
    const AW=640,AH=620,bx=60,by=280,bw=250,bh=130,gap=20;
    function rect(i){const two=q.two;if(two)return [bx+i*(bw+gap),by+60,bw,bh];return [bx+(i%2)*(bw+gap),by+(i>>1)*(bh+gap),bw,bh]}
    function answer(G,i){if(i>=q.ch.length)return;if(!t0)t0=G.t;if(i===q.ans){ok++;streak++;TC2.tone(700+Math.min(streak,12)*40,.06,'sine',.12);fb=['○',G.t,'#3fa56a']}
      else{ng++;streak=0;TC2.sfx('ng');fb=['×',G.t,'#e2493f'];if(mode==='time')left-=2;if(mode==='sudden'){fin(G);return}if(mode==='q')return}
      if(mode==='q'&&ok>=Q){fin(G);return}gen();cur=Math.min(cur,q.ch.length-1)}
    function fin(G){if(mode==='q'){const sec=+(G.t-t0).toFixed(1);if(ng===0)api.trophy('perfect','ノーミス');G.end(sec,{mode:'low',win:true,title:`${sec} 秒`,label:'タイム',unit:' 秒',coins:Math.max(5,Math.round(60-sec)),lines:[['まちがい',ng+' 回']]})}
      else{if(ok>=30)api.trophy('30','30問正解');G.end(ok,{title:`${ok} 問`,label:'正解',unit:' 問',coinDiv:1,coins:Math.min(50,ok),lines:[['まちがい',ng+' 回']]})}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f6f4ee',init(){},
      step(G,dt){if(mode==='time'&&t0!=null){left-=dt;if(left<=0)fin(G)}},
      draw(G,c){if(mode==='time')D.text(c,`のこり ${Math.max(0,Math.ceil(left))} 秒`,AW-30,44,24,'#e2493f','right');else if(mode==='q')D.text(c,`${ok} / ${Q}　${t0?(G.t-t0).toFixed(1):'0.0'} 秒`,AW-30,44,24,'#2b2f3a','right');else D.text(c,`れんぞく ${ok}`,AW-30,44,24,'#2b2f3a','right');
        D.text(c,mode==='time'?`正解 ${ok}`:'',30,44,24,'#3fa56a','left');
        c.fillStyle='#fff';D.rr(c,40,90,AW-80,150,24);c.fill();D.text(c,q.text,AW/2,165,q.text.length>14?38:56,'#2b2f3a');if(q.two)D.text(c,'大きいのはどっち？',AW/2,118,20,'#8a7a62');
        q.ch.forEach((t,i)=>{const [x,y,w,h]=rect(i);c.fillStyle=i===cur&&TC2.dev!=='touch'?'#fff1dc':'#fff';D.rr(c,x,y,w,h,20);c.fill();c.strokeStyle=i===cur&&TC2.dev!=='touch'?'#e9821c':'rgba(0,0,0,.1)';c.lineWidth=i===cur?5:2;c.stroke();D.text(c,t,x+w/2,y+h/2,t.length>6?32:48,'#2f5fc4')});
        if(fb&&G.t-fb[1]<.4)D.text(c,fb[0],AW/2,165,140,fb[2]+'aa');if(!t0)D.text(c,'答えをえらぶとスタート',AW/2,AH-20,20,'#8a7a62')},
      tap(G,x,y){q.ch.forEach((t,i)=>{const [rx,ry,w,h]=rect(i);if(x>rx&&x<rx+w&&y>ry&&y<ry+h){cur=i;answer(G,i)}})},
      btn(G,k){const n=q.ch.length;if(q.two){if(k==='left')cur=0;if(k==='right')cur=1}else{if(k==='left'||k==='right')cur^=1;if(k==='up'||k==='down')cur^=2}if(['left','right','up','down'].includes(k)){TC2.sfx('move');cur=Math.min(cur,n-1)}if(k==='a')answer(G,cur)},
      tpad:false,hints:[['dir','えらぶ'],['a','答える'],['start','ポーズ']]});
  }};
};
})();
