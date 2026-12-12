/* 色ぬりファミリー：ひとりで全部ぬる／NPCと陣地あらそい */
(function(){
const D=TC2.draw;const CL=['#e2493f','#2f5fc4','#3fa56a','#f2a93b','#9b6fd6','#2aa198','#e07bb0','#7a5230'];
TC2.fam.flood=function(g,p){
  const n=p.n||12,K=p.k||6,vs=!!p.vs;
  TC2.games[g.id]={help:vs?`左下があなた、右上がNPCの陣地。色をえらぶと、自分の陣地がその色になり、となりの同じ色のマスを取りこみます。相手がいま使っている色はえらべません。全体の半分以上を取った方の勝ち。<br>{left}{right} で色をえらび {a}。`:`左上から色をえらんでぬり広げ、盤全体を1色にします。少ない回数でクリアしよう。<br>{left}{right} で色をえらび {a}。タッチは下の色かマスをタップ。`,
  create(api){
    const AW=600,cs=Math.min(520/n,48),AH=cs*n+220,ox=(AW-cs*n)/2,oy=90;let b=Array.from({length:n*n},()=>Math.floor(Math.random()*K)),own=new Array(n*n).fill(-1),sel=0,moves=0,turn=0;
    const starts=vs?[(n-1)*n,n-1]:[0];if(vs&&b[starts[0]]===b[starts[1]])b[starts[1]]=(b[starts[1]]+1)%K;
    function grow(pl,col){const st=[];for(let i=0;i<n*n;i++)if(own[i]===pl){b[i]=col;st.push(i)}while(st.length){const i=st.pop();const x=i%n,y=i/n|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=n||ny>=n)continue;const j=ny*n+nx;if(own[j]===-1&&b[j]===col){own[j]=pl;st.push(j)}}}}
    starts.forEach((s,i)=>{own[s]=i;grow(i,b[s])});
    const limit=vs?0:Math.round(n*K*.32+4);
    const cnt=pl=>own.filter(x=>x===pl).length;
    const banned=()=>vs?[b[starts[0]],b[starts[1]]]:[b[0]];
    function play(G,col){if(banned().includes(col)){TC2.sfx('ng');return}grow(turn,col);moves++;TC2.tone(330+col*50,.06,'triangle',.12);
      if(!vs){if(cnt(0)===n*n){api.trophy('clear','クリア');if(moves<=limit-5)api.trophy('good','目安より5手少なく');G.end(moves,{mode:'low',win:moves<=limit,title:moves<=limit?'クリア':'ぬれたけど回数オーバー',label:'回数',unit:' 回',coins:moves<=limit?n:2,lines:[['目安',limit+' 回']]})}else if(moves>=limit+10){G.end(null,{win:false,title:'回数オーバー',noBest:true,coins:1})}return}
      const a=cnt(0),bb=cnt(1);if(a>n*n/2||bb>n*n/2||a+bb===n*n){const w=a>bb?true:a<bb?false:'draw';if(w===true){api.win();api.trophy('vs','NPCに勝った')}G.end(a,{win:w,title:w===true?'勝ち':w===false?'負け':'引き分け',label:'あなたのマス',unit:' マス',noBest:true,coins:w===true?20:3,lines:[['NPC',bb+' マス']]});return}
      turn=1-turn;if(turn===1)api.after(500,()=>npc(G))}
    function npc(G){if(G.over)return;const lv=api.opts.level||2;const ban=banned();let best=null,bv=-1;for(let c=0;c<K;c++){if(ban.includes(c))continue;const sv=own.slice(),sb=b.slice();grow(1,c);let v=cnt(1)+(lv===3?Math.random()*.5:Math.random()*(lv===1?8:2));own.splice(0,own.length,...sv);b.splice(0,b.length,...sb);if(v>bv){bv=v;best=c}}play(G,best)}
    const py=oy+cs*n+40,pw=Math.min(64,(AW-40)/K);
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f4f2ec',init(){},
      draw(G,c){if(vs){D.text(c,`あなた ${cnt(0)}`,24,46,26,turn===0?'#e9821c':'#2b2f3a','left');D.text(c,`NPC ${cnt(1)}`,AW-24,46,26,turn===1?'#2f5fc4':'#2b2f3a','right')}else{D.text(c,`${moves} / ${limit} 回`,24,46,28,'#2b2f3a','left')}
        for(let i=0;i<n*n;i++){c.fillStyle=CL[b[i]];c.fillRect(ox+(i%n)*cs,oy+(i/n|0)*cs,cs+.5,cs+.5)}
        if(vs){for(let i=0;i<n*n;i++){if(own[i]<0)continue;c.fillStyle=own[i]?'rgba(255,255,255,.18)':'rgba(0,0,0,.12)';c.fillRect(ox+(i%n)*cs,oy+(i/n|0)*cs,cs,cs)}}
        const ban=banned(),x0=(AW-pw*K)/2;for(let k=0;k<K;k++){const x=x0+k*pw;c.globalAlpha=ban.includes(k)?.3:1;c.fillStyle=CL[k];D.rr(c,x+5,py,pw-10,pw-10,14);c.fill();c.globalAlpha=1;if(k===sel&&TC2.dev!=='touch'){c.strokeStyle='#2b2f3a';c.lineWidth=4;D.rr(c,x+1,py-4,pw-2,pw-2,16);c.stroke()}}},
      tap(G,x,y){if(vs&&turn===1)return;const x0=(AW-pw*K)/2;if(y>py&&y<py+pw){const k=Math.floor((x-x0)/pw);if(k>=0&&k<K){sel=k;play(G,k)}return}const q=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(q>=0&&r>=0&&q<n&&r<n)play(G,b[r*n+q])},
      btn(G,k){if(vs&&turn===1)return;if(k==='left'){sel=(sel+K-1)%K;TC2.sfx('move')}if(k==='right'){sel=(sel+1)%K;TC2.sfx('move')}if(k==='a')play(G,sel)},
      tpad:false,hints:[['dir','色'],['a','ぬる'],['start','ポーズ']]});
  }};
};
})();
