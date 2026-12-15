/* 人気ゲーム風ファミリー：タイピング・サバイバー・ジャンプアクション・スリングショット・モンスターバトル・じんちぬり・らせんおとし・ダッシュジャンプ */
(function(){
const D=TC2.draw,R=Math.random,CL=['#e2493f','#2f9ec4','#3fa56a','#f2a93b','#9b6fd6','#e07bb0'];const N={};
/* ---- タイピング（ローマ字） ---- */
const RT={'あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko','さ':'sa','し':'shi|si','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi|ti','つ':'tsu|tu','て':'te','と':'to','な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'ha','ひ':'hi','ふ':'fu|hu','へ':'he','ほ':'ho','ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'yu','よ':'yo','ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','を':'wo','ん':'nn','が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji|zi','ず':'zu','ぜ':'ze','ぞ':'zo','だ':'da','ぢ':'di','づ':'du','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo','ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po','ー':'-',
 'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha|sya','しゅ':'shu|syu','しょ':'sho|syo','ちゃ':'cha|tya','ちゅ':'chu|tyu','ちょ':'cho|tyo','にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひょ':'hyo','みゃ':'mya','りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎょ':'gyo','じゃ':'ja|zya','じゅ':'ju|zyu','じょ':'jo|zyo','びょ':'byo','ぴょ':'pyo','てぃ':'thi','ふぁ':'fa','ふぃ':'fi','ふぇ':'fe','ふぉ':'fo'};
const WORDS={food:['すし','らーめん','おにぎり','てんぷら','からあげ','たこやき','おこのみやき','うどん','そば','ぎょうざ','かれーらいす','はんばーぐ','おむらいす','さんどいっち','ぷりん','けーき','ちょこれーと','あいすくりーむ','みそしる','たまごやき','やきとり','すきやき','しゃぶしゃぶ','ぱんけーき','ぽてと'],
 animal:['いぬ','ねこ','うさぎ','ぞう','きりん','らいおん','ぱんだ','こあら','ぺんぎん','いるか','くじら','かめ','かえる','ひよこ','にわとり','りす','きつね','たぬき','くま','さる','しまうま','かば','ふくろう','はむすたー','ちょうちょ'],
 place:['とうきょう','おおさか','きょうと','ほっかいどう','おきなわ','なごや','よこはま','こうえん','がっこう','としょかん','えき','びょういん','ゆうえんち','すいぞくかん','どうぶつえん','うみ','やま','かわ','しま','もり'],
 game:['こんとろーらー','すたーと','せーぶ','ろーど','すてーじ','くりあ','ぼす','あいてむ','こいん','じゃんぷ','だっしゅ','ばとる','らんきんぐ','とろふぃー','みっしょん','あっぷでーと','ふれんど','おんらいん','ぽーず','れべるあっぷ']};
function tok(w){const t=[];for(let i=0;i<w.length;){if(w[i]==='っ'){t.push('っ');i++;continue}const two=w.slice(i,i+2);if(RT[two]){t.push(two);i+=2}else{t.push(w[i]);i++}}return t}
function opts(tks,i){const k=tks[i];if(k==='っ'){const nx=i+1<tks.length?opts(tks,i+1):['xtu'];return [...new Set(nx.map(o=>o[0]+o)),'xtu','ltu']}
  if(k==='ん'){const nx=tks[i+1];const ok1=!nx||!/^[aiueony]/.test((RT[nx]||'a').split('|')[0]);return ok1?['nn','n','xn']:['nn','xn']}return (RT[k]||k).split('|')}
N.typing=(api,p)=>{const AW=760,AH=520,TL=p.time||60,cat=p.cat||'food',minL=p.min||1,maxL=p.max||9;const pool=(cat==='mix'?Object.values(WORDS).flat():WORDS[cat]).filter(w=>w.length>=minL&&w.length<=maxL);
  let word,tks,ti,buf,typed,score=0,miss=0,t0=null,left=TL,chars=0,combo=0,kbd=false;
  function next(){word=pool[Math.floor(R()*pool.length)];tks=tok(word);ti=0;buf='';typed=''}next();
  function key(G,ch){if(G.over)return;if(t0==null)t0=G.t;ch=ch.toLowerCase();if(ti>=tks.length)return;
    const tryB=buf+ch;let o=opts(tks,ti);if(o.some(x=>x.startsWith(tryB))){buf=tryB;if(o.includes(buf)&&!o.some(x=>x!==buf&&x.startsWith(buf))){typed+=buf;buf='';ti++}TC2.tone(900,.015,'square',.03);chars++}
    else if(tks[ti]==='ん'&&buf==='n'&&o.includes('n')){typed+='n';buf='';ti++;key(G,ch);return}
    else{miss++;combo=0;TC2.tone(180,.05,'square',.05)}
    if(ti>=tks.length){score+=tks.length*10+Math.min(combo,20)*2;combo++;TC2.tone(1200,.05,'sine',.08);left=Math.min(TL,left+(p.bonus?1:0));next()}}
  const kd=e=>{if(e.key.length===1&&/[a-zA-Z\-]/.test(e.key)&&TC2.curGame&&!TC2.curGame.api.paused){e.preventDefault();e.stopImmediatePropagation();kbd=true;key(GG,e.key)}};addEventListener('keydown',kd,true);let GG;
  const ROWS=['qwertyuiop','asdfghjkl-','zxcvbnm'];
  const res=TC2.arcade(api,{W:AW,H:AH,bg:'#fdf6ec',coinDiv:20,init(G){GG=G},
    step(G,dt){if(t0!=null){left-=dt;if(left<=0){const kps=(chars/TL).toFixed(1);if(score>=300)api.trophy('300','300点');G.end(score,{title:`${score} 点`,lines:[['打った文字',String(chars)],['1秒あたり',kps+' 文字'],['ミス',String(miss)]]});removeEventListener('keydown',kd,true)}}},
    draw(G,c){D.text(c,`のこり ${Math.ceil(left)} 秒`,AW-20,34,22,'#e2493f','right');D.text(c,`${score} 点`,20,34,24,'#2b2f3a','left');
      c.fillStyle='#fff';D.rr(c,60,70,AW-120,170,24);c.fill();D.text(c,word,AW/2,135,48,'#2b2f3a');
      let rest='';for(let i=ti;i<tks.length;i++)rest+=opts(tks,i)[0];const shown=typed+(rest.startsWith(buf)?rest:buf+rest.slice(buf.length));
      c.font='700 26px monospace';const w=c.measureText(shown).width;let x=AW/2-w/2;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#e9821c';c.fillText(typed+buf,x,200);x+=c.measureText(typed+buf).width;c.fillStyle='#9aa0aa';c.fillText(rest.slice(buf.length?0:0).slice(rest.startsWith(buf)?buf.length:0),x,200);
      if(t0==null)D.text(c,'ローマ字で打つとスタート',AW/2,265,20,'#8a7a62');
      if(!kbd){const kw=62,kh=52;ROWS.forEach((r,ri)=>{const ox=(AW-r.length*kw)/2;[...r].forEach((ch,ci)=>{c.fillStyle='#fff';D.rr(c,ox+ci*kw+3,290+ri*kh+3,kw-6,kh-6,10);c.fill();D.text(c,ch.toUpperCase(),ox+ci*kw+kw/2,290+ri*kh+kh/2,20,'#2b2f3a')})})}},
    tap(G,x,y){if(kbd)return;const kw=62,kh=52;const ri=Math.floor((y-290)/kh);if(ri<0||ri>2)return;const r=ROWS[ri],ox=(AW-r.length*kw)/2,ci=Math.floor((x-ox)/kw);if(ci>=0&&ci<r.length)key(G,r[ci])},
    tpad:false,hints:[['start','ポーズ']]});const oD=res.destroy;res.destroy=()=>{removeEventListener('keydown',kd,true);oD&&oD()};return res};
/* ---- サバイバー ---- */
N.survivor=(api,p)=>{const AW=760,AH=520,goal=p.goal||180,rate=p.rate||1,hp0=p.hp||5;let P={x:0,y:0,hp:hp0,inv:0},E=[],B=[],X=[],t=0,lv=1,xp=0,need=5,kills=0,spawn=0,choose=null;
  const st={dmg:1,rate:1.0,spd:180,multi:1,orb:0,pierce:0,mag:60};let cool=0,oa=0;
  const UP=[['こうげき力アップ',()=>st.dmg+=.6],['うつ速さアップ',()=>st.rate*=1.25],['いどう速さアップ',()=>st.spd+=30],['弾を1つふやす',()=>st.multi++],['まわる刃を1つふやす',()=>st.orb++],['弾がつらぬく',()=>st.pierce++],['体力回復',()=>P.hp=Math.min(hp0+3,P.hp+2)],['ジェムを引きよせる',()=>st.mag+=50]];
  function lvup(){choose=TC2.shuffle(UP.slice()).slice(0,3);TC2.sfx('ok')}
  return TC2.arcade(api,{W:AW,H:AH,bg:p.bg||'#dfe9d0',coinDiv:15,init(){},
    step(G,dt){if(choose)return;t+=dt;P.inv-=dt;const a=api.axis();let vx=a.x,vy=a.y;if(G.ptr&&G.px!=null){vx=(G.px-AW/2)/100;vy=(G.py-AH/2)/100}const l=Math.hypot(vx,vy);if(l>1){vx/=l;vy/=l}P.x+=vx*st.spd*dt;P.y+=vy*st.spd*dt;
      spawn-=dt;if(spawn<=0){spawn=Math.max(.08,.9-t/150)/rate;const a2=R()*7,d=480;const tough=1+t/40;E.push({x:P.x+Math.cos(a2)*d,y:P.y+Math.sin(a2)*d,hp:tough*(R()<.1?4:1),r:R()<.1?20:12,v:(50+R()*30)*(1+t/300)})}
      cool-=dt;if(cool<=0&&E.length){cool=.7/st.rate;const tg=E.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];const an=Math.atan2(tg.y-P.y,tg.x-P.x);for(let k=0;k<st.multi;k++){const aa=an+(k-(st.multi-1)/2)*.18;B.push({x:P.x,y:P.y,vx:Math.cos(aa)*420,vy:Math.sin(aa)*420,t:1.2,p:st.pierce})}}
      B.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt});oa+=dt*3;
      for(const e of E){const an=Math.atan2(P.y-e.y,P.x-e.x);e.x+=Math.cos(an)*e.v*dt;e.y+=Math.sin(an)*e.v*dt;
        for(const b of B)if(b.t>0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+4){e.hp-=st.dmg;if(b.p>0)b.p--;else b.t=0;break}
        for(let k=0;k<st.orb;k++){const aa=oa+k*Math.PI*2/st.orb;if(Math.hypot(P.x+Math.cos(aa)*70-e.x,P.y+Math.sin(aa)*70-e.y)<e.r+10)e.hp-=st.dmg*dt*4}
        if(e.hp<=0&&!e.dead){e.dead=1;kills++;X.push({x:e.x,y:e.y,v:e.r>15?3:1})}
        if(!e.dead&&P.inv<=0&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+12){P.hp--;P.inv=.8;TC2.sfx('hit');if(P.hp<=0){G.end(Math.floor(t),{title:`${Math.floor(t)} 秒`,label:'生きのびた時間',unit:' 秒',lines:[['たおした数',String(kills)],['レベル',String(lv)]]});return}}}
      E=E.filter(e=>!e.dead);B=B.filter(b=>b.t>0);
      for(const x of X){const d=Math.hypot(x.x-P.x,x.y-P.y);if(d<st.mag){x.x+=(P.x-x.x)*dt*8;x.y+=(P.y-x.y)*dt*8}if(d<16){x.got=1;xp+=x.v;if(xp>=need){xp-=need;lv++;need=Math.round(need*1.35+2);lvup()}}}X=X.filter(x=>!x.got);
      if(t>=goal){api.win();api.trophy('goal','最後まで生きのびた');G.end(Math.floor(t),{win:true,title:'生きのびた',label:'時間',unit:' 秒',lines:[['たおした数',String(kills)],['レベル',String(lv)]],coins:30})}},
    draw(G,c){const ox=AW/2-P.x,oy=AH/2-P.y;c.save();c.translate(ox,oy);c.strokeStyle='rgba(0,0,0,.06)';const gx=Math.floor((P.x-AW)/60)*60,gy=Math.floor((P.y-AH)/60)*60;for(let x=gx;x<P.x+AW;x+=60){c.beginPath();c.moveTo(x,P.y-AH);c.lineTo(x,P.y+AH);c.stroke()}for(let y=gy;y<P.y+AH;y+=60){c.beginPath();c.moveTo(P.x-AW,y);c.lineTo(P.x+AW,y);c.stroke()}
      c.fillStyle='#2aa198';X.forEach(x=>{c.beginPath();c.moveTo(x.x,x.y-6);c.lineTo(x.x+5,x.y);c.lineTo(x.x,x.y+6);c.lineTo(x.x-5,x.y);c.fill()});
      E.forEach(e=>{c.fillStyle=e.r>15?'#7a3a8a':'#a05aa0';c.beginPath();c.arc(e.x,e.y,e.r,0,7);c.fill();c.fillStyle='#fff';c.fillRect(e.x-5,e.y-3,3,3);c.fillRect(e.x+2,e.y-3,3,3)});
      c.fillStyle='#ffe28a';B.forEach(b=>{c.beginPath();c.arc(b.x,b.y,4,0,7);c.fill()});for(let k=0;k<st.orb;k++){const aa=oa+k*Math.PI*2/st.orb;c.fillStyle='#c8d0dc';c.beginPath();c.arc(P.x+Math.cos(aa)*70,P.y+Math.sin(aa)*70,9,0,7);c.fill()}
      if(P.inv<=0||Math.floor(G.t*12)%2){c.fillStyle='#2f5fc4';c.beginPath();c.arc(P.x,P.y,13,0,7);c.fill()}c.restore();
      c.fillStyle='rgba(0,0,0,.15)';c.fillRect(0,0,AW,8);c.fillStyle='#2aa198';c.fillRect(0,0,AW*xp/need,8);D.text(c,`${Math.floor(t)} / ${goal} 秒　Lv${lv}　体力 ${'■'.repeat(Math.max(0,P.hp))}`,16,26,16,'#2b2f3a','left');
      if(choose){c.fillStyle='rgba(20,25,40,.6)';c.fillRect(0,0,AW,AH);D.text(c,'レベルアップ！ えらんでね',AW/2,120,28,'#fff');choose.forEach((u,i)=>{c.fillStyle=i===(G.sel||0)?'#fff3df':'#fff';D.rr(c,100+i*200,180,180,150,18);c.fill();if(i===(G.sel||0)){c.strokeStyle='#e9821c';c.lineWidth=5;c.stroke()}D.text(c,u[0],190+i*200,255,16,'#2b2f3a')})}},
    btn(G,k){if(!choose)return;if(k==='left')G.sel=((G.sel||0)+2)%3;if(k==='right')G.sel=((G.sel||0)+1)%3;if(k==='a'){choose[G.sel||0][1]();choose=null}},
    tap(G,x,y){if(!choose)return;const i=Math.floor((x-100)/200);if(y>180&&y<330&&i>=0&&i<3){choose[i][1]();choose=null}},tpad:{dpad:true,btns:['a']},hints:[['dir','うごく'],['a','えらぶ（レベルアップ）'],['start','ポーズ']]})};
