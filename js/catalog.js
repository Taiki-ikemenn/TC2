/* TC2 game catalog + box art (hand-drawn flat SVG) */
(function(){
const box=(bg,inner,title,fg='#fff',sub)=>`<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<rect width="400" height="400" fill="${bg}"/>${inner}
${title?`<text x="26" y="${sub?352:370}" font-family="Noto Sans JP,Hiragino Sans,sans-serif" font-weight="700" font-size="34" fill="${fg}">${title}</text>${sub?`<text x="27" y="378" font-family="Noto Sans JP,sans-serif" font-weight="500" font-size="15" letter-spacing="3" fill="${fg}" opacity=".75">${sub}</text>`:''}`:''}</svg>`;
const stone=(x,y,r,c,edge)=>`<circle cx="${x}" cy="${y+3}" r="${r}" fill="rgba(0,0,0,.22)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${edge?`stroke="${edge}" stroke-width="2"`:''}/>`;
const card=(x,y,w,h,rank,suit,red,rot=0)=>`<g transform="rotate(${rot} ${x+w/2} ${y+h/2})"><rect x="${x}" y="${y+4}" width="${w}" height="${h}" rx="10" fill="rgba(0,0,0,.2)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fffdf8"/>
<text x="${x+12}" y="${y+34}" font-family="Georgia,serif" font-weight="700" font-size="28" fill="${red?'#c73b3b':'#222'}">${rank}</text>${suitP(suit,x+w/2,y+h/2+6,w*.28,red?'#c73b3b':'#222')}</g>`;
function suitP(s,x,y,r,c){
  if(s==='h')return `<path d="M${x} ${y+r*.9}C${x-r*1.4} ${y-r*.1} ${x-r*.9} ${y-r*1.2} ${x} ${y-r*.45}C${x+r*.9} ${y-r*1.2} ${x+r*1.4} ${y-r*.1} ${x} ${y+r*.9}z" fill="${c}"/>`;
  if(s==='d')return `<path d="M${x} ${y-r}L${x+r*.75} ${y}L${x} ${y+r}L${x-r*.75} ${y}z" fill="${c}"/>`;
  if(s==='s')return `<path d="M${x} ${y-r}C${x+r*1.4} ${y} ${x+r*.8} ${y+r*.9} ${x+r*.1} ${y+r*.45}L${x+r*.35} ${y+r}H${x-r*.35}L${x-r*.1} ${y+r*.45}C${x-r*.8} ${y+r*.9} ${x-r*1.4} ${y} ${x} ${y-r}z" fill="${c}"/>`;
  return `<g fill="${c}"><circle cx="${x}" cy="${y-r*.45}" r="${r*.42}"/><circle cx="${x-r*.5}" cy="${y+r*.15}" r="${r*.42}"/><circle cx="${x+r*.5}" cy="${y+r*.15}" r="${r*.42}"/><path d="M${x-r*.12} ${y}L${x-r*.3} ${y+r}H${x+r*.3}L${x+r*.12} ${y}z"/></g>`}
window.TC2SUIT=suitP;
let g='';
const A={};
/* ---- board ---- */
g='';for(let i=0;i<5;i++)for(let j=0;j<5;j++)g+=`<rect x="${40+i*64}" y="${24+j*64}" width="62" height="62" fill="#3f9a6a"/>`;
A.othello=box('#2c6e4c',g+stone(136,120,24,'#1b1b1b')+stone(200,120,24,'#f6f4ee')+stone(136,184,24,'#f6f4ee')+stone(200,184,24,'#1b1b1b')+stone(264,184,24,'#1b1b1b')+stone(264,248,24,'#f6f4ee')+stone(200,248,24,'#1b1b1b'),'オセロ','#fff','REVERSI');
g='';for(let i=0;i<9;i++)g+=`<path d="M${30+i*40} 20V320M30 ${20+i*37.5}H350" stroke="#7a5428" stroke-width="2" opacity=".75"/>`;
A.gomoku=box('#e2b46e',g+[0,1,2,3,4].map(i=>stone(110+i*40,95+i*37.5,16,'#1b1b1b')).join('')+stone(150,95,16,'#f7f3ea')+stone(230,132,16,'#f7f3ea')+stone(270,170,16,'#f7f3ea'),'五目ならべ','#3a2410','GOMOKU');
g=`<rect x="34" y="40" width="332" height="270" rx="22" fill="#2f5fc4"/>`;const c4=[[0,0,0,0,0,0],[0,0,0,1,0,0],[0,0,2,1,0,0],[0,2,1,2,0,0],[2,1,2,1,1,2]];
for(let r=0;r<5;r++)for(let c=0;c<6;c++){const v=c4[r][c];g+=`<circle cx="${80+c*48}" cy="${80+r*50}" r="19" fill="${v===1?'#e2493f':v===2?'#f5c23b':'#dfe8f7'}"/>`}
A.connect4=box('#bcd3f3',g,'四目ならべ','#1d3d80','CONNECT 4');
A.tictactoe=box('#f3eee4',`<path d="M150 50V300M250 50V300M50 133H350M50 217H350" stroke="#2b2f3a" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="92" r="28" stroke="#e9821c" stroke-width="11" fill="none"/><path d="M178 155l44 44M222 155l-44 44" stroke="#2f5fc4" stroke-width="11" stroke-linecap="round"/><circle cx="300" cy="258" r="28" stroke="#e9821c" stroke-width="11" fill="none"/><path d="M278 70l44 44M322 70l-44 44" stroke="#2f5fc4" stroke-width="11" stroke-linecap="round"/>`,'まるばつ','#2b2f3a','TIC TAC TOE');
g='';for(let i=0;i<6;i++)for(let j=0;j<5;j++)g+=`<rect x="${20+i*60}" y="${20+j*60}" width="60" height="60" fill="${(i+j)%2?'#7d2e2e':'#efe2c8'}"/>`;
const ck=(x,y,c,k)=>`<ellipse cx="${x}" cy="${y+6}" rx="24" ry="22" fill="rgba(0,0,0,.3)"/><circle cx="${x}" cy="${y}" r="23" fill="${c}"/><circle cx="${x}" cy="${y}" r="15" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3"/>${k?`<path d="M${x-11} ${y+5}l3-12 5 6 3-8 3 8 5-6 3 12z" fill="#f5c23b"/>`:''}`;
A.checkers=box('#5a2222',g+ck(110,110,'#1d1d1d')+ck(230,110,'#1d1d1d')+ck(170,170,'#d9473f',1)+ck(290,230,'#d9473f')+ck(110,230,'#d9473f'),'チェッカー','#fff','CHECKERS');
const pent=(x,y,c,body,flip)=>`<g transform="translate(${x} ${y}) ${flip?'rotate(180)':''}"><path d="M0 -38L30 -24L36 34H-36L-30 -24z" fill="rgba(0,0,0,.18)" transform="translate(0 4)"/><path d="M0 -38L30 -24L36 34H-36L-30 -24z" fill="#f7e6c4" stroke="${c}" stroke-width="4"/>${body}</g>`;
A.dobutsu=box('#cfe3b0',`<rect x="70" y="30" width="260" height="300" rx="10" fill="#9bc77a"/><path d="M157 30V330M243 30V330M70 105H330M70 180H330M70 255H330" stroke="#6f9a52" stroke-width="3"/>`+
 pent(200,295,'#d9473f','<circle r="17" fill="#e9a23b"/><circle r="10" fill="#f6d59a"/><circle cx="-4" cy="-2" r="1.8" fill="#333"/><circle cx="4" cy="-2" r="1.8" fill="#333"/>')+
 pent(113,295,'#2f8a55','<path d="M-4 18V-12l-6-8M4 18V-12l6-8" stroke="#c98a2c" stroke-width="5" stroke-linecap="round"/><circle cy="-8" r="8" fill="#e8b44a"/>')+
 pent(287,295,'#7d5bbf','<ellipse rx="16" ry="12" fill="#9aa3ad"/><path d="M-6 6q-4 14 6 16" stroke="#9aa3ad" stroke-width="6" fill="none" stroke-linecap="round"/>')+
 pent(200,145,'#2f5fc4','<circle r="13" fill="#f5c23b"/><path d="M8 0l8 3-8 3z" fill="#e9821c"/>')+
 pent(200,68,'#333','<circle r="17" fill="#e9a23b"/><circle r="10" fill="#f6d59a"/>',1),'どうぶつしょうぎ','#2c4a1c','ANIMAL SHOGI');
g=`<rect x="20" y="100" width="360" height="150" rx="75" fill="#8a5a2e"/><rect x="26" y="106" width="348" height="138" rx="69" fill="#a87140"/>`;
for(let i=0;i<4;i++){g+=`<circle cx="${122+i*52}" cy="146" r="21" fill="#6e4520"/><circle cx="${122+i*52}" cy="204" r="21" fill="#6e4520"/>`}
g+=`<ellipse cx="64" cy="175" rx="26" ry="52" fill="#6e4520"/><ellipse cx="336" cy="175" rx="26" ry="52" fill="#6e4520"/>`;
const cols=['#e2493f','#2f5fc4','#f5c23b','#3fa56a','#f2f2f2'];let ss=7;const rr=()=>(ss=ss*16807%2147483647)/2147483647;
[[122,146],[174,146],[226,204],[278,146],[122,204],[64,175],[336,175],[278,204]].forEach(([x,y])=>{for(let k=0;k<3;k++)g+=`<circle cx="${x+rr()*16-8}" cy="${y+rr()*16-8}" r="6" fill="${cols[(rr()*5)|0]}"/>`});
A.mancala=box('#efd9b4',g,'マンカラ','#5a3412','MANCALA');
g='';for(let i=0;i<6;i++)for(let j=0;j<5;j++)g+=`<circle cx="${60+i*56}" cy="${40+j*56}" r="6" fill="#2b2f3a"/>`;
g+=`<rect x="66" y="46" width="44" height="44" fill="#f4b9a6"/><rect x="122" y="46" width="44" height="44" fill="#f4b9a6"/><rect x="178" y="102" width="44" height="44" fill="#a9c4f0"/><rect x="234" y="158" width="44" height="44" fill="#a9c4f0"/>`;
g+=`<path d="M60 40H172M60 40V96H172V40M172 96H228V152M228 152H284V208H228V152M116 152H172V208M284 40V96" stroke="#e9821c" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M60 208V264H116M172 264H284M340 96V208" stroke="#2f5fc4" stroke-width="6" stroke-linecap="round" fill="none"/>`;
A.dots=box('#f6f1e6',g,'ドット&ボックス','#2b2f3a','DOTS & BOXES');
/* ---- cards ---- */
A.blackjack=box('#1f5a43',`<ellipse cx="200" cy="420" rx="300" ry="190" fill="#246b4f"/>`+card(96,70,120,170,'A','s',0,-8)+card(186,82,120,170,'K','h',1,8)+
 [0,1,2].map(i=>`<ellipse cx="${300}" cy="${300-i*9}" rx="36" ry="12" fill="${i%2?'#e2493f':'#f6f1e6'}" stroke="#7d1f1f" stroke-width="2"/>`).join(''),'ブラックジャック','#fff','BLACKJACK');
A.klondike=box('#2b6a54',[0,1,2,3].map(c=>[0,1,2].map(r=>card(30+c*88,30+r*44,80,112,['7','Q','4','10','J','2','9','5','A','3','8','6'][c*3+r],['h','s','d','c'][(c+r)%4],(c+r)%2===0,0)).join('')).join(''),'ソリティア','#fff','SOLITAIRE');
g='';for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=36+i*84,y=30+j*96;const up=(i===1&&j===0)||(i===3&&j===1);
 g+=up?`<rect x="${x}" y="${y}" width="72" height="84" rx="10" fill="#fffdf8"/><circle cx="${x+36}" cy="${y+42}" r="18" fill="#e9821c"/>`:`<rect x="${x}" y="${y}" width="72" height="84" rx="10" fill="#3a5bb0"/><rect x="${x+8}" y="${y+8}" width="56" height="68" rx="6" fill="none" stroke="#8ea8ea" stroke-width="2"/><path d="M${x+36} ${y+26}l10 16-10 16-10-16z" fill="#8ea8ea"/>`}
A.memory=box('#dfe6f5',g,'神経衰弱','#24345e','MEMORY');
A.highlow=box('#f1e3d0',card(70,60,130,182,'8','d',1,-6)+`<rect x="226" y="74" width="120" height="74" rx="18" fill="#e9821c"/><path d="M286 92l22 26h-44z" fill="#fff"/><rect x="226" y="168" width="120" height="74" rx="18" fill="#2f5fc4"/><path d="M286 224l22-26h-44z" fill="#fff"/>`,'ハイ&ロー','#4a2d14','HIGH & LOW');
/* ---- puzzle ---- */
const T48={2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
g=`<rect x="40" y="20" width="320" height="300" rx="16" fill="#bbada0"/>`;const v48=[2,4,8,0,16,0,2,32,64,128,0,4,256,512,1024,2048];
v48.forEach((v,i)=>{const x=52+(i%4)*76,y=30+((i/4)|0)*72;g+=`<rect x="${x}" y="${y}" width="68" height="64" rx="8" fill="${v?T48[v]:'#cdc1b4'}"/>`+(v?`<text x="${x+34}" y="${y+42}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="${v>512?19:v>64?23:28}" fill="${v>4?'#fff':'#776e65'}">${v}</text>`:'')});
A.g2048=box('#faf8ef',g,'2048','#776e65','SLIDE & MERGE');
g='';const sl=[5,1,3,4,9,2,7,8,13,6,10,11,0,14,15,12];sl.forEach((v,i)=>{const x=46+(i%4)*78,y=24+((i/4)|0)*74;if(v)g+=`<rect x="${x}" y="${y+4}" width="72" height="68" rx="10" fill="#8c5a2b"/><rect x="${x}" y="${y}" width="72" height="68" rx="10" fill="#e6b877"/><text x="${x+36}" y="${y+46}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#5a3412">${v}</text>`});
A.slide15=box('#d6c3a5',g,'15パズル','#3e2410','SLIDE PUZZLE');
g='';const mg=['','1','','2','','1','1','','','','','','2','3','',' ','1','','','','1','','','',''];for(let i=0;i<6;i++)for(let j=0;j<5;j++){const x=26+i*58,y=20+j*58,open=(i+j*2)%5<3;
 g+=`<rect x="${x}" y="${y}" width="56" height="56" rx="6" fill="${open?'#e8ebef':'#b9c2cc'}"/>`+(open&&(i*j)%3===1?`<text x="${x+28}" y="${y+38}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="26" fill="${['#2f5fc4','#3fa56a','#e2493f'][(i+j)%3]}">${1+(i+j)%3}</text>`:'')}
g+=`<path d="M206 102v-36" stroke="#2b2f3a" stroke-width="4"/><path d="M206 66l22 9-22 9z" fill="#e2493f"/><circle cx="294" cy="210" r="14" fill="#2b2f3a"/><path d="M294 190v40M274 210h40M280 196l28 28M308 196l-28 28" stroke="#2b2f3a" stroke-width="4"/>`;
A.mines=box('#dfe4ea',g,'マインスイーパー','#2b2f3a','MINES');
g=`<rect x="40" y="16" width="320" height="306" fill="#fffdf8"/>`;for(let i=0;i<=9;i++)g+=`<path d="M${40+i*35.5} 16V322M40 ${16+i*34}H360" stroke="#2b2f3a" stroke-width="${i%3?1:3}"/>`;
[[0,0,5],[1,0,3],[4,0,7],[0,1,6],[3,1,1],[4,1,9],[5,1,5],[1,2,9],[2,2,8],[7,2,6],[0,3,8],[4,3,6],[8,3,3],[0,4,4],[3,4,8],[5,4,3],[8,4,1],[0,5,7],[4,5,2],[8,5,6],[1,6,6],[6,6,2],[7,6,8],[3,7,4],[4,7,1],[5,7,9],[8,7,5],[4,8,8],[7,8,7]].forEach(([c,r,v])=>g+=`<text x="${57.7+c*35.5}" y="${43+r*34}" text-anchor="middle" font-family="sans-serif" font-size="22" fill="${(c+r)%5===0?'#e9821c':'#2b2f3a'}">${v}</text>`);
A.sudoku=box('#e9e1d2',g,'ナンプレ','#2b2f3a','NUMBER PLACE');
g='';const lo=[1,0,1,1,0, 0,1,1,0,1, 1,1,0,1,0, 0,1,0,0,1];lo.forEach((v,i)=>{const x=40+(i%5)*66,y=30+((i/5)|0)*70;g+=v?`<rect x="${x-6}" y="${y-6}" width="70" height="70" rx="16" fill="#ffd34d" opacity=".25"/><rect x="${x}" y="${y}" width="58" height="58" rx="12" fill="#ffd34d"/>`:`<rect x="${x}" y="${y}" width="58" height="58" rx="12" fill="#2c3550"/>`});
A.lightsout=box('#1a2036',g,'ライツアウト','#fff','LIGHTS OUT');
g='';for(let i=0;i<7;i++)for(let j=0;j<6;j++){const x=i*58,y=j*56;const wall=i===0||j===0||i===6||j===5||(i===3&&j===2);
 g+=wall?`<rect x="${x}" y="${y}" width="58" height="56" fill="#9a5b3c"/><path d="M${x} ${y+28}H${x+58}M${x+29} ${y}V${y+28}M${x+14} ${y+28}V${y+56}M${x+44} ${y+28}V${y+56}" stroke="#7a412a" stroke-width="3"/>`:`<rect x="${x}" y="${y}" width="58" height="56" fill="#e9dcc3"/>`}
const crate=(x,y)=>`<rect x="${x+6}" y="${y+6}" width="46" height="44" rx="4" fill="#d79a3e"/><path d="M${x+6} ${y+6}l46 44M${x+52} ${y+6}l-46 44" stroke="#a86d22" stroke-width="4"/><rect x="${x+6}" y="${y+6}" width="46" height="44" rx="4" fill="none" stroke="#a86d22" stroke-width="4"/>`;
g+=crate(116,112)+crate(232,168)+`<circle cx="319" cy="84" r="14" fill="none" stroke="#e2493f" stroke-width="5"/><circle cx="87" cy="196" r="18" fill="#2f5fc4"/><rect x="77" y="212" width="20" height="16" rx="5" fill="#2f5fc4"/>`;
A.sokoban=box('#e9dcc3',g,'倉庫番','#fff','SOKOBAN');
const TC=['#4fb3e8','#f5c23b','#9b6fd6','#3fa56a','#e2493f','#2f5fc4','#e9821c'];g='';
const bl=[[0,8,0],[1,8,0],[2,8,1],[3,8,1],[4,8,1],[5,8,2],[6,8,2],[7,8,3],[8,8,3],[0,7,4],[1,7,4],[2,7,1],[5,7,2],[6,7,5],[7,7,3],[8,7,3],[0,6,4],[1,6,6],[5,6,2],[6,6,5],[7,6,5],[8,6,5],[1,5,6],[2,5,6],[3,2,0],[4,2,0],[5,2,0],[4,3,0]];
bl.forEach(([c,r,k])=>g+=`<rect x="${50+c*33}" y="${r*36-10}" width="31" height="34" rx="5" fill="${TC[k]}"/><rect x="${54+c*33}" y="${r*36-6}" width="23" height="6" rx="3" fill="rgba(255,255,255,.35)"/>`);
A.blocks=box('#1d2433',`<rect x="46" y="0" width="306" height="320" fill="#263049"/>`+g,'ブロックつみ','#fff','FALLING BLOCKS');
g='';const SC=['#e2493f','#3fa56a','#2f5fc4','#f5c23b'];for(let i=0;i<8;i++)for(let j=0;j<7;j++){ss=(i*31+j*17+5)|0;g+=`<circle cx="${32+i*48}" cy="${26+j*44}" r="19" fill="${SC[((i*7+j*3+(i*j))%4)]}"/><circle cx="${26+i*48}" cy="${20+j*44}" r="6" fill="rgba(255,255,255,.4)"/>`}
A.samegame=box('#f2efe8',g,'さめがめ','#2b2f3a','SAME GAME');
/* ---- action ---- */
g='';for(let i=0;i<10;i++)for(let j=0;j<9;j++)g+=`<rect x="${i*40}" y="${j*40}" width="40" height="40" fill="${(i+j)%2?'#a8d672':'#b3dd7f'}"/>`;
g+=`<path d="M60 260H180V140H300V100" stroke="#2f6b3a" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M60 260H180V140H300V100" stroke="#4c9a57" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="304" cy="96" r="4" fill="#111"/><circle cx="340" cy="220" r="15" fill="#e2493f"/><path d="M340 205q4-10 12-10" stroke="#3a7a2a" stroke-width="4" fill="none"/>`;
A.snake=box('#b3dd7f',g,'スネーク','#1f3d18','SNAKE');
g='';const BC=['#e2493f','#e9821c','#f5c23b','#3fa56a','#2f5fc4'];for(let r=0;r<5;r++)for(let c=0;c<7;c++)if(!(r===3&&c===2)&&!(r===4&&(c===4||c===5)))g+=`<rect x="${14+c*54}" y="${30+r*26}" width="50" height="22" rx="4" fill="${BC[r]}"/>`;
g+=`<rect x="150" y="300" width="100" height="14" rx="7" fill="#fff"/><circle cx="232" cy="230" r="9" fill="#fff"/><path d="M232 230l-40 66" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" opacity=".5"/>`;
A.breakout=box('#1f2a44',g,'ブロックくずし','#fff','BREAKOUT');
A.airhockey=box('#dfeaf5',`<rect x="40" y="16" width="320" height="310" rx="40" fill="#f7fbff" stroke="#2f5fc4" stroke-width="8"/><path d="M40 171H360" stroke="#e2493f" stroke-width="4"/><circle cx="200" cy="171" r="40" fill="none" stroke="#e2493f" stroke-width="4"/><rect x="150" y="12" width="100" height="10" rx="5" fill="#2b2f3a"/><rect x="150" y="320" width="100" height="10" rx="5" fill="#2b2f3a"/><circle cx="140" cy="250" r="30" fill="#e2493f"/><circle cx="140" cy="250" r="12" fill="#b52c22"/><circle cx="250" cy="96" r="30" fill="#2f5fc4"/><circle cx="250" cy="96" r="12" fill="#1d3d80"/><circle cx="210" cy="180" r="15" fill="#2b2f3a"/>`,'エアホッケー','#1d3d80','AIR HOCKEY');
g='';for(let i=0;i<50;i++){ss=i*97+11;g+=`<circle cx="${rr()*400}" cy="${rr()*330}" r="${rr()*1.8+.4}" fill="#fff" opacity="${rr()*.7+.3}"/>`}
g+=`<path d="M200 220l26 60-26-14-26 14z" fill="#f7f7f7"/><path d="M200 220l8 30h-16z" fill="#6cb6ff"/><path d="M192 280l8 22 8-22" fill="#e9821c"/><path d="M200 214V120" stroke="#ffd34d" stroke-width="4" stroke-dasharray="10 14"/>`;
[[110,80],[200,60],[290,90]].forEach(([x,y])=>g+=`<path d="M${x-22} ${y-10}h44l-10 22h-24z" fill="#9b6fd6"/><circle cx="${x-8}" cy="${y-2}" r="3" fill="#fff"/><circle cx="${x+8}" cy="${y-2}" r="3" fill="#fff"/>`);
A.shooter=box('#141a33',g,'スターシューター','#fff','STAR SHOOTER');
A.runner=box('#bfe3f5',`<circle cx="320" cy="70" r="34" fill="#ffd34d"/><path d="M0 230Q80 170 160 220T340 200T400 220V400H0z" fill="#9ccf7a"/><path d="M0 270H400V400H0z" fill="#d9b27a"/><path d="M0 270H400" stroke="#8a6a3a" stroke-width="4"/><rect x="250" y="230" width="34" height="40" rx="6" fill="#3fa56a"/><rect x="246" y="226" width="42" height="12" rx="5" fill="#2f8a55"/>
<g transform="translate(150 150) rotate(-12)"><rect x="-16" y="0" width="32" height="38" rx="10" fill="#e9821c"/><circle cx="0" cy="-14" r="16" fill="#ffe0bf"/><circle cx="6" cy="-16" r="2.6" fill="#222"/><path d="M-10 38l-12 18M10 38l16 10" stroke="#2b2f3a" stroke-width="7" stroke-linecap="round"/></g>`,'ジャンプラン','#2b4a1c','JUMP RUN');
g=`<rect width="400" height="400" fill="#8cc66a"/>`;[[90,120],[210,100],[320,130],[140,230],[270,230]].forEach(([x,y],i)=>{g+=`<ellipse cx="${x}" cy="${y}" rx="44" ry="18" fill="#4a2f1c"/>`;if(i===1||i===3)g+=`<path d="M${x-30} ${y}c0-46 60-46 60 0z" fill="#8a5a3a"/><circle cx="${x-10}" cy="${y-22}" r="4" fill="#111"/><circle cx="${x+10}" cy="${y-22}" r="4" fill="#111"/><ellipse cx="${x}" cy="${y-12}" rx="8" ry="6" fill="#f2a6a6"/>`});
g+=`<g transform="translate(250 170) rotate(30)"><rect x="-8" y="0" width="16" height="80" rx="6" fill="#c98a4a"/><rect x="-34" y="-30" width="68" height="36" rx="10" fill="#e2493f"/></g>`;
A.mole=box('#8cc66a',g,'もぐらたたき','#fff','WHACK!');

/* ---- catalog ---- */
const L=[
 {id:'othello',t:'オセロ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'はさんでひっくり返す定番ボードゲーム。NPCは3段階、オンラインでも対戦できます。',price:0},
 {id:'gomoku',t:'五目ならべ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'縦・横・ななめに5つ並べたら勝ち。15×15の盤でじっくり読み合い。',price:0},
 {id:'connect4',t:'四目ならべ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'コマを上から落として4つそろえよう。先を読むほど強くなる。',price:0},
 {id:'tictactoe',t:'まるばつ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'3つ並べたら勝ち。すぐ遊べるシンプル対戦。',price:0},
 {id:'dots',t:'ドット&ボックス',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'線を引いて四角を閉じたら自分のマス。閉じたらもう一回。',price:0},
 {id:'checkers',t:'チェッカー',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'ななめに進んで相手のコマを飛び越えて取る。取れるときは必ず取るルール。',price:300},
 {id:'dobutsu',t:'どうぶつしょうぎ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'3×4マスの小さな将棋。ライオンを取るか、相手陣地まで逃げ切れば勝ち。',price:400},
 {id:'mancala',t:'マンカラ',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'石をまいて自分のゴールに集める、世界でいちばん古いボードゲームのひとつ。',price:300},
 {id:'blackjack',t:'ブラックジャック',g:'card',m:['npc'],pl:'1人',d:'ディーラーと勝負。21をこえないように、より21に近づけよう。',price:0},
 {id:'memory',t:'神経衰弱',g:'card',m:['npc','local'],pl:'1〜2人',d:'めくって同じ絵柄をそろえる。NPCはちゃんと覚えてきます。',price:0},
 {id:'klondike',t:'ソリティア',g:'card',m:['solo'],pl:'1人',d:'クロンダイク。すべてのカードをA〜Kの順に組札へ。',price:300},
 {id:'highlow',t:'ハイ&ロー',g:'card',m:['solo'],pl:'1人',d:'次のカードは高いか低いか。連続で当ててコインを増やそう。',price:150},
 {id:'g2048',t:'2048',g:'puzzle',m:['solo'],pl:'1人',d:'同じ数字をくっつけて2048を目指す。',price:0},
 {id:'slide15',t:'15パズル',g:'puzzle',m:['solo'],pl:'1人',d:'数字のタイルをすべらせて1から15に並べかえる。',price:0},
 {id:'mines',t:'マインスイーパー',g:'puzzle',m:['solo'],pl:'1人',d:'数字をヒントに地雷をさけてすべて開けよう。3つの難しさ。',price:0},
 {id:'sudoku',t:'ナンプレ',g:'puzzle',m:['solo'],pl:'1人',d:'縦・横・3×3に1〜9を1つずつ。問題は毎回自動で作られます。',price:0},
 {id:'lightsout',t:'ライツアウト',g:'puzzle',m:['solo'],pl:'1人',d:'押すと上下左右もいっしょに切り替わる。全部消せたらクリア。',price:0},
 {id:'blocks',t:'ブロックつみ',g:'puzzle',m:['solo'],pl:'1人',d:'落ちてくるブロックを回して並べ、横一列で消す。',price:0},
 {id:'sokoban',t:'倉庫番',g:'puzzle',m:['solo'],pl:'1人',d:'荷物を押して目印の上へ。引くことはできない。全20面。',price:400},
 {id:'samegame',t:'さめがめ',g:'puzzle',m:['solo'],pl:'1人',d:'同じ色がつながったところを消していく。大きく消すほど高得点。',price:200},
 {id:'snake',t:'スネーク',g:'action',m:['solo'],pl:'1人',d:'エサを食べてどんどん長く。自分にぶつかったらおしまい。',price:0},
 {id:'breakout',t:'ブロックくずし',g:'action',m:['solo'],pl:'1人',d:'ボールを打ち返してブロックを全部こわす。ステージ制。',price:0},
 {id:'airhockey',t:'エアホッケー',g:'action',m:['npc','local'],pl:'1〜2人',d:'パックを打ち合ってゴールを決める。7点先取。',price:0},
 {id:'mole',t:'もぐらたたき',g:'action',m:['solo'],pl:'1人',d:'出てきたもぐらをすばやくたたく。30秒勝負。',price:0},
 {id:'shooter',t:'スターシューター',g:'action',m:['solo'],pl:'1人',d:'縦スクロールのシューティング。パワーアップを取って進め。',price:500},
 {id:'runner',t:'ジャンプラン',g:'action',m:['solo'],pl:'1人',d:'走り続けて障害物をジャンプでかわす。どこまで行けるか。',price:300},
];
L.forEach(x=>{x.art=A[x.id]||box('#ccc','',x.t,'#333')});
const G={new:['新作','star'],board:['テーブル','board'],card:['カード','cards'],puzzle:['パズル','puzzle'],action:['アクション','bolt']};
window.TC2_CATALOG=L;
const welcome=`<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="400" fill="#eef1f5"/><circle cx="80" cy="90" r="110" fill="#f6c9a0"/><circle cx="330" cy="80" r="120" fill="#bcd6f2"/><circle cx="220" cy="330" r="130" fill="#c8e6d2"/><circle cx="40" cy="340" r="80" fill="#e9d6f0"/></svg>`;
A.welcome=welcome;window.TC2_GENRES=G;window.TC2_ART={box,card,stone,welcome};
})();
