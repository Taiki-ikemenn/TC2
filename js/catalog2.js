/* TC2 catalog part 2 — games added in batches of 10. Box art is generated from a motif + palette. */
(function(){
const box=TC2_ART.box;
let sd=1;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const M={
  hex(a,b,c){let s='';const r=24;for(let y=0;y<7;y++)for(let x=0;x<7;x++){const cx=60+x*40+y*20,cy=40+y*34;const v=R();const col=v<.18?b:v<.36?c:'rgba(255,255,255,.55)';s+=`<path d="M${cx} ${cy-r*.95}l${r*.82} ${r*.47}v${r*.95}l${-r*.82} ${r*.47}l${-r*.82} ${-r*.47}v${-r*.95}z" fill="${col}" stroke="${a}" stroke-width="2"/>`}return s},
  grid(a,b,c,n=6){let s='';const cs=300/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){s+=`<rect x="${50+x*cs}" y="${18+y*cs}" width="${cs-3}" height="${cs-3}" rx="5" fill="${(x+y)%2?'rgba(255,255,255,.5)':'rgba(255,255,255,.32)'}"/>`;const v=R();if(v<.22)s+=`<circle cx="${50+x*cs+cs/2-1.5}" cy="${18+y*cs+cs/2-1.5}" r="${cs*.34}" fill="${b}"/>`;else if(v<.44)s+=`<circle cx="${50+x*cs+cs/2-1.5}" cy="${18+y*cs+cs/2-1.5}" r="${cs*.34}" fill="${c}"/>`}return s},
  heaps(a,b,c){let s='';[3,5,7,4].forEach((n,i)=>{for(let k=0;k<n;k++)s+=`<circle cx="${70+k*40}" cy="${60+i*68}" r="15" fill="${k%2?b:c}"/>`});return s},
  domino(a,b,c){let s='';for(let i=0;i<9;i++){const x=40+R()*280,y=20+R()*230,v=R()<.5;s+=`<rect x="${x}" y="${y}" width="${v?40:84}" height="${v?84:40}" rx="8" fill="${i%2?b:c}" stroke="rgba(0,0,0,.15)" stroke-width="2"/>`}return s},
  choco(a,b,c){let s='';for(let y=0;y<5;y++)for(let x=0;x<7;x++){if(x+y>8)continue;s+=`<rect x="${40+x*46}" y="${30+y*54}" width="42" height="50" rx="6" fill="${x===0&&y===0?c:b}"/><rect x="${46+x*46}" y="${36+y*54}" width="30" height="8" rx="4" fill="rgba(255,255,255,.18)"/>`}return s},
  pits(a,b,c){let s=`<rect x="20" y="90" width="360" height="160" rx="40" fill="${a}"/>`;for(let i=0;i<6;i++){s+=`<circle cx="${60+i*56}" cy="135" r="22" fill="rgba(0,0,0,.25)"/><circle cx="${60+i*56}" cy="205" r="22" fill="rgba(0,0,0,.25)"/>`;for(let k=0;k<3;k++)s+=`<circle cx="${52+i*56+k*8}" cy="${130+k*5}" r="5" fill="${k%2?b:c}"/>`}return s},
  rook(a,b,c){let s='';for(let i=0;i<=9;i++)s+=`<path d="M${40+i*35} 16V331M40 ${16+i*35}H355" stroke="${a}" stroke-width="2" opacity=".6"/>`;for(let i=0;i<9;i++){s+=`<rect x="${44+i*35}" y="20" width="27" height="27" rx="6" fill="${b}"/><rect x="${44+i*35}" y="${i===4?160:300}" width="27" height="27" rx="6" fill="${c}"/>`}return s},
  pawns(a,b,c){let s='';const pw=(x,y,col)=>`<circle cx="${x}" cy="${y-14}" r="11" fill="${col}"/><path d="M${x-14} ${y+12}q14-30 28 0z" fill="${col}"/>`;for(let i=0;i<6;i++){s+=pw(60+i*56,70,b)+pw(60+i*56,120,b);s+=pw(60+i*56,250,c)+pw(60+i*56,300,c)}return s},
  blobs(a,b,c){let s='';for(let i=0;i<14;i++){const x=40+R()*320,y=20+R()*280,r=14+R()*26;s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?b:c}" opacity="${.6+R()*.4}"/>`}return s},
  rings(a,b,c){let s='';for(let k=6;k>0;k--)s+=`<circle cx="200" cy="170" r="${k*24}" fill="none" stroke="${k%2?b:c}" stroke-width="10"/>`;return s},
  bars(a,b,c){let s='';for(let i=0;i<8;i++){const h=40+R()*200;s+=`<rect x="${40+i*42}" y="${300-h}" width="34" height="${h}" rx="8" fill="${i%2?b:c}"/>`}return s},
  burst(a,b,c){let s='';for(let i=0;i<16;i++){const an=i/16*Math.PI*2;s+=`<path d="M200 170L${200+Math.cos(an)*190} ${170+Math.sin(an)*190}L${200+Math.cos(an+.18)*190} ${170+Math.sin(an+.18)*190}z" fill="${i%2?b:c}" opacity=".7"/>`}return s+`<circle cx="200" cy="170" r="50" fill="${a}"/>`},
  stars(a,b,c){let s='';for(let i=0;i<60;i++)s+=`<circle cx="${R()*400}" cy="${R()*330}" r="${R()*2+.4}" fill="#fff" opacity="${R()*.8+.2}"/>`;return s+`<circle cx="260" cy="130" r="60" fill="${b}"/><circle cx="110" cy="250" r="30" fill="${c}"/>`},
  maze(a,b,c){let s='';for(let y=0;y<8;y++)for(let x=0;x<9;x++){if(R()<.5)s+=`<rect x="${30+x*38}" y="${20+y*38}" width="${R()<.5?38:6}" height="${R()<.5?6:38}" fill="${b}"/>`}return s+`<circle cx="60" cy="300" r="12" fill="${c}"/>`},
};
function art(x){sd=[...x.id].reduce((h,ch)=>h*31+ch.charCodeAt(0),7)%2147483647||1;const [bg,b,c,fg]=x.pal;return box(bg,(M[x.mo]||M.blobs)(fg||'rgba(0,0,0,.25)',b,c),x.t,x.tc||'#fff',x.en)}
window.TC2_ADD=function(list){list.forEach(x=>{x.art=x.art||art(x);if(!TC2_CATALOG.find(y=>y.id===x.id))TC2_CATALOG.push(x)})};
})();