/* ---- ジャンプアクション ---- */
N.plat=(api,p)=>{const AW=760,AH=460,L=p.len||60,gapF=p.gaps||.15,enF=p.en||.12,sp=p.sp||1;const T=40;let ground=[],plats=[],coins=[],en=[],P,camX=0,score=0,lives=3,done=false;
  (function gen(){for(let i=0;i<L;i++){const gap=i>5&&i<L-6&&R()<gapF&&ground[i-1]!==null;ground.push(gap?null:(i>5&&R()<.15?(ground[i-1]||9)+(R()<.5?-1:1):9));if(ground[i]!=null)ground[i]=Math.max(7,Math.min(10,ground[i]))}
    for(let i=8;i<L-8;i+=3+Math.floor(R()*4)){const h=(ground[i]||9)-3-Math.floor(R()*2);plats.push({x:i,y:h,w:2+Math.floor(R()*3)});for(let k=0;k<2;k++)coins.push({x:(i+k+.5)*T,y:(h-1+.5)*T})}
    for(let i=10;i<L-8;i++)if(ground[i]!=null&&R()<enF)en.push({x:i*T,y:ground[i]*T-14,vx:-50*sp,alive:true})})();
  function reset(){P={x:2*T,y:5*T,vx:0,vy:0,on:false}}reset();
  const solidAt=(x,y)=>{const c=Math.floor(x/T),r=Math.floor(y/T);if(c<0)return true;if(c>=L)return false;const g=ground[c];if(g!=null&&r>=g)return true;return plats.some(q=>c>=q.x&&c<q.x+q.w&&r===q.y)};
  return TC2.arcade(api,{W:AW,H:AH,bg:p.sky||'#bfe3f7',coinDiv:5,init(){},
    step(G,dt){const a=api.axis();let ax=a.x;if(G.ptr&&G.px!=null)ax=G.px<AW*.3?-1:G.px>AW*.6?1:0;P.vx+=(ax*200*sp-P.vx)*Math.min(1,dt*10);P.vy+=1500*dt;
      let nx=P.x+P.vx*dt;if(solidAt(nx+(P.vx>0?12:-12),P.y-4)||solidAt(nx+(P.vx>0?12:-12),P.y-26))nx=P.x;P.x=nx;let ny=P.y+P.vy*dt;P.on=false;
      if(P.vy>0&&(solidAt(P.x-10,ny)||solidAt(P.x+10,ny))){ny=Math.floor(ny/T)*T;P.vy=0;P.on=true}else if(P.vy<0&&(solidAt(P.x-10,ny-30)||solidAt(P.x+10,ny-30))){P.vy=0;ny=P.y}P.y=ny;
      camX=Math.max(0,Math.min(L*T-AW,P.x-AW*.35));
      coins.forEach(c=>{if(!c.got&&Math.hypot(c.x-P.x,c.y-(P.y-16))<22){c.got=1;score+=10;TC2.tone(1200,.04,'square',.05)}});
      for(const e of en){if(!e.alive)continue;e.x+=e.vx*dt;const c=Math.floor((e.x+(e.vx>0?14:-14))/T);if(ground[c]==null||solidAt(e.x+(e.vx>0?16:-16),e.y-4))e.vx*=-1;
        if(Math.abs(e.x-P.x)<24&&Math.abs(e.y-(P.y-16))<24){if(P.vy>0&&P.y<e.y){e.alive=false;P.vy=-450;score+=50;TC2.tone(500,.06,'square',.06)}else return die(G)}}
      if(P.y>AH+60)return die(G);
      if(P.x>=(L-3)*T&&!done){done=true;api.win();api.trophy('goal','ゴール');score+=lives*100;G.end(score,{win:true,title:'ゴール',coins:20})}},
    draw(G,c){c.save();c.translate(-camX,0);for(let i=0;i<L;i++){const g=ground[i];if(g==null)continue;c.fillStyle='#7fbf6a';c.fillRect(i*T,g*T,T+.5,8);c.fillStyle='#b98a5a';c.fillRect(i*T,g*T+8,T+.5,AH)}
      plats.forEach(q=>{c.fillStyle='#d08a4a';c.fillRect(q.x*T,q.y*T,q.w*T,T*.6);c.strokeStyle='rgba(0,0,0,.15)';for(let k=0;k<q.w;k++)c.strokeRect(q.x*T+k*T,q.y*T,T,T*.6)});
      coins.forEach(k=>{if(!k.got){c.fillStyle='#f5c23b';c.beginPath();c.ellipse(k.x,k.y,8*Math.abs(Math.sin(G.t*3))+2,10,0,0,7);c.fill()}});
      en.forEach(e=>{if(!e.alive)return;c.fillStyle='#8a4a2a';c.beginPath();c.arc(e.x,e.y,14,Math.PI,0);c.lineTo(e.x+14,e.y+12);c.lineTo(e.x-14,e.y+12);c.fill();c.fillStyle='#fff';c.fillRect(e.x-7,e.y-5,4,4);c.fillRect(e.x+3,e.y-5,4,4)});
      c.fillStyle='#fff';c.fillRect((L-3)*T,ground[L-3]!=null?ground[L-3]*T-160:200,4,160);c.fillStyle='#3fa56a';c.beginPath();c.moveTo((L-3)*T+4,(ground[L-3]||9)*T-160);c.lineTo((L-3)*T+40,(ground[L-3]||9)*T-145);c.lineTo((L-3)*T+4,(ground[L-3]||9)*T-130);c.fill();
      c.fillStyle='#e2493f';D.rr(c,P.x-11,P.y-32,22,32,7);c.fill();c.fillStyle='#ffe0c0';c.fillRect(P.x-7,P.y-26,14,10);c.restore();
      D.text(c,`${score}　${'●'.repeat(lives)}　${Math.min(100,Math.floor(P.x/((L-3)*T)*100))}%`,16,24,18,'#2b2f3a','left')},
    btn(G,k){if((k==='a'||k==='up'||k==='b')&&P.on){P.vy=-640;TC2.tone(600,.04,'sine',.08)}},tap(G,x){if(x>AW*.3&&x<AW*.6&&P.on){P.vy=-640}},tpad:{dpad:true,btns:['a']},hints:[['dir','いどう'],['a','ジャンプ'],['start','ポーズ']]});
  function die(G){lives--;TC2.sfx('hit');if(lives<=0){G.end(score,{title:`${score} 点`,lines:[['すすんだ',Math.floor(P.x/((L-3)*T)*100)+'%']]});return}reset()}};
