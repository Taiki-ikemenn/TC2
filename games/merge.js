/* 合体パズルファミリー：盤の大きさ・目標の数・フィボナッチ合体・岩ブロック */
(function(){
const D=TC2.draw;const FIB=[1,2,3,5,8,13,21,34,55,89,144,233,377,610,987,1597,2584];
TC2.fam.merge=function(g,p){
  const n=p.n,goal=p.goal,fib=!!p.fib,rocks=p.rocks||0,base=p.base||2;
  const canM=(a,b)=>{if(a<=0||b<=0)return 0;if(!fib)return a===b?a*2:0;if(a===1&&b===1)return 2;const i=FIB.indexOf(a),j=FIB.indexOf(b);return Math.abs(i-j)===1&&i>0&&j>0?a+b:0};
  TC2.games[g.id]={help:`${n}×${n}の盤でタイルをすべらせ、${fib?'となりあうフィボナッチ数（1と1、1と2、2と3、3と5…）':'同じ数'}どうしをぶつけて合体させます。${goal}を作ればクリア${rocks?'。灰色の岩は動きません':''}。動かせなくなったら終わり。<br>{dir} かスワイプで動かす。`,
  create(api){
    const AW=600,AH=720,cs=Math.min(540/n,130),ox=(AW-cs*n)/2,oy=130;let b,score=0,maxv=0,won=false,anim=new Map();
    function spawn(){const e=[];b.forEach((v,i)=>{if(v===0)e.push(i)});if(!e.length)return;const i=e[Math.random()*e.length|0];b[i]=fib?(Math.random()<.85?1:2):(Math.random()<.9?base:base*2);anim.set(i,0)}
    function reset(){b=new Array(n*n).fill(0);const idx=TC2.shuffle([...Array(n*n).keys()]);for(let k=0;k<rocks;k++)b[idx[k]]=-1;spawn();spawn()}
    reset();
    function line(i,k,d){const r=[];for(let j=0;j<n;j++){const x=d==='left'?j:d==='right'?n-1-j:i,y=d==='up'?j:d==='down'?n-1-j:i;r.push((d==='left'||d==='right')?i*n+x:y*n+i)}return r}
    function slideSeg(vals){const out=[],gain=[];const v=vals.filter(x=>x>0);for(let k=0;k<v.length;k++){const m=k+1<v.length?canM(v[k],v[k+1]):0;if(m){out.push(m);gain.push(m);k++}else out.push(v[k])}while(out.length<vals.length)out.push(0);return [out,gain]}
    function move(G,d){let moved=false;for(let i=0;i<n;i++){const idx=line(i,0,d);let seg=[];const flush=()=>{if(!seg.length)return;const vals=seg.map(j=>b[j]);const [o,gn]=slideSeg(vals);seg.forEach((j,k)=>{if(b[j]!==o[k]){moved=true;if(o[k]>0&&vals.indexOf(o[k])!==k)anim.set(j,.4)}b[j]=o[k]});gn.forEach(x=>{score+=x;maxv=Math.max(maxv,x)});seg=[]};
        for(const j of idx){if(b[j]===-1)flush();else seg.push(j)}flush()}
      if(!moved)return;TC2.tone(330,.04,'triangle',.1);spawn();
      if(!won&&b.some(x=>x>=goal)){won=true;api.trophy('goal',goal+'を作った');TC2.sfx('win');api.msg(`${goal} 達成！ そのまま続けられます`,2200)}
      const dead=!['left','right','up','down'].some(dd=>{for(let i=0;i<n;i++){const idx=line(i,0,dd);for(let k=0;k<n;k++){const j=idx[k];if(b[j]===-1)continue;if(b[j]===0)return true;const nx=idx[k+1];if(nx!=null&&b[nx]!==-1&&(b[nx]===0||canM(b[j],b[nx])))return true}}return false});
      if(dead){if(won)api.win();G.end(score,{win:won,title:won?'クリア':'おしまい',coinDiv:0,coins:Math.min(60,Math.round(score/(fib?40:120))+(won?15:0)),lines:[['いちばん大きい数',String(Math.max(...b))]]})}}
    const col=v=>{if(v===-1)return '#9aa1ab';const k=fib?FIB.indexOf(v):Math.log2(v/base);const hs=[40,30,20,10,0,350,330,280,250,210,180,150,120,90,60];return `hsl(${hs[Math.max(0,k)%hs.length]},${70}%,${Math.max(45,85-k*3)}%)`};
    let sx=null,sy=null;
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f5f0e6',init(){},
      step(G,dt){anim.forEach((a,k)=>{a+=dt*4;if(a>=1)anim.delete(k);else anim.set(k,a)})},
      draw(G,c){D.text(c,`スコア ${score}`,30,50,30,'#2b2f3a','left');D.text(c,`目標 ${goal}`,AW-30,50,26,won?'#3fa56a':'#8a7a62','right');
        c.fillStyle='#d9cdb8';D.rr(c,ox-10,oy-10,cs*n+20,cs*n+20,18);c.fill();
        for(let i=0;i<n*n;i++){const x=ox+(i%n)*cs,y=oy+(i/n|0)*cs,v=b[i];c.fillStyle='#ebe2d2';D.rr(c,x+5,y+5,cs-10,cs-10,cs*.12);c.fill();if(!v)continue;
          const a=anim.has(i)?anim.get(i):1,s=v===-1?1:.6+.4*Math.min(1,a)+(a>.4&&a<1?Math.sin((a-.4)*5)*.06:0);const w=(cs-10)*s;c.fillStyle=col(v);D.rr(c,x+cs/2-w/2,y+cs/2-w/2,w,w,cs*.12);c.fill();
          if(v>0){const t=String(v);D.text(c,t,x+cs/2,y+cs/2+1,cs*(t.length>3?.26:t.length>2?.32:.4)*s,v>=(fib?8:base*4)?'#fff':'#5a4a3a')}}},
      tap(G,x,y){sx=x;sy=y},up(G,x,y){if(sx==null)return;const dx=x-sx,dy=y-sy;sx=null;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;move(G,Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},
      btn(G,k){if(['left','right','up','down'].includes(k))move(G,k)},
      tpad:{dpad:true,btns:[]},hints:[['dir','すべらせる'],['start','ポーズ']]});
  }};
};
})();