/* ---- batch 2: online board games ---- */
TC2_ADD([
 {id:'hex',t:'ヘックス',en:'HEX',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'六角形のマスに石を置き、自分の色の辺どうしをつないだら勝ち。引き分けがない奥深いゲーム。',price:300,mo:'hex',pal:['#2b3a5c','#e2493f','#2f5fc4','#1d2a44']},
 {id:'othello6',t:'ミニオセロ',en:'REVERSI 6×6',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'6×6の小さな盤のオセロ。1ゲームが短く、終盤の読み合いが楽しい。',price:0,mo:'grid',pal:['#2c6e4c','#1b1b1b','#f6f4ee']},
 {id:'nim',t:'石取りゲーム',en:'NIM',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'山から好きな数だけ石を取る。最後の1個を取った人の勝ち。必勝法をさがそう。',price:150,mo:'heaps',pal:['#efe3cf','#8a5a3a','#3a2a1a'],tc:'#3a2a1a'},
 {id:'ataxx',t:'アタックス',en:'ATAXX',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'となりに増える・2マス跳ぶ。着地したまわりの相手コマは全部自分の色に。',price:400,mo:'grid',pal:['#3b2a5c','#e2493f','#4fb3e8']},
 {id:'breakthrough',t:'ブレイクスルー',en:'BREAKTHROUGH',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'ポーンだけの対決。相手の陣地のいちばん奥にたどりついたら勝ち。',price:300,mo:'pawns',pal:['#e9dcc3','#2b2f3a','#c0392b'],tc:'#2b2f3a'},
 {id:'domineering',t:'ドミノ置き',en:'DOMINEERING',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'自分はたて、相手はよこにドミノを置く。置けなくなった方の負け。',price:200,mo:'domino',pal:['#f3eee4','#e9821c','#2f5fc4'],tc:'#2b2f3a'},
 {id:'clobber',t:'クロバー',en:'CLOBBER',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'となりの相手コマの上に乗って取る。動けなくなった方の負け。',price:200,mo:'grid',pal:['#4a5a3a','#f5c23b','#2b2f3a']},
 {id:'chomp',t:'チョコかじり',en:'CHOMP',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'板チョコを交互にかじる。かじったマスより右下はぜんぶなくなる。毒入りの角を食べたら負け。',price:150,mo:'choco',pal:['#f6e6d4','#6b3e22','#3fa56a'],tc:'#4a2a14'},
 {id:'hasami',t:'はさみ将棋',en:'HASAMI SHOGI',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'飛車のように動いて、相手のコマを2つではさんだら取れる。先に5枚取った方の勝ち。',price:300,mo:'rook',pal:['#e2b46e','#2b2f3a','#c0392b','#7a5428'],tc:'#3a2410'},
 {id:'oware',t:'アワレ',en:'OWARE',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'アフリカ生まれのマンカラ。相手側のくぼみを2つか3つにしたら取れる。25個以上取ったら勝ち。',price:400,mo:'pits',pal:['#efd9b4','#e2493f','#f5c23b','#8a5a2e'],tc:'#5a3412'},
]);