/* ---- スリングショット ---- */
N.sling=(api,p)=>{const AW=860,AH=480,LV=p.lv||5,shots0=p.shots||4,wind=p.wind||0;const GY=AH-40,SX=120,SY=GY-90;let lv=0,shots,targets,boxes,ball=null,aim={a:-.6,pw:.6},score=0,wd=0;
  function build(){lv++;shots=shots0;boxes=[];targets=[];wd=(R()-.5)*wind*40;const n=2+Math.min(4,lv);for(let k=0;k<n;k++){const x=470+k*(300/n)+R()*30,h=1+Math.floor(R()*(2+lv/2));for(let j=0;j<h;j++)boxes.push({x,y:GY-20-j*40,hp:j===h-1&&R()<.3?2:1});targets.push({x,y:GY-20-h*40,alive:true})}}build();
  function settle(){for(const b of boxes.sort((a,c)=>c.y-a.y)){let floor=GY-20;for(const o of boxes)if(o!==b&&Math.abs(o.x-b.x)<36&&o.y>b.y)floor=Math.min(floor,o.y-40);b.y=floor}for(const t of targets){if(!t.alive)continue;let floor=GY-20;for(const o of boxes)if(Math.abs(o.x-t.x)<36)floor=Math.min(floor,o.y-40);if(t.y<floor-1)t.fall=true;t.y=floor}}
  function fire(){if(ball||shots<=0)return;shots--;const s=300+aim.pw*520;ball={x:SX,y:SY,vx:Math.cos(aim.a)*s,vy:Math.sin(aim.a)*s,t:0};TC2.tone(300,.08,'triangle',.1)}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#cfe8f7',coinDiv:20,init(){},
    step(G,dt){const a=api.axis();aim.a=Math.max(-1.4,Math.min(.2,aim.a+a.y*1.2*dt));aim.pw=Math.max(.1,Math.min(1,aim.pw+a.x*.8*dt));
      if(G.ptr&&G.px!=null&&!ball){const dx=SX-G.px,dy=SY-G.py;aim.a=Math.max(-1.4,Math.min(.2,Math.atan2(dy,dx)));aim.pw=Math.max(.1,Math.min(1,Math.hypot(dx,dy)/180))}
      if(ball){ball.vy+=600*dt;ball.vx+=wd*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.t+=dt;
        for(const b of boxes)if(!b.dead&&Math.abs(ball.x-b.x)<26&&Math.abs(ball.y-b.y)<26){b.hp--;if(b.hp<=0){b.dead=1;score+=20}ball.vx*=.5;ball.vy*=-.3;TC2.tone(200,.05,'square',.06)}
        for(const t of targets)if(t.alive&&Math.hypot(ball.x-t.x,ball.y-t.y)<28){t.alive=false;score+=100;TC2.sfx('ok')}
        if(ball.y>GY||ball.x>AW+40||ball.t>5){boxes=boxes.filter(b=>!b.dead);settle();targets.forEach(t=>{if(t.fall&&t.alive){t.alive=false;score+=100}});ball=null;
          if(targets.every(t=>!t.alive)){score+=shots*50;if(lv>=LV){api.win();api.trophy('all','全ステージクリア');G.end(score,{win:true,title:'クリア',coins:25});return}api.msg(`ステージ ${lv+1}`,1000);build()}
          else if(shots<=0){G.end(score,{title:`${score} 点`,lines:[['ステージ',lv+' / '+LV]]})}}}},
    draw(G,c){c.fillStyle='#8fcf7a';c.fillRect(0,GY,AW,40);c.fillStyle='#8a5a2a';c.fillRect(SX-6,SY,12,GY-SY);c.fillRect(SX-20,SY-20,8,26);c.fillRect(SX+12,SY-20,8,26);
      boxes.forEach(b=>{if(b.dead)return;c.fillStyle=b.hp>1?'#8a8f9a':'#c99a5a';D.rr(c,b.x-20,b.y-20,40,40,4);c.fill();c.strokeStyle='rgba(0,0,0,.2)';c.strokeRect(b.x-20,b.y-20,40,40)});
      targets.forEach(t=>{if(!t.alive)return;c.fillStyle='#7fd06a';c.beginPath();c.arc(t.x,t.y,18,0,7);c.fill();c.fillStyle='#fff';c.fillRect(t.x-8,t.y-6,5,5);c.fillRect(t.x+3,t.y-6,5,5)});
      if(!ball){const s=300+aim.pw*520;let x=SX,y=SY,vx=Math.cos(aim.a)*s,vy=Math.sin(aim.a)*s;c.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<22;i++){vy+=600*.04;vx+=wd*.04;x+=vx*.04;y+=vy*.04;c.beginPath();c.arc(x,y,2.5,0,7);c.fill()}c.fillStyle='#e2493f';c.beginPath();c.arc(SX,SY,12,0,7);c.fill()}
      else{c.fillStyle='#e2493f';c.beginPath();c.arc(ball.x,ball.y,12,0,7);c.fill()}
      D.text(c,`ステージ ${lv}/${LV}　のこり ${shots} 発　${score} 点${wd?`　風 ${wd>0?'→':'←'}`:''}`,16,26,18,'#2b2f3a','left')},
    btn(G,k){if(k==='a')fire()},up(G){fire()},tpad:{dpad:true,btns:['a']},hints:[['dir','上下で角度・左右でパワー'],['a','とばす'],['start','ポーズ']]})};
