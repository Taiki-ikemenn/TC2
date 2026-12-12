/* 色あてファミリー：けた数・色の数・同じ色あり・回数 */
(function(){
const D=TC2.draw,CL=['#e2493f','#2f5fc4','#3fa56a','#f5c23b','#9b6fd6','#e9821c','#2aa198','#7a5230'];
TC2.fam.codebreak=function(g,p){
  const L=p.len,K=p.colors,dup=!!p.dup,T=p.tries||10;
  TC2.games[g.id]={help:`かくされた${L}つの色の並びを${T}回以内に当てます（使う色は${K}色${dup?'、同じ色が入ることもあります':'、同じ色は入りません'}）。答えるたびに、<b>黒</b>＝色も場所も合っている数、<b>白</b>＝色は合っているが場所がちがう数 が出ます。<br>{left}{right} で場所、{up}{down} で色を変え、{a} で答える。タッチは下の色をタップ。`,
  create(api){
    const pool=[...Array(K).keys()];const code=dup?Array.from({length:L},()=>Math.random()*K|0):TC2.shuffle(pool.slice()).slice(0,L);
    let rows=[],cur=new Array(L).fill(-1),sx=0;const AW=600,rh=Math.min(54,520/T),AH=150+rh*T+120,ox=(AW-L*rh*1.1-160)/2;
    function judge(gs){let bl=0,wh=0;const a=[],b=[];gs.forEach((v,i)=>{if(v===code[i])bl++;else{a.push(v);b.push(code[i])}});a.forEach(v=>{const j=b.indexOf(v);if(j>=0){wh++;b.splice(j,1)}});return [bl,wh]}
    function submit(G){if(cur.some(v=>v<0)){TC2.sfx('ng');api.msg('全部の場所に色を入れてね',1200);return}if(!dup&&new Set(cur).size<L){TC2.sfx('ng');api.msg('同じ色は使えません',1200);return}
      const r=judge(cur);rows.push([cur.slice(),r]);TC2.tone(440+r[0]*80,.08,'triangle',.14);
      if(r[0]===L){const n=rows.length;if(n<=Math.ceil(T/2))api.trophy('quick','半分以内の回数で当てた');G.reveal=true;G.end(n,{mode:'low',win:true,title:`${n} 回で正解`,label:'回数',unit:' 回',coins:Math.max(5,(T-n)*3+L*2)});return}
      if(rows.length>=T){G.reveal=true;G.end(null,{win:false,title:'ざんねん',coins:2,noBest:true});return}cur=new Array(L).fill(-1);sx=0}
    const peg=(c,x,y,r,v)=>{if(v<0){c.fillStyle='rgba(0,0,0,.1)';c.beginPath();c.arc(x,y,r*.45,0,7);c.fill();return}D.stone(c,x,y,r,CL[v],'#fff',false)};
    const palY=150+rh*T+40,pw=Math.min(64,(AW-40)/(K+2));
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f4f1ea',init(){},
      draw(G,c){D.text(c,'こたえ',ox,60,22,'#6b7280','left');for(let i=0;i<L;i++)G.reveal?peg(c,ox+110+i*rh*1.1,60,rh*.4,code[i]):(c.fillStyle='#4a4f5a',D.rr(c,ox+110+i*rh*1.1-rh*.4,60-rh*.4,rh*.8,rh*.8,8),c.fill(),D.text(c,'?',ox+110+i*rh*1.1,61,rh*.5,'#fff'));
        for(let k=0;k<T;k++){const y=130+k*rh,row=rows[k],act=k===rows.length&&!G.over;c.fillStyle=act?'#fff3df':k%2?'#efebe2':'#f7f4ee';D.rr(c,ox-20,y-rh/2+2,L*rh*1.1+190,rh-4,10);c.fill();
          D.text(c,String(k+1),ox-4,y,rh*.32,'#a39a88','right');const vals=row?row[0]:act?cur:null;for(let i=0;i<L;i++){const x=ox+20+i*rh*1.1;peg(c,x,y,rh*.38,vals?vals[i]:-1);if(act&&i===sx)D.ring(c,x,y,rh*.48,'#e9821c',3)}
          if(row){const [bl,wh]=row[1];for(let i=0;i<L;i++){const x=ox+20+L*rh*1.1+20+(i%3)*rh*.38,yy=y-rh*.18+(i/3|0)*rh*.36;c.fillStyle=i<bl?'#2b2f3a':i<bl+wh?'#fff':'rgba(0,0,0,.08)';c.strokeStyle='#888';c.lineWidth=1;c.beginPath();c.arc(x,yy,rh*.13,0,7);c.fill();if(i>=bl&&i<bl+wh)c.stroke()}}}
        const px0=(AW-pw*(K+2))/2;for(let v=0;v<K;v++)peg(c,px0+v*pw+pw/2,palY,pw*.36,v);
        c.fillStyle='#e0dacd';D.rr(c,px0+K*pw+4,palY-pw*.36,pw-8,pw*.72,10);c.fill();D.text(c,'もどす',px0+K*pw+pw/2,palY,pw*.22,'#2b2f3a');
        c.fillStyle='#e9821c';D.rr(c,px0+(K+1)*pw+4,palY-pw*.36,pw-8,pw*.72,10);c.fill();D.text(c,'こたえる',px0+(K+1)*pw+pw/2,palY,pw*.2,'#fff')},
      tap(G,x,y){const px0=(AW-pw*(K+2))/2;if(Math.abs(y-palY)<pw*.45){const v=Math.floor((x-px0)/pw);if(v>=0&&v<K){cur[sx]=v;sx=Math.min(L-1,sx+1);TC2.tone(500+v*40,.04,'sine',.1)}else if(v===K){sx=Math.max(0,cur[sx]<0?sx-1:sx);cur[sx]=-1}else if(v===K+1)submit(G);return}
        const k=Math.round((y-130)/rh);if(k===rows.length){const i=Math.round((x-ox-20)/(rh*1.1));if(i>=0&&i<L)sx=i}},
      btn(G,k){if(k==='left')sx=(sx+L-1)%L;else if(k==='right')sx=(sx+1)%L;else if(k==='up'||k==='down'){cur[sx]=((cur[sx]<0?(k==='up'?-1:0):cur[sx])+(k==='up'?1:K-1))%K;if(k==='down'&&cur[sx]<0)cur[sx]=K-1;TC2.tone(500+cur[sx]*40,.04,'sine',.1)}else if(k==='a')submit(G);else if(k==='b')cur[sx]=-1},
      tpad:{dpad:true,btns:['a','b']},hints:[['dir','場所・色'],['a','こたえる'],['b','消す']]});
  }};
};
})();