/* ---- batch 3: more online board games ---- */
TC2_ADD([
 {id:'morris',t:'ナインメンズモリス',en:"NINE MEN'S MORRIS",g:'board',m:['npc','local','online'],pl:'1〜2人',d:'9個のコマを置いて動かし、3つ並べて相手のコマを取る、ヨーロッパの古いゲーム。',price:300,mo:'rings',pal:['#d9b27a','#2b2f3a','#f4f1ea','#5a3412'],tc:'#3a2410'},
 {id:'gobblet',t:'かぶせまるばつ',en:'GOBBLE',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'大きいコマで小さいコマにかぶせられる、まるばつの進化版。',price:200,mo:'blobs',pal:['#f3eee4','#e9821c','#2f5fc4'],tc:'#2b2f3a'},
 {id:'sim',t:'シム',en:'SIM',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'6つの点に線を引く。自分の色で三角形を作ってしまったら負け。',price:100,mo:'burst',pal:['#eef1f5','#e2493f','#2f5fc4','#2b2f3a'],tc:'#2b2f3a'},
 {id:'teeko',t:'ティーコ',en:'TEEKO',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'4つのコマで、4つ並べるか正方形を作ったら勝ち。置いたあとは動かして勝負。',price:200,mo:'grid',pal:['#f1e3d0','#2b2f3a','#c0392b'],tc:'#3a2410'},
 {id:'pentago',t:'ペンタゴ',en:'PENTAGO',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'石を置いたら盤の4分の1を回す。5つ並べたら勝ち。回転で一気に形勢が変わる。',price:400,mo:'grid',pal:['#c94a3a','#22252b','#efece4']},
 {id:'quarto',t:'クアルト',en:'QUARTO',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'置くコマは相手が選ぶ。4つの特徴のどれかが4つそろえば勝ち。',price:400,mo:'bars',pal:['#efe3cf','#6b3e22','#e8c48a'],tc:'#4a2a14'},
 {id:'minichess',t:'ミニチェス',en:'MINI CHESS 5×5',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'5×5の盤で遊ぶチェス。すぐに終盤になる、スピード感のある頭脳戦。',price:500,mo:'grid',pal:['#3e2715','#f0d9b5','#b58863'],tc:'#fff'},
 {id:'konane',t:'コナネ',en:'KONANE',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'ハワイの石取りゲーム。相手を飛びこえて取り、動けなくなった方の負け。',price:300,mo:'grid',pal:['#6e5234','#22252b','#efece4']},
 {id:'amazons',t:'アマゾン',en:'AMAZONS',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'女王を動かして矢を放ち、相手の行き場をなくす陣取りゲーム。',price:500,mo:'maze',pal:['#e9e2d0','#3a3d44','#e9821c'],tc:'#2b2f3a'},
 {id:'foxgeese',t:'キツネとガチョウ',en:'FOX & GEESE',g:'board',m:['npc','local','online'],pl:'1〜2人',d:'13羽のガチョウでキツネを囲めるか。キツネは飛びこえてガチョウを取る。',price:300,mo:'blobs',pal:['#9ccf7a','#ffffff','#e9821c'],tc:'#1f3d18'},
]);