/* ---- モンスターバトル ---- */
const TY=['ほのお','みず','くさ','でんき','いわ'];const ADV={0:2,1:0,2:1,3:1,4:3};
const MON=[['ヒノコロ',0,'#e2493f'],['アクアン',1,'#2f9ec4'],['リーフィ',2,'#3fa56a'],['ピリリ',3,'#f5c23b'],['ゴロック',4,'#8a7a6a'],['ホムラン',0,'#f2a93b'],['ミズタマ',1,'#4fb3e8'],['モリモ',2,'#7fbf4a'],['バチット',3,'#e0c020'],['ガンセキ',4,'#6a6a7a']];
N.battle=(api,p)=>{const AW=760,AH=520,team=p.team||3,lvG=p.lv||5,stages=p.st||3,ai=p.ai||2;const mk=(i,l)=>{const m=MON[i];return {n:m[0],ty:m[1],c:m[2],lv:l,mhp:20+l*4,hp:20+l*4,atk:5+l*1.2,moves:[['たいあたり',-1,6],[TY[m[1]]+'わざ',m[1],9],[TY[(m[1]+2)%5]+'わざ',(m[1]+2)%5,8]]}};
  let st=1,mine=TC2.shuffle([...Array(10).keys()]).slice(0,team).map(i=>mk(i,lvG)),foe,mi=0,fi=0,sel=0,menu='move',log='バトルスタート！',busy=false,wins=0;
  function newFoe(){foe=TC2.shuffle([...Array(10).keys()]).slice(0,team).map(i=>mk(i,lvG+st-1));fi=0}newFoe();
  const mult=(mt,dt)=>mt<0?1:ADV[mt]===dt?2:ADV[dt]===mt?.5:1;
  function hit(a,d,mv){const m=mult(mv[1],d.ty);const dmg=Math.max(1,Math.round(mv[2]*a.atk/6*m*(0.85+R()*.3)));d.hp=Math.max(0,d.hp-dmg);return `${a.n}の${mv[0]}！${m>1?' こうかばつぐん！':m<1?' いまひとつ…':''}（${dmg}）`}
  function foeMove(){const f=foe[fi],me=mine[mi];let mv=f.moves[Math.floor(R()*3)];if(ai>=2){mv=f.moves.slice().sort((a,b)=>mult(b[1],me.ty)*b[2]-mult(a[1],me.ty)*a[2])[ai===3?0:Math.floor(R()*2)]}return hit(f,me,mv)}
  function turn(G,i){if(busy)return;busy=true;const me=mine[mi],f=foe[fi];log=hit(me,f,me.moves[i]);TC2.tone(500,.06,'square',.06);
    api.after(700,()=>{if(f.hp<=0){log=`${f.n}はたおれた！`;TC2.sfx('ok');const nx=foe.findIndex(x=>x.hp>0);if(nx<0){wins++;if(st>=stages){api.win();api.trophy('champ','チャンピオン');G.end(wins,{win:true,title:'チャンピオン！',label:'勝ったバトル',unit:' 回',coins:30});return}st++;mine.forEach(m=>m.hp=Math.min(m.mhp,m.hp+Math.round(m.mhp*.5)));api.msg(`バトル ${st} / ${stages}`,1200);newFoe();busy=false;return}fi=nx;busy=false;return}
      log=foeMove();TC2.tone(300,.06,'square',.06);api.after(700,()=>{if(me.hp<=0){log=`${me.n}はたおれた…`;const nx=mine.findIndex(x=>x.hp>0);if(nx<0){G.end(wins,{win:false,title:'まけてしまった',label:'勝ったバトル',unit:' 回'});return}mi=nx}busy=false})})}
  function swap(G,i){if(busy||i===mi||mine[i].hp<=0)return;busy=true;mi=i;log=`${mine[i].n}にこうたい！`;menu='move';api.after(600,()=>{log=foeMove();api.after(600,()=>{if(mine[mi].hp<=0){const nx=mine.findIndex(x=>x.hp>0);if(nx<0){G.end(wins,{win:false,title:'まけてしまった'});return}mi=nx}busy=false})})}
  const mon=(c,m,x,y,s,flip)=>{c.fillStyle=m.c;c.beginPath();c.ellipse(x,y,46*s,40*s,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+(flip?-14:14)*s,y-10*s,9*s,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(x+(flip?-16:16)*s,y-10*s,4*s,0,7);c.fill();
    if(m.ty===0){c.fillStyle='#f5c23b';c.beginPath();c.moveTo(x-10*s,y-36*s);c.lineTo(x,y-62*s);c.lineTo(x+10*s,y-36*s);c.fill()}if(m.ty===2){c.fillStyle='#2a7a3a';c.beginPath();c.ellipse(x,y-44*s,10*s,18*s,.4,0,7);c.fill()}if(m.ty===3){c.strokeStyle='#2b2f3a';c.lineWidth=3;c.beginPath();c.moveTo(x-20*s,y-38*s);c.lineTo(x-30*s,y-62*s);c.moveTo(x+20*s,y-38*s);c.lineTo(x+30*s,y-62*s);c.stroke()}};
  const bar=(c,x,y,m)=>{c.fillStyle='#fff';D.rr(c,x,y,230,58,12);c.fill();D.text(c,`${m.n}  Lv${m.lv}  ${TY[m.ty]}`,x+12,y+18,15,'#2b2f3a','left');c.fillStyle='#ddd';c.fillRect(x+12,y+34,206,10);c.fillStyle=m.hp/m.mhp>.5?'#3fa56a':m.hp/m.mhp>.2?'#f2a93b':'#e2493f';c.fillRect(x+12,y+34,206*m.hp/m.mhp,10);D.text(c,`${m.hp}/${m.mhp}`,x+218,y+18,12,'#6b7280','right')};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#e8f2e0',coinDiv:1,init(){},
    draw(G,c){c.fillStyle='#c8e0b0';c.beginPath();c.ellipse(560,180,120,30,0,0,7);c.ellipse(200,330,130,32,0,0,7);c.fill();mon(c,foe[fi],560,140,1,true);mon(c,mine[mi],200,290,1.2,false);bar(c,40,40,foe[fi]);bar(c,490,250,mine[mi]);
      D.text(c,`バトル ${st}/${stages}`,AW-20,24,15,'#6b7280','right');c.fillStyle='#fff';D.rr(c,20,370,AW-40,130,16);c.fill();D.text(c,log,40,395,17,'#2b2f3a','left');
      const items=menu==='move'?[...mine[mi].moves.map(m=>`${m[0]}（${m[1]<0?'ノーマル':TY[m[1]]}）`),'こうたい']:[...mine.map((m,i)=>`${m.n} ${m.hp}/${m.mhp}`),'もどる'];
      items.forEach((t,i)=>{const x=40+(i%2)*350,y=420+Math.floor(i/2)*38;c.fillStyle=i===sel?'#fff1dc':'#f4f4f4';D.rr(c,x,y,330,32,10);c.fill();if(i===sel){c.strokeStyle='#e9821c';c.lineWidth=3;c.stroke()}D.text(c,t,x+14,y+16,15,'#2b2f3a','left')})},
    btn(G,k){const n=menu==='move'?4:mine.length+1;if(k==='left'||k==='right')sel=sel^1;if(k==='up')sel=Math.max(0,sel-2);if(k==='down')sel=Math.min(n-1,sel+2);sel=Math.min(sel,n-1);if(k==='b'&&menu==='swap'){menu='move';sel=0}
      if(k==='a'){if(menu==='move'){if(sel===3){menu='swap';sel=0}else turn(G,sel)}else{if(sel===mine.length){menu='move';sel=0}else swap(G,sel)}}},
    tap(G,x,y){const n=menu==='move'?4:mine.length+1;for(let i=0;i<n;i++){const bx=40+(i%2)*350,by=420+Math.floor(i/2)*38;if(x>bx&&x<bx+330&&y>by&&y<by+32){sel=i;this.btn(G,'a')}}},
    tpad:false,hints:[['dir','えらぶ'],['a','けってい'],['b','もどる']]})};
