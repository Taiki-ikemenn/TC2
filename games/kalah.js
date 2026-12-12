/* カラハ系ファミリー：穴の数・はじめの種の数・横どり・のこり種のルールを切りかえる */
(function(){
const D=TC2.draw;
TC2.fam.kalah=function(g,p){
  const n=p.pits||6,seeds=p.seeds||4,cap=p.cap!==false,emptyRule=p.rest||'own',noExtra=!!p.noExtra;
  // index: 0..n-1 = player0 pits, n = store0, n+1..2n = player1 pits, 2n+1 = store1
  const S0=n,S1=2*n+1,L=2*n+2;
  TC2.board(g.id,{
    colors:['#e9821c','#2f5fc4'],names:['手前','奥'],depth:[2,5,8],noise1:20,noise2:2,
    help:`${n}つの穴に${seeds}こずつ種が入っています。自分の側の穴をえらぶと、中の種を反時計回りに1こずつまきます（相手のゴールには入れません）。`+(noExtra?'':'最後の1こが自分のゴールに入ったらもう1回。')+(cap?'最後の1こが自分側の空の穴に入り、向かいに種があれば両方まとめて自分のゴールへ。':'')+(emptyRule==='own'?'どちらかの側が空になったら終わり。残りの種はその側の人のものです。':'どちらかの側が空になったら終わり。残りの種は<b>空にした人</b>のものです。')+'ゴールの種が多い方の勝ち。<br>{dir} で穴をえらび {a}。',
    init(){const b=new Array(L).fill(seeds);b[S0]=0;b[S1]=0;return {b,t:0,end:false}},
    turn:s=>s.t,
    legal(s){if(s.end)return [];const m=[];for(let i=0;i<n;i++){const ix=s.t===0?i:n+1+i;if(s.b[ix]>0)m.push(i)}return m},
    apply(s,m){const b=s.b.slice(),t=s.t;let ix=t===0?m:n+1+m;let k=b[ix];b[ix]=0;const skip=t===0?S1:S0,mine=t===0?S0:S1;
      while(k>0){ix=(ix+1)%L;if(ix===skip)continue;b[ix]++;k--}
      let nt=1-t;if(ix===mine&&!noExtra)nt=t;
      const own=t===0?(ix<n):(ix>n&&ix<S1);
      if(cap&&own&&b[ix]===1){const op=2*n-ix;if(b[op]>0){b[mine]+=b[op]+1;b[op]=0;b[ix]=0}}
      const e0=b.slice(0,n).every(x=>!x),e1=b.slice(n+1,S1).every(x=>!x);let end=false;
      if(e0||e1){end=true;const r0=b.slice(0,n).reduce((a,c)=>a+c,0),r1=b.slice(n+1,S1).reduce((a,c)=>a+c,0);
        if(emptyRule==='own'){b[S0]+=r0;b[S1]+=r1}else{const who=e0?0:1;b[who?S1:S0]+=r0+r1}
        for(let i=0;i<L;i++)if(i!==S0&&i!==S1)b[i]=0}
      return {b,t:end?t:nt,end,lm:[t,m]}},
    winner(s){if(!s.end)return null;return s.b[S0]>s.b[S1]?0:s.b[S1]>s.b[S0]?1:'draw'},
    evaluate(s,pl){const d=s.b[S0]-s.b[S1];return pl===0?d:-d},
    score(s,i){return s.b[i?S1:S0]},
    geom(v){v.cs=Math.min(v.aw/(n+2.6),v.ah/3.2);v.bx=v.ax+(v.aw-v.cs*(n+2))/2;v.by=v.ay+(v.ah-v.cs*2.4)/2},
    cells(s,v){const o=[];for(let i=0;i<n;i++){o.push({k:i,x:v.bx+(i+1.5)*v.cs,y:v.by+1.8*v.cs,w:v.cs*.9,h:v.cs*.9});o.push({k:100+i,x:v.bx+(n-i+.5)*v.cs,y:v.by+.6*v.cs,w:v.cs*.9,h:v.cs*.9})}return o},
    input(s,k){const side=k>=100?1:0,i=k%100;if(side!==s.t)return null;return s.b[side?n+1+i:i]>0?i:null},
    sound(){TC2.tone(330+Math.random()*120,.05,'triangle',.15)},
    draw(c,s,v){const cs=v.cs;D.wood(c,v.bx-cs*.1,v.by-cs*.1,cs*(n+2)+cs*.2,cs*2.6,'#d9a86a','#b98446',cs*.5);
      const pit=(x,y,cnt,r,hl)=>{c.fillStyle='rgba(80,45,15,.35)';c.beginPath();c.ellipse(x,y,r,r*.95,0,0,7);c.fill();if(hl){D.ring(c,x,y,r+3,'#fff',3)}
        const R=TC2.rng(Math.round(x*7+y*13));for(let j=0;j<Math.min(cnt,24);j++){const a=R()*7,d=R()*r*.6;D.stone(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.9,r*.17,['#e2493f','#2f9ec4','#f5c23b','#3fa56a','#9b6fd6'][j%5],'#fff',false)}
        D.text(c,String(cnt),x,y+r+cs*.14,cs*.2,'#4a2a10')};
      for(let i=0;i<n;i++){pit(v.bx+(i+1.5)*cs,v.by+1.8*cs,s.b[i],cs*.36,s.lm&&s.lm[0]===0&&s.lm[1]===i);pit(v.bx+(n-i+.5)*cs,v.by+.6*cs,s.b[n+1+i],cs*.36,s.lm&&s.lm[0]===1&&s.lm[1]===i)}
      const store=(x,cnt,col)=>{c.fillStyle='rgba(80,45,15,.35)';D.rr(c,x-cs*.36,v.by+.2*cs,cs*.72,cs*2,cs*.36);c.fill();const R=TC2.rng(cnt*31+x|0);for(let j=0;j<Math.min(cnt,40);j++)D.stone(c,x+(R()-.5)*cs*.4,v.by+.5*cs+R()*cs*1.4,cs*.07,['#e2493f','#2f9ec4','#f5c23b','#3fa56a'][j%4],'#fff',false);D.text(c,String(cnt),x,v.by+1.2*cs,cs*.4,col)};
      store(v.bx+(n+1.5)*cs,s.b[S0],'#fff');store(v.bx+.5*cs,s.b[S1],'#fff');
      D.text(c,'奥のゴール',v.bx+.5*cs,v.by-cs*.25,cs*.18,'#2f5fc4');D.text(c,'手前のゴール',v.bx+(n+1.5)*cs,v.by+2.75*cs,cs*.18,'#e9821c')}
  });
};
})();
