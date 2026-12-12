/* 取りあいゲームファミリー：引き算ゲーム・ワイソフ・ケイルズ・グランディ・フィボナッチなど */
(function(){
const D=TC2.draw,COL=['#c98a4a','#8a5a3a','#d9a86a','#6b4a2a','#b8763f'];
TC2.fam.take=function(g,p){
  const T=p.type,MIS=!!p.mis,SET=p.set||[1,2,3];
  const HELP={
    sub:`石の山があります。自分の番に ${SET.join('・')} こ のどれかを取ります。`,
    multi:`いくつかの山があります。どれか1つの山から ${SET.join('・')} こ のどれかを取ります。`,
    nim:'いくつかの山があります。どれか1つの山から好きな数だけ取ります。',
    wythoff:'2つの山があります。どちらかの山から好きな数、または両方の山から同じ数を取ります（いちばん下の列が「両方から」）。',
    kayles:'ピンが1列にならんでいます。ピン1本、またはとなりあう2本をたおします（2本はピンの間の点をえらぶ）。',
    grundy:'山を1つえらび、大きさのちがう2つの山に分けます。分けられなくなった人の負け。',
    fib:'1つの山から取ります。最初の人は全部は取れません。そのあとは、前の人が取った数の2倍までしか取れません。',
  }[T];
  const lastRule=T==='grundy'?'':(MIS?'<b>最後の1こを取った人の負け。</b>':'最後の1こを取った人の勝ち。');
  function init(seed){const r=TC2.rng(seed||Math.random()*1e9|0),R=(a,b)=>a+Math.floor(r()*(b-a+1));
    if(T==='sub'||T==='fib')return {h:[R(p.min||12,p.max||20)],t:0,lim:0};
    if(T==='wythoff')return {h:[R(5,11),R(5,11)],t:0};
    if(T==='kayles'){const k=R(p.min||8,p.max||12);return {h:new Array(k).fill(1),t:0}}
    if(T==='grundy')return {h:[R(p.min||9,p.max||13)],t:0};
    const hs=[];for(let i=0;i<(p.heaps||4);i++)hs.push(R(p.lo||1,p.hi||7));return {h:hs,t:0}}
  function legal(s){const m=[],h=s.h;
    if(T==='sub'||T==='multi')h.forEach((x,i)=>SET.forEach(k=>{if(k<=x)m.push([i,k])}));
    else if(T==='nim')h.forEach((x,i)=>{for(let k=1;k<=x;k++)m.push([i,k])});
    else if(T==='wythoff'){h.forEach((x,i)=>{for(let k=1;k<=x;k++)m.push([i,k])});for(let k=1;k<=Math.min(h[0],h[1]);k++)m.push([2,k])}
    else if(T==='kayles'){h.forEach((x,i)=>{if(x){m.push([i,1]);if(h[i+1])m.push([i,2])}})}
    else if(T==='grundy')h.forEach((x,i)=>{for(let a=1;a*2<x;a++)m.push([i,a])});
    else if(T==='fib'){const x=h[0],lim=s.lim?Math.min(x,s.lim*2):x-1;for(let k=1;k<=lim;k++)m.push([0,k])}
    return m}
  function apply(s,m){const h=s.h.slice();let lim=0;
    if(T==='kayles'){h[m[0]]=0;if(m[1]===2)h[m[0]+1]=0}
    else if(T==='grundy'){const x=h[m[0]];h.splice(m[0],1,m[1],x-m[1]);h.sort((a,b)=>b-a)}
    else if(T==='wythoff'&&m[0]===2){h[0]-=m[1];h[1]-=m[1]}
    else{h[m[0]]-=m[1];if(T==='fib')lim=m[1]}
    return {h,t:1-s.t,lim,lm:m}}
  const memo=new Map();
  function key(s){if(T==='kayles'){const segs=[];let c=0;for(const x of s.h.concat(0)){if(x)c++;else{if(c)segs.push(c);c=0}}return segs.sort().join(',')}
    if(T==='grundy')return s.h.filter(x=>x>2).join(',');if(T==='fib')return s.h[0]+':'+s.lim;if(T==='wythoff')return s.h.slice().sort().join(',');return s.h.slice().sort().join(',')}
  function wins(s){const k=key(s);if(memo.has(k))return memo.get(k);const ms=legal(s);let r;
    if(!ms.length)r=(T==='grundy')?false:MIS;
    else{r=false;for(const m of ms){if(!wins(apply(s,m))){r=true;break}}}
    memo.set(k,r);return r}
  function done(s){return legal(s).length===0}
  TC2.board(g.id,{
    colors:['#e9821c','#2f5fc4'],names:['先手','後手'],depth:[1,1,1],
    help:HELP+lastRule+'<br>{dir} でえらび {a}。',
    init,turn:s=>s.t,legal,apply,
    winner(s){if(!done(s))return null;if(T==='grundy')return 1-s.t;return MIS?s.t:1-s.t},
    evaluate(){return 0},
    ai(s,lv){const ms=legal(s);const good=[];if(lv>1||Math.random()<.3){const lim=performance.now()+700;for(const m of ms){if(performance.now()>lim)break;if(!wins(apply(s,m)))good.push(m)}}
      const smart=lv===3?1:lv===2?.65:.25;if(good.length&&Math.random()<smart)return good[Math.random()*good.length|0];return ms[Math.random()*ms.length|0]},
    geom(v,s){const rows=T==='kayles'?1:T==='wythoff'?3:T==='grundy'?7:Math.max(2,(s||{h:[1,1,1,1]}).h.length);const cols=T==='kayles'?14:T==='sub'||T==='fib'?22:T==='grundy'?15:12;
      v.cs=Math.min(v.aw/(cols+1),v.ah/(Math.max(rows,3)*1.3));v.cols=cols;v.bx=v.ax+(v.aw-v.cs*cols)/2;v.by=v.ay+(v.ah-v.cs*1.15*Math.max(rows,3))/2+(T==='kayles'?v.cs*1.2:0)},
    cells(s,v){const o=[],cs=v.cs,per=v.cols;
      if(T==='kayles'){s.h.forEach((x,i)=>{if(!x)return;o.push({k:i*10+1,x:v.bx+(i+.5)*cs,y:v.by+cs*.6,w:cs*.8,h:cs*1.1});if(s.h[i+1])o.push({k:i*10+2,x:v.bx+(i+1)*cs,y:v.by+cs*1.6,w:cs*.6,h:cs*.6})});return o}
      const rows=T==='wythoff'?[s.h[0],s.h[1],Math.min(s.h[0],s.h[1])]:s.h;
      let y=v.by;rows.forEach((x,i)=>{const w=Math.min(cs,(per*cs)/Math.max(x,1));for(let j=0;j<x;j++)o.push({k:i*100+j,x:v.bx+(j+.5)*w,y:y+cs*.5,w:w*.9,h:cs*.9});y+=cs*1.15});return o},
    input(s,k,ui){if(T==='kayles'){const i=(k/10)|0,n=k%10;return legal(s).find(m=>m[0]===i&&m[1]===n)||null}
      const i=(k/100)|0,j=k%100;const x=T==='wythoff'&&i===2?Math.min(s.h[0],s.h[1]):s.h[i];
      if(T==='grundy'){const a=j+1;return legal(s).find(m=>m[0]===i&&m[1]===Math.min(a,x-a))||null}
      const take=x-j;return legal(s).find(m=>m[0]===i&&m[1]===take)||null},
    ownCursor:true,
    draw(c,s,v){const cs=v.cs,cur=v.cursor;
      if(T==='kayles'){c.fillStyle='rgba(140,100,60,.15)';D.rr(c,v.bx-cs*.3,v.by-cs*.2,cs*(s.h.length+.6),cs*2.2,cs*.3);c.fill();
        s.h.forEach((x,i)=>{const px=v.bx+(i+.5)*cs,py=v.by+cs*.6;const sel=cur&&((cur.k/10|0)===i||(cur.k%10===2&&(cur.k/10|0)+1===i));
          if(x){c.fillStyle=sel?'#e9821c':'#fffaf2';c.strokeStyle='#8a5a3a';c.lineWidth=2;c.beginPath();c.ellipse(px,py-cs*.15,cs*.18,cs*.42,0,0,7);c.fill();c.stroke();c.fillStyle='#e2493f';c.fillRect(px-cs*.16,py-cs*.35,cs*.32,cs*.07)}
          else{c.fillStyle='rgba(140,100,60,.3)';c.beginPath();c.ellipse(px,py+cs*.3,cs*.18,cs*.06,0,0,7);c.fill()}
          if(x&&s.h[i+1]){c.fillStyle=cur&&cur.k===i*10+2?'#e9821c':'#b89a7a';c.beginPath();c.arc(px+cs*.5,py+cs,cs*.12,0,7);c.fill()}});
        if(cur){D.ring(c,cur.x,cur.y,cs*.5,'#e9821c',3)}return}
      const rows=T==='wythoff'?[s.h[0],s.h[1],Math.min(s.h[0],s.h[1])]:s.h;let y=v.by;const per=v.cols;
      rows.forEach((x,i)=>{const w=Math.min(cs,(per*cs)/Math.max(x,1));c.fillStyle=T==='wythoff'&&i===2?'rgba(47,95,196,.12)':'rgba(140,100,60,.14)';D.rr(c,v.bx-cs*.2,y+cs*.02,Math.max(x,1)*w+cs*.4,cs*.96,cs*.3);c.fill();
        let selFrom=99;if(cur&&((cur.k/100)|0)===i){const j=cur.k%100;selFrom=T==='grundy'?-1:j}
        for(let j=0;j<x;j++){const px=v.bx+(j+.5)*w,sel=T==='grundy'?false:j>=selFrom;D.stone(c,px,y+cs*.5-(sel?cs*.12:0),Math.min(cs,w)*.38,COL[(i+j)%5],'#fff')}
        if(T==='grundy'&&cur&&((cur.k/100)|0)===i){const j=cur.k%100;const px=v.bx+(j+1)*w;c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.moveTo(px,y-cs*.05);c.lineTo(px,y+cs*1.05);c.stroke()}
        else if(cur&&((cur.k/100)|0)===i){D.ring(c,cur.x,cur.y-cs*.12,Math.min(cs,w)*.45,'#e9821c',3)}
        D.text(c,String(x),v.bx-cs*.7,y+cs*.5,cs*.4,'#6b4a2a');if(T==='wythoff'&&i===2)D.text(c,'両方',v.bx-cs*1.6,y+cs*.5,cs*.3,'#2f5fc4');y+=cs*1.15});
      if(T==='fib'){const l=s.lim?Math.min(s.h[0],s.lim*2):Math.max(0,s.h[0]-1);D.text(c,`今取れるのは ${l} こまで`,v.bx+cs*5,v.by+cs*2,cs*.38,'#e9821c')}
      if(T==='sub'||T==='multi')D.text(c,`取れる数：${SET.join('・')}`,v.bx+cs*5,y+cs*.5,cs*.36,'#6b4a2a')}
  });
};
})();