/* ---- じんちぬり ---- */
N.paint=(api,p)=>{const n=p.n||50,nb=p.npc||3,sp=p.sp||1,goal=p.goal||40;let own=new Int8Array(n*n).fill(-1),trail=new Int8Array(n*n).fill(-1),pl=[],acc=0;const cs=600/n;
  const add=(x,y,c)=>{const id=pl.length;pl.push({x,y,d:[1,0],c,id,alive:true,out:0,turnT:0});const r=id===0?2:1;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)own[(y+dy)*n+x+dx]=id};let lives=3,tick=0;add(n>>2,n>>1,'#2f5fc4');const sp0=[[3*n>>2,n>>1],[n>>1,n>>2],[n>>1,3*n>>2],[n>>2,n>>2]];for(let i=0;i<nb;i++)add(sp0[i][0],sp0[i][1],CL[(i+0)%CL.length===1?3:i]);
  const me=pl[0];let nd=[1,0];
  function claim(q){const id=q.id;const fill=new Uint8Array(n*n);const st=[];for(let i=0;i<n;i++){st.push(i,(n-1)*n+i,i*n,i*n+n-1)}while(st.length){const k=st.pop();if(fill[k]||own[k]===id||trail[k]===id)continue;fill[k]=1;const x=k%n,y=k/n|0;if(x>0)st.push(k-1);if(x<n-1)st.push(k+1);if(y>0)st.push(k-n);if(y<n-1)st.push(k+n)}
    for(let k=0;k<n*n;k++){if(trail[k]===id)trail[k]=-1;if(!fill[k])own[k]=id}}
  function kill(q){q.alive=false;for(let k=0;k<n*n;k++){if(trail[k]===q.id)trail[k]=-1;if(own[k]===q.id)own[k]=-1}}
  const pct=id=>{let c=0;for(let k=0;k<n*n;k++)if(own[k]===id)c++;return c/(n*n)*100};
  return TC2.arcade(api,{W:620,H:650,bg:'#f4f4f6',coinDiv:2,init(){},
    step(G,dt){acc+=dt;if(acc<.08/sp)return;acc=0;tick++;if(!(nd[0]===-me.d[0]&&nd[1]===-me.d[1]))me.d=nd;
      for(const q of pl){if(!q.alive||q===me)continue;q.turnT--;const inOwn=own[q.y*n+q.x]===q.id;if(q.turnT<=0){q.turnT=3+Math.floor(R()*6);const ds=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!(d[0]===-q.d[0]&&d[1]===-q.d[1]));q.d=ds[Math.floor(R()*ds.length)];if(!inOwn&&q.out>8+Math.floor(R()*8)){let best=null,bd=1e9;for(let k=0;k<n*n;k+=3)if(own[k]===q.id){const d=Math.abs(k%n-q.x)+Math.abs((k/n|0)-q.y);if(d<bd){bd=d;best=k}}if(best!=null){const tx=best%n,ty=best/n|0;q.d=Math.abs(tx-q.x)>Math.abs(ty-q.y)?[Math.sign(tx-q.x),0]:[0,Math.sign(ty-q.y)]}}}
        for(let t2=0;t2<4;t2++){const nx=q.x+q.d[0],ny=q.y+q.d[1];const bad=nx<0||ny<0||nx>=n||ny>=n||trail[ny*n+nx]===q.id||(trail[ny*n+nx]===0&&R()<.85);if(!bad)break;q.turnT=0;q.d=[-q.d[1],q.d[0]]}}
      for(const q of pl){if(!q.alive||(q!==me&&tick%2)||(!q.d[0]&&!q.d[1]))continue;const nx=q.x+q.d[0],ny=q.y+q.d[1];if(nx<0||ny<0||nx>=n||ny>=n){if(q===me){me.d=[0,0];nd=[0,0]}continue}const k=ny*n+nx;
        if(trail[k]>=0){const v=pl[trail[k]];if(v===q){kill(q);continue}kill(v);if(v===me)break}
        q.x=nx;q.y=ny;if(own[k]===q.id){if(q.out){claim(q);q.out=0;if(q===me)TC2.tone(600,.06,'sine',.08)}}else{trail[k]=q.id;q.out++}}
      if(!me.alive){TC2.sfx('hit');lives--;if(lives<=0){G.end(+pct(0).toFixed(1),{title:'やられた',label:'とった広さ',unit:' %'});return}api.msg(`やられた！ のこり ${lives}`,1200);for(let k=0;k<n*n;k++)if(trail[k]===0)trail[k]=-1;me.alive=true;me.out=0;me.x=n>>2;me.y=n>>1;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)own[(me.y+dy)*n+me.x+dx]=0}
      pl.forEach(q=>{if(!q.alive&&q!==me&&R()<.02){q.alive=true;q.x=2+Math.floor(R()*(n-4));q.y=2+Math.floor(R()*(n-4));q.out=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(own[(q.y+dy)*n+q.x+dx]===-1)own[(q.y+dy)*n+q.x+dx]=q.id}});
      const m=pct(0);if(m>=goal){api.win();api.trophy('goal','目標の広さ');G.end(+m.toFixed(1),{win:true,title:'じんちをとった',label:'広さ',unit:' %',coins:25})}},
    draw(G,c){for(let k=0;k<n*n;k++){const o=own[k],t=trail[k];if(o>=0){c.fillStyle=pl[o].c;c.globalAlpha=.55;c.fillRect(10+(k%n)*cs,40+(k/n|0)*cs,cs+.5,cs+.5)}if(t>=0){c.fillStyle=pl[t].c;c.globalAlpha=.9;c.fillRect(10+(k%n)*cs+cs*.2,40+(k/n|0)*cs+cs*.2,cs*.6,cs*.6)}}c.globalAlpha=1;
      pl.forEach(q=>{if(!q.alive)return;c.fillStyle=q.c;c.fillRect(10+q.x*cs-1,40+q.y*cs-1,cs+2,cs+2);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(10+q.x*cs-1,40+q.y*cs-1,cs+2,cs+2)});
      c.strokeStyle='#bbb';c.strokeRect(10,40,n*cs,n*cs);D.text(c,`あなた ${pct(0).toFixed(1)}% / 目標 ${goal}%　${'●'.repeat(Math.max(0,lives))}`,14,22,17,'#2b2f3a','left')},
    btn(G,k){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(d)nd=d},tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(Math.hypot(dx,dy)<15)return;nd=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]},
    tpad:{dpad:true,btns:[]},hints:[['dir','向き'],['start','ポーズ']]})};
