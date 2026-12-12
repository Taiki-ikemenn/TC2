/* ならべ系ファミリー：盤の大きさ・k目・重力・ミゼール・ループ盤をパラメータで切りかえる */
(function(){
const D=TC2.draw;
TC2.fam.mnk=function(g,p){
  const W=p.w,H=p.h,K=p.k,GR=!!p.grav,MIS=!!p.mis,WR=!!p.wrap,N=W*H;
  const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
  const at=(b,x,y)=>{if(WR){x=(x%W+W)%W;y=(y%H+H)%H}else if(x<0||y<0||x>=W||y>=H)return -2;return b[y*W+x]};
  function run(b,i,pl){const x=i%W,y=i/W|0;let best=0,openSum=0,line=null;
    for(const [dx,dy] of DIRS){let a=1,cells=[i],o=0;
      for(const sg of [1,-1]){let n=1;while(n<K+1){const v=at(b,x+dx*n*sg,y+dy*n*sg);if(v!==pl)break;cells.push(((y+dy*n*sg)%H+H)%H*W+((x+dx*n*sg)%W+W)%W);a++;n++}if(at(b,x+dx*n*sg,y+dy*n*sg)===-1)o++}
      if(a>best){best=a;line=cells}openSum+=a>=2?a*a*(o+1):o*.3}
    return {best,line,openSum}}
  function dropCell(b,c){if(!GR)return b[c]===-1?c:-1;for(let r=H-1;r>=0;r--)if(b[r*W+c]===-1)return r*W+c;return -1}
  const rules=[`${W}×${H}の盤`,GR?'石は下から積もります（重力あり）':'',WR?'盤のはしは反対側とつながっています':'',MIS?`<b>先に${K}つ並べてしまった人の負け</b>（ミゼール）`:`縦・横・ななめに${K}つ並べたら勝ち`].filter(Boolean).join('。');
  TC2.board(g.id,{
    colors:['#e9821c','#2f5fc4'],names:['先手','後手'],depth:[1,1,1],
    help:rules+'。<br>'+(GR?'{dir} で列をえらび {a} で落とす。':'{dir} でマスをえらび {a} で置く。'),
    init(){return {b:new Array(N).fill(-1),t:0,n:0,w:null,line:null}},
    turn:s=>s.t,
    legal(s){if(s.w!=null)return [];const m=[];if(GR){for(let c=0;c<W;c++){const d=dropCell(s.b,c);if(d>=0)m.push(d)}}else for(let i=0;i<N;i++)if(s.b[i]===-1)m.push(i);return m},
    apply(s,m){const b=s.b.slice();b[m]=s.t;const r=run(b,m,s.t);let w=null,line=null;if(r.best>=K){w=MIS?1-s.t:s.t;line=r.line}else if(s.n+1>=N)w='draw';return {b,t:1-s.t,n:s.n+1,w,line,lm:m}},
    winner(s){return s.w},
    evaluate(){return 0},
    ai(s,lv){const me=s.t,op=1-me,ms=this.legal(s);if(ms.length===1)return ms[0];
      const near=m=>{if(s.n===0)return true;const x=m%W,y=m/W|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const v=at(s.b,x+dx,y+dy);if(v===0||v===1)return true}return false};
      let cand=GR||N<=36?ms:ms.filter(near);if(!cand.length)cand=ms;
      const sc=[];
      for(const m of cand){const b=s.b.slice();b[m]=me;const a=run(b,m,me);b[m]=op;const d=run(b,m,op);let v;
        if(!MIS){v=(a.best>=K?1e6:0)+(d.best>=K?5e5:0)+a.openSum*1.15+d.openSum+(a.best>=K-1?800:0)+(d.best>=K-1?700:0);
          if(lv===3&&GR&&m-W>=0&&a.best<K){const b2=s.b.slice();b2[m]=me;b2[m-W]=op;if(run(b2,m-W,op).best>=K)v-=4e5;b2[m-W]=me;if(run(b2,m-W,me).best>=K)v-=900}}
        else{v=(a.best>=K?-1e6:0)-a.openSum*3-a.best*a.best*40+d.openSum*.5;
          if(lv===3&&a.best<K){const rest=ms.filter(x=>x!==m);const b2=s.b.slice();b2[m]=me;const safe=rest.filter(x=>{if(GR&&x===m-W)return true;const b3=b2.slice();b3[x]=op;return run(b3,x,op).best<K}).length;if(safe===0&&rest.length)v+=2e5}}
        const cx=(m%W)-(W-1)/2,cy=((m/W)|0)-(H-1)/2;v-=(cx*cx+cy*cy)*.05;sc.push([v+(Math.random()*.01),m])}
      sc.sort((a,b)=>b[0]-a[0]);const pick=lv===3?0:lv===2?(Math.random()<.75?0:Math.min(1,sc.length-1)):Math.floor(Math.random()*Math.min(sc.length,5));
      if(lv===1&&sc[0][0]>=4e5&&Math.random()<.6)return sc[0][1];
      return sc[pick][1]},
    geom(v){TC2.gridFit(v,W,H,.08)},
    cells(s,v){return TC2.gridCells(v,W,H)},
    prefCell(s,cs){return cs[Math.floor(H/2)*W+Math.floor(W/2)]},
    input(s,k){if(GR){const d=dropCell(s.b,k%W);return d>=0?d:null}return s.b[k]===-1?k:null},
    sound(s){TC2.tone(s.t===1?560:440,.06,'sine',.18)},
    draw(c,s,v){const {bx,by,cs}=v,bw=cs*W,bh=cs*H;
      if(GR){c.fillStyle='#3d6fd1';D.rr(c,bx-cs*.18,by-cs*.18,bw+cs*.36,bh+cs*.36,cs*.25);c.fill();c.fillStyle='rgba(255,255,255,.18)';D.rr(c,bx-cs*.18,by-cs*.18,bw+cs*.36,cs*.3,cs*.2);c.fill()}
      else{D.wood(c,bx-cs*.18,by-cs*.18,bw+cs*.36,bh+cs*.36,'#f3dfb7','#e6c793',cs*.25);c.strokeStyle='rgba(90,60,30,.45)';c.lineWidth=Math.max(1,cs*.03);for(let i=0;i<=W;i++){c.beginPath();c.moveTo(bx+i*cs,by);c.lineTo(bx+i*cs,by+bh);c.stroke()}for(let i=0;i<=H;i++){c.beginPath();c.moveTo(bx,by+i*cs);c.lineTo(bx+bw,by+i*cs);c.stroke()}
        if(WR){c.setLineDash([cs*.12,cs*.12]);c.strokeStyle='#7a9a4a';c.lineWidth=cs*.05;c.strokeRect(bx-cs*.1,by-cs*.1,bw+cs*.2,bh+cs*.2);c.setLineDash([])}}
      for(let i=0;i<N;i++){const x=bx+(i%W+.5)*cs,y=by+((i/W|0)+.5)*cs,pl=s.b[i];
        if(pl===-1){if(GR){c.fillStyle='#f4f7fb';c.beginPath();c.arc(x,y,cs*.38,0,7);c.fill()}continue}
        let yy=y;if(GR&&i===s.lm&&v.anim<1){const a=Math.min(1,v.anim*2.2);yy=by+cs*.5+(y-by-cs*.5)*a*a}
        D.stone(c,x,yy,cs*.4,pl===0?'#e9821c':'#2f5fc4','#fff');if(i===s.lm)D.ring(c,x,yy,cs*.16,'rgba(255,255,255,.9)',cs*.05)}
      if(s.line){c.strokeStyle=MIS?'rgba(226,73,63,.85)':'rgba(43,47,58,.75)';c.lineWidth=cs*.1;c.lineCap='round';for(const i of s.line){c.beginPath();c.arc(bx+(i%W+.5)*cs,by+((i/W|0)+.5)*cs,cs*.44,0,7);c.stroke()}}
    }
  });
};
})();