/* ---- batch 4: puzzle & action ---- */
TC2_ADD([
 {id:'nonogram',t:'ピクロス',en:'PICTURE LOGIC',g:'puzzle',m:['solo'],pl:'1人',d:'数字のヒントだけを頼りにマスをぬって絵を完成させる。問題は毎回自動で作られます。',price:300,mo:'grid',pal:['#f3efe7','#2b2f3a','#2f5fc4'],tc:'#2b2f3a'},
 {id:'floodit',t:'カラーフラッド',en:'FLOOD IT',g:'puzzle',m:['solo'],pl:'1人',d:'色をえらんで左上から盤全体をぬりつぶす。少ない回数でクリアをめざそう。',price:0,mo:'grid',pal:['#eef1f5','#e2493f','#2f9ec4'],tc:'#2b2f3a'},
 {id:'pipes',t:'パイプつなぎ',en:'PIPES',g:'puzzle',m:['solo'],pl:'1人',d:'タイルを回して、水源からすべてのパイプに水を届ける。レベルが上がると盤が広がる。',price:200,mo:'maze',pal:['#1f2a3a','#4fb3e8','#8a95a5']},
 {id:'match3',t:'ジュエルそろえ',en:'JEWEL MATCH',g:'puzzle',m:['solo'],pl:'1人',d:'宝石を入れかえて3つ以上そろえる。連鎖でスコアが大きくなる60秒勝負。',price:300,mo:'blobs',pal:['#2a2342','#e2493f','#f5c23b']},
 {id:'flappy',t:'ふわふわバード',en:'FLAP BIRD',g:'action',m:['solo'],pl:'1人',d:'ボタンではばたいて、土管のすきまをくぐりぬける。シンプルだけど止まらない。',price:0,mo:'bars',pal:['#9fd6f2','#3fa56a','#2f8a55']},
 {id:'simon',t:'おぼえてタッチ',en:'MEMORY TONES',g:'puzzle',m:['solo'],pl:'1人',d:'光って鳴った順番をおぼえて、同じ順に押す。どこまで長く覚えられるか。',price:100,mo:'rings',pal:['#24272e','#e2493f','#2f9ec4']},
 {id:'maze',t:'めいろ',en:'MAZE',g:'puzzle',m:['solo'],pl:'1人',d:'自動で作られる迷路をぬけてゴールへ。星を全部とるとボーナス。',price:0,mo:'maze',pal:['#eef3e6','#2b4a1c','#e9821c'],tc:'#2b4a1c'},
 {id:'pong',t:'ピンポン',en:'PING PONG',g:'action',m:['npc','local'],pl:'1〜2人',d:'ラケットで打ち返す卓球ゲーム。NPCとも、ふたりでも遊べる。11点先取。',price:200,mo:'bars',pal:['#2f6f5a','#e9821c','#4fb3e8']},
 {id:'stacker',t:'タワーつみ',en:'STACK TOWER',g:'action',m:['solo'],pl:'1人',d:'動くブロックをタイミングよく落として、高く積み上げる。',price:100,mo:'bars',pal:['#2a3a6a','#f5c23b','#e2493f']},
 {id:'invaders',t:'スペースディフェンダー',en:'SPACE DEFENDER',g:'action',m:['solo'],pl:'1人',d:'並んでおりてくる敵をうちおとす、レトロなシューティング。',price:400,mo:'stars',pal:['#10142a','#9b6fd6','#4fb3e8']},
]);