/* ---- らせんおとし ---- */
N.helix=(api,p)=>{const AW=480,AH=720,gap=p.gap||.9,red=p.red||1,LV=p.lv||30,rs=p.rs||1;let rot=0,layers=[],by=0,vy=0,cam=0,passed=0,combo=0;const SP=150;
  for(let i=1;i<=LV;i++){const g=R()*Math.PI*2,reds=[];for(let k=0;k<red*(i>3?1:0)+(i>12&&R()<.5?1:0);k++)reds.push(g+gap+.3+R()*(Math.PI*2-gap-.8));layers.push({y:i*SP,g,reds,done:false})}
  const inArc=(a,s,w)=>{let d=((a-s)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);return d<w};
  return TC2.arcade(api,{W:AW,H:AH,bg:p.bg||'#f0e8f8',coinDiv:1,init(){},
    step(G,dt){const a=api.axis();let ax=a.x;if(G.ptr&&G.px!=null)ax=G.px<AW/2?-1:1;rot+=ax*3.2*rs*dt;vy+=1400*dt;const oy=by;by+=vy*dt;
      for(const L of layers){if(L.done||oy>L.y||by<L.y)continue;const ang=Math.PI/2-rot;if(inArc(ang,L.g,gap)){L.done=true;passed++;combo++;TC2.tone(400+passed*15,.05,'sine',.08);continue}
        if(L.reds.some(r=>inArc(ang,r,.45))&&combo<3){TC2.sfx('hit');G.end(passed,{title:`${passed} だん`,label:'おりた',unit:' だん'});return}if(combo>=3){L.done=true;passed++;combo=0;TC2.sfx('ok');continue}combo=0;by=L.y;vy=-520;TC2.tone(250,.04,'triangle',.06)}
      cam+=((by-AH*.35)-cam)*Math.min(1,dt*6);if(passed>=LV){api.win();api.trophy('all','いちばん下まで');G.end(passed,{win:true,title:'ゴール！',label:'おりた',unit:' だん',coins:25})}},
    draw(G,c){c.save();c.translate(0,-cam);c.fillStyle='#d8cce8';c.fillRect(AW/2-30,cam,60,AH);
      for(const L of layers){if(L.y<cam-40||L.y>cam+AH+40)continue;const segs=48;for(let k=0;k<segs;k++){const a0=k/segs*Math.PI*2,am=a0+Math.PI/segs;if(inArc(am,L.g,gap))continue;const sa=am+rot;const x=AW/2+Math.cos(sa)*170,z=Math.sin(sa);if(z<-.05)continue;const isR=L.reds.some(r=>inArc(am,r,.45));
        c.fillStyle=L.done?'rgba(160,150,180,.3)':isR?'#e2493f':`hsl(${(L.y/SP*25)%360},55%,${55+z*12}%)`;c.fillRect(x-14*z-3,L.y,28*z+6,18)}}
      c.fillStyle='#2f5fc4';c.beginPath();c.arc(AW/2,by-10,10,0,7);c.fill();c.restore();D.text(c,`${passed} / ${LV}`,AW/2,40,32,'#5a4a7a');if(combo>=2)D.text(c,'つきやぶりまで あと'+(3-combo),AW/2,74,16,'#e9821c')},
    tpad:{dpad:true,btns:[]},hints:[['dir','左右で回す'],['start','ポーズ']]})};
/* ---- ダッシュジャンプ ---- */
N.dash=(api,p)=>{const AW=800,AH=420,sp=p.sp||1,len=p.len||120,dens=p.dens||.35;const T=40,GY=340;let obs=[],x=0,y=0,vy=0,on=true,rot=0,att=1,best=0;const rng=TC2.rng(p.seed||7);
  (function gen(){let i=12;while(i<len){const r=rng();if(r<dens*.5){obs.push({k:'spike',x:i*T});if(rng()<.35)obs.push({k:'spike',x:(i+1)*T});i+=4}else if(r<dens){const h=1+Math.floor(rng()*2);obs.push({k:'block',x:i*T,w:(2+Math.floor(rng()*3))*T,h:h*T});if(rng()<.4)obs.push({k:'spike',x:i*T+((2+1)*T),top:h*T});i+=6}else if(r<dens*1.2){obs.push({k:'pad',x:i*T});i+=5}else i+=2}})();
  const end=len*T;function restart(){x=0;y=0;vy=0;att++;TC2.sfx('hit')}
  return TC2.arcade(api,{W:AW,H:AH,bg:p.bg||'#2a2f6a',outer:'#e3e8ef',coinDiv:1,init(){},
    step(G,dt){x+=330*sp*dt;const want=G.ptr||api.held('a')||api.held('up');vy-=2600*dt;y+=vy*dt;let floor=0;
      for(const o of obs){if(o.k==='block'&&x+16>o.x&&x-16<o.x+o.w){if(y>=o.h-14&&y-vy*dt>=o.h-14)floor=Math.max(floor,o.h);else if(y<o.h-6)return restart()}}
      if(y<=floor){y=floor;vy=0;on=true;rot=Math.round(rot/(Math.PI/2))*(Math.PI/2)}else{on=false;rot+=dt*7}if(want&&on){vy=760;on=false}
      for(const o of obs){if(o.k==='spike'){const sy=o.top||0;if(Math.abs(x-(o.x+T/2))<20&&y<sy+26&&y>=sy-4)return restart()}if(o.k==='pad'&&Math.abs(x-(o.x+T/2))<20&&y<6){vy=1100;TC2.tone(900,.05,'sine',.08)}}
      best=Math.max(best,Math.floor(x/end*100));if(x>=end){api.win();api.trophy('clear','ステージクリア');if(att===1)api.trophy('one','1回でクリア');G.end(att,{mode:'low',win:true,title:'クリア！',label:'ちょうせん回数',unit:' 回',coins:Math.max(5,30-att)})}},
    draw(G,c){const cx=x-200;c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<10;i++){const bx=((i*170-cx*.3)%(AW+170)+AW+170)%(AW+170)-85;c.fillRect(bx,120+(i%3)*40,60,60)}c.fillStyle=p.gnd||'#4fb3e8';c.fillRect(0,GY,AW,AH-GY);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(0,GY,AW,3);
      c.save();c.translate(-cx,0);for(const o of obs){if(o.x-cx>AW+60||o.x+(o.w||T)-cx<-60)continue;if(o.k==='spike'){const sy=GY-(o.top||0);c.fillStyle='#fff';c.beginPath();c.moveTo(o.x+4,sy);c.lineTo(o.x+T/2,sy-30);c.lineTo(o.x+T-4,sy);c.fill()}
        if(o.k==='block'){c.fillStyle='#1d2033';c.fillRect(o.x,GY-o.h,o.w,o.h);c.strokeStyle='#7fd0ff';c.lineWidth=2;c.strokeRect(o.x,GY-o.h,o.w,o.h)}if(o.k==='pad'){c.fillStyle='#f5c23b';c.fillRect(o.x+6,GY-6,T-12,6)}}
      c.fillStyle='#fff';c.fillRect(end,GY-200,6,200);c.save();c.translate(x,GY-y-16);c.rotate(rot);c.fillStyle=p.col||'#f5c23b';c.fillRect(-16,-16,32,32);c.fillStyle='#1d2033';c.fillRect(-8,-6,6,6);c.fillRect(4,-6,6,6);c.restore();c.restore();
      c.fillStyle='rgba(255,255,255,.25)';c.fillRect(200,14,400,8);c.fillStyle='#7fd0ff';c.fillRect(200,14,400*Math.min(1,x/end),8);D.text(c,`ちょうせん ${att}回目　さいこう ${best}%`,16,22,15,'#fff','left')},
    tpad:{dpad:false,btns:['a']},hints:[['a','ジャンプ（おしっぱなしOK）'],['start','ポーズ']]})};
const H={typing:'画面のことばを、キーボードのローマ字で打とう（「し」は si でも shi でもOK）。時間内にたくさん打つほど高得点。キーボードがないときは画面のキーをタップ。',survivor:'まわりから集まってくる敵を、自動でうつ弾でたおして生きのびよう。ジェムを集めてレベルアップすると、強くなる力をえらべる。',
  plat:'走ってジャンプして、ゴールの旗をめざそう。敵は上からふむとたおせる。コインも集めよう。',sling:'角度とパワーを決めてボールをとばし、緑のターゲットを全部たおそう。箱をこわすと上のものが落ちる。',battle:'モンスターをえらんで戦うターン制バトル。タイプの相性（ほのお→くさ→みず→ほのお、でんき→みず、いわ→でんき）を考えて勝ちぬこう。',
  paint:'自分の陣地から出て線を引き、陣地にもどると囲んだ場所が自分のものに。線をふまれるとやられる（3回まで）。かべでは止まるだけ。目標の広さをめざそう。',helix:'タワーを回して、ボールをすきまから下へ落とそう。赤いところに乗ると終わり。3段つづけて落ちると赤もつきやぶれる。',dash:'自動で走る四角をジャンプさせて、トゲをよけながらゴールまで。失敗しても何回でもちょうせんできる。'};
TC2.fam.neo3=function(g,p){TC2.games[g.id]={help:H[p.t]+'<br>操作は画面下のガイドを見てね。',create(api){return N[p.t](api,p)}}};
})();
