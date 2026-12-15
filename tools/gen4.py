# js/catalog4.js を作る（ファミリー型ゲーム）。 python3 tools/gen4.py [件数]
import json, sys, random
random.seed(7)
E = []
PALS = [['#f3efe7','#e9821c','#2f5fc4','#2b2f3a'],['#eef3e6','#3fa56a','#e9821c','#2b4a1c'],['#eaf2fa','#2f9ec4','#e2493f','#1f3a5a'],['#f6eef4','#9b6fd6','#f5c23b','#3a2350'],
        ['#fff6e6','#e2493f','#3fa56a','#5a3010'],['#e9f6f3','#2aa198','#e9821c','#14403a'],['#f1f0fa','#5b6cd6','#f2a93b','#232a5a'],['#fbefe8','#d9603f','#4fb3e8','#5a2a18']]
DARK = [['#1f2a3a','#4fb3e8','#f5c23b'],['#2a2342','#e2493f','#f5c23b'],['#10142a','#9b6fd6','#4fb3e8'],['#203a2a','#a8d672','#f5c23b'],['#2a3a6a','#f5c23b','#e2493f'],['#3a1f2a','#f2a93b','#4fb3e8']]
def add(id, t, en, g, m, d, f, p, price=None, mo='grid', pal=None, pl=None):
    if price is None: price = random.choice([0,100,100,200,200,300,300,400,500,600]) if random.random() < .72 else 0
    if pal is None: pal = random.choice(PALS)
    e = dict(id=id, t=t, en=en, g=g, m=m, pl=pl or ('1〜2人' if 'local' in m or 'online' in m else '1人'), d=d, price=price, mo=mo, pal=pal, f=f, p=p)
    if len(pal) > 3: e['tc'] = pal[3]
    E.append(e)

BO = ['npc','local','online']
# ---- mnk ----
MNK = [('mk_ttt_mis','逆まるばつ','MISERE TIC TAC TOE',3,3,3,0,1,0),('mk_ttt_wrap','ループまるばつ','TORUS TIC TAC TOE',3,3,3,0,0,1),
 ('mk_four44','よんもく4×4','FOUR BY FOUR',4,4,4,0,0,0),('mk_three44m','さんもくよけ','AVOID THREE',4,4,3,0,1,0),('mk_four55','よんもく5×5','FOUR ON FIVE',5,5,4,0,0,0),
 ('mk_four66','よんもく6×6','FOUR ON SIX',6,6,4,0,0,0),('mk_four55w','ループよんもく','TORUS FOUR',5,5,4,0,0,1),('mk_five88','ごもく8×8','FIVE ON EIGHT',8,8,5,0,0,0),
 ('mk_five99','ミニ五目','MINI GOMOKU',9,9,5,0,0,0),('mk_five11','五目11路','GOMOKU 11',11,11,5,0,0,0),('mk_five13','五目13路','GOMOKU 13',13,13,5,0,0,0),('mk_six13','六目ならべ','CONNECT SIX',13,13,6,0,0,0),
 ('mk_five99m','五目よけ','AVOID FIVE',9,9,5,0,1,0),('mk_four66m','よんもくよけ','AVOID FOUR',6,6,4,0,1,0),('mk_five10w','ループ五目','TORUS GOMOKU',10,10,5,0,0,1),
 ('mk_c3','コネクト3','CONNECT THREE',5,4,3,1,0,0),('mk_c4big','コネクト4ワイド','CONNECT FOUR WIDE',9,7,4,1,0,0),('mk_c5','コネクト5','CONNECT FIVE',9,8,5,1,0,0),
 ('mk_c4mis','コネクト4よけ','AVOID CONNECT',7,6,4,1,1,0),('mk_c4wrap','つつ型コネクト4','CYLINDER CONNECT',7,6,4,1,0,1),('mk_c4tall','のっぽコネクト4','TALL CONNECT',6,9,4,1,0,0),
 ('mk_c5wide','コネクト5ワイド','CONNECT FIVE WIDE',11,8,5,1,0,0),('mk_c3mini','ミニコネクト','MINI CONNECT',4,4,3,1,0,0),('mk_c4small','コネクト4ミニ','SMALL CONNECT',5,5,4,1,0,0)]
for id,t,en,w,h,k,gr,mi,wr in MNK:
    d = f'{w}×{h}の盤で' + ('石を下から積み、' if gr else '') + (f'{k}つ並べた方が負け。' if mi else f'{k}つ並べたら勝ち。') + ('盤のはしがつながっている。' if wr else '') + 'NPC・ふたり・オンライン対戦。'
    add(id,t,en,'board',BO,d,'mnk',dict(w=w,h=h,k=k,grav=gr,mis=mi,wrap=wr),mo='rings' if not gr else 'grid')
# ---- kalah ----
for id,t,en,pp,sd,cap,rest,nx,dd in [('kl_kalah4','カラハ','KALAH',6,4,1,'own',0,'いちばん基本のカラハ。'),('kl_kalah3','カラハ3','KALAH THREE',6,3,1,'own',0,'種3つで短く遊べるカラハ。'),
  ('kl_kalah5','カラハ5','KALAH FIVE',6,5,1,'own',0,'種5つでじっくり。'),('kl_mini','ミニカラハ','MINI KALAH',4,3,1,'own',0,'穴4つのミニ版。'),('kl_big','ビッグカラハ','BIG KALAH',8,4,1,'own',0,'穴8つの大きな盤。'),
  ('kl_nocap','やさしいカラハ','SIMPLE KALAH',6,4,0,'own',0,'横どりなしで、まき方だけで勝負。'),('kl_rev','ひっくりカラハ','REVERSE KALAH',6,4,1,'emp',0,'空にした人が残りをもらえる変わりルール。'),('kl_noex','カラハ一手ずつ','STRICT KALAH',6,4,1,'own',1,'ゴールでのもう1回がないルール。')]:
    add(id,t,en,'board',BO,dd+'NPC・ふたり・オンライン対戦。','kalah',dict(pits=pp,seeds=sd,cap=bool(cap),rest=rest,noExtra=bool(nx)),mo='pits')
# ---- take ----
for id,t,en,pp,dd in [('tk_sub3','とりっこ3','TAKE ONE TO THREE',dict(type='sub',set=[1,2,3],min=13,max=21),'1〜3こずつ取る、いちばん基本の取りあい。'),
  ('tk_sub134','とりっこ1・3・4','TAKE 1 3 4',dict(type='sub',set=[1,3,4],min=14,max=22),'取れる数が1・3・4の取りあい。'),('tk_sub25','とりっこ2・5','TAKE 2 5',dict(type='sub',set=[1,2,5],min=14,max=22),'1・2・5こを取れる取りあい。'),
  ('tk_subm','さいごはとらない','LAST LOSES',dict(type='sub',set=[1,2,3],mis=1,min=13,max=21),'最後の1こを取ったら負け。'),('tk_multi','山わけとりっこ','MULTI HEAP TAKE',dict(type='multi',set=[1,2,3],heaps=3,lo=3,hi=9),'3つの山から1〜3こずつ。'),
  ('tk_nimm','逆ニム','MISERE NIM',dict(type='nim',mis=1,heaps=4,lo=1,hi=7),'最後を取ったら負けのニム。'),('tk_nim3','3山ニム','THREE HEAP NIM',dict(type='nim',heaps=3,lo=3,hi=10),'大きな3つの山のニム。'),
  ('tk_wyt','ワイソフのゲーム','WYTHOFF',dict(type='wythoff'),'片方か、両方から同じ数を取れる2山ゲーム。'),('tk_kay','ケイルズ','KAYLES',dict(type='kayles',min=9,max=13),'1列のピンを1本か2本ずつたおす。'),
  ('tk_kaym','逆ケイルズ','MISERE KAYLES',dict(type='kayles',mis=1,min=8,max=12),'最後のピンをたおしたら負け。'),('tk_grundy','グランディ','GRUNDY',dict(type='grundy',min=9,max=14),'山を大きさのちがう2つに分けていく。'),
  ('tk_fib','フィボナッチとりっこ','FIBONACCI NIM',dict(type='fib',min=15,max=25),'前の人の2倍までしか取れない取りあい。')]:
    add(id,t,en,'board',BO,dd+'NPC・ふたり・オンライン対戦。','take',pp,mo='heaps')
# ---- lights ----
LT = [(3,'plus',0,2),(4,'plus',0,2),(6,'plus',0,2),(7,'plus',0,2),(5,'x',0,2),(6,'x',0,2),(5,'sq',0,2),(6,'sq',0,2),(5,'ring',0,2),(6,'ring',0,2),(5,'knight',0,2),(6,'knight',0,2),
      (5,'line',0,2),(4,'plus',1,2),(5,'plus',1,2),(6,'x',1,2),(4,'plus',0,3),(5,'plus',0,3),(5,'x',0,3),(4,'sq',0,3),(5,'plus',1,3),(4,'plus',0,4),(5,'ring',1,2),(7,'sq',0,2)]
PN = {'plus':'十字','x':'バツ','sq':'四角','ring':'わっか','knight':'けいま','line':'ロング十字'}
PE = {'plus':'CROSS','x':'X','sq':'SQUARE','ring':'RING','knight':'KNIGHT','line':'LONG CROSS'}
for n,pt,wr,k in LT:
    id = f'lt_{pt}{n}{"w" if wr else ""}{"c%d"%k if k>2 else ""}'
    t = f'ライト{PN[pt]}{n}×{n}' + ('ループ' if wr else '') + (f'{k}色' if k>2 else '')
    d = f'{n}×{n}のライトを全部消すパズル。押すと{PN[pt]}の形で切りかわる。' + ('盤はループ。' if wr else '') + (f'{k}色が順に回る。' if k>2 else '')
    add(id,t,f'LIGHTS {PE[pt]} {n}','puzzle',['solo'],d,'lights',dict(n=n,pat=pt,wrap=wr,col=k),mo='grid',pal=random.choice(DARK))

# ---- group 2: puzzles ----
for w,h,o,pic,t,en in [(3,3,'row',0,'スライド3×3','SLIDE 8'),(5,5,'row',0,'スライド24','SLIDE 24'),(6,6,'row',0,'スライド35','SLIDE 35'),(4,3,'row',0,'よこながスライド','WIDE SLIDE'),
  (4,4,'snake',0,'ぐるぐるスライド','SPIRAL SLIDE'),(4,4,'rev',0,'さかさスライド','REVERSE SLIDE'),(4,4,'row',1,'いろスライド','COLOR SLIDE'),(5,5,'row',1,'いろスライド5×5','COLOR SLIDE 5')]:
    add(f'sl_{w}{h}{o}{pic}',t,en,'puzzle',['solo'],f'{w}×{h}のスライドパズル。'+('外側からぐるぐるの順にならべる。' if o=='snake' else '大きい順にならべる。' if o=='rev' else '色のグラデーションをつなげる。' if pic else '数字を順番にならべる。'),'slide',dict(w=w,h=h,order=o,pic=pic),mo='grid')
for n,ho,dg,t,en in [(4,6,0,'ミニナンプレ やさしい','MINI SUDOKU EASY'),(4,10,0,'ミニナンプレ','MINI SUDOKU'),(4,9,1,'ミニナンプレ対角','MINI SUDOKU X'),(6,14,0,'ナンプレ6 やさしい','SUDOKU 6 EASY'),(6,20,0,'ナンプレ6','SUDOKU 6'),(6,24,0,'ナンプレ6 むずかしい','SUDOKU 6 HARD'),
  (9,36,0,'ナンプレ入門','SUDOKU STARTER'),(9,48,0,'ナンプレ上級','SUDOKU HARD'),(9,54,0,'ナンプレ達人','SUDOKU EXPERT'),(9,44,1,'対角ナンプレ','SUDOKU X')]:
    add(f'su_{n}_{ho}{"x" if dg else ""}',t,en,'puzzle',['solo'],f'{n}×{n}の数字パズル。'+('対角線にも同じ数字が入らない。' if dg else '')+'問題は毎回自動で作られる。','sudokuf',dict(n=n,holes=ho,diag=dg),mo='grid',pal=['#f6f3ec','#2b2f3a','#2f5fc4','#2b2f3a'])
for w,h,m,wr,t,en in [(8,8,8,0,'地雷さがし 入門','MINES STARTER'),(9,9,12,0,'地雷さがし かんたん','MINES EASY'),(12,10,22,0,'地雷さがし ふつう','MINES NORMAL'),(16,10,32,0,'地雷さがし ワイド','MINES WIDE'),(16,12,40,0,'地雷さがし むずかしい','MINES HARD'),
  (16,12,48,0,'地雷さがし 上級','MINES EXPERT'),(6,6,7,0,'ミニ地雷','MINI MINES'),(10,10,25,0,'地雷さがし 密集','DENSE MINES'),(20,12,45,0,'地雷さがし 大盤','BIG MINES'),
  (8,8,10,1,'ループ地雷 かんたん','TORUS MINES EASY'),(10,10,18,1,'ループ地雷','TORUS MINES'),(12,10,26,1,'ループ地雷 むずかしい','TORUS MINES HARD'),(7,12,14,0,'たて地雷','TALL MINES'),(14,8,30,0,'地雷さがし ぎっしり','PACKED MINES')]:
    add(f'mi_{w}{h}_{m}{"w" if wr else ""}',t,en,'puzzle',['solo'],f'{w}×{h}に地雷{m}こ。'+('盤のはしがつながったループ盤。' if wr else '')+'数字をたよりに安全なマスを開ける。','minesf',dict(w=w,h=h,m=m,wrap=wr),mo='grid',pal=random.choice(DARK))
for n,go,fb,rk,bs,t,en in [(3,256,0,0,2,'ミニ2048','MINI 2048'),(5,4096,0,0,2,'ワイド2048','WIDE 2048'),(6,8192,0,0,2,'ビッグ2048','BIG 2048'),(4,1024,0,0,2,'1024','1024'),(4,2048,0,2,2,'岩あり2048','ROCK 2048'),
  (5,2048,0,4,2,'岩だらけ2048','ROCKY 2048'),(4,233,1,0,1,'フィボナッチ合体','FIBONACCI MERGE'),(5,987,1,0,1,'フィボナッチ合体5','FIBONACCI MERGE 5'),(4,3072,0,0,3,'3072','THREES MERGE'),(4,2560,0,0,5,'5の合体','FIVES MERGE')]:
    add(f'mg_{n}_{go}_{rk}',t,en,'puzzle',['solo'],f'{n}×{n}の盤でタイルを合体させて{go}をめざす。'+(f'岩{rk}こが道をふさぐ。' if rk else '')+('フィボナッチ数どうしで合体。' if fb else ''),'merge',dict(n=n,goal=go,fib=fb,rocks=rk,base=bs),mo='grid',pal=['#f5efe3','#e9821c','#f5c23b','#5a4a3a'])
for c,r,st,tl,vs,t,en in [(4,3,2,0,0,'しんけいすいじゃく12','PAIRS 12'),(5,4,2,0,0,'しんけいすいじゃく20','PAIRS 20'),(6,5,2,0,0,'しんけいすいじゃく30','PAIRS 30'),(8,5,2,0,0,'しんけいすいじゃく40','PAIRS 40'),(6,6,2,0,0,'しんけいすいじゃく36','PAIRS 36'),
  (4,4,2,40,0,'タイムアタックペア','TIME PAIRS'),(6,4,2,60,0,'タイムアタックペア24','TIME PAIRS 24'),(6,3,3,0,0,'3枚そろえ18','TRIPLES 18'),(6,4,3,0,0,'3枚そろえ24','TRIPLES 24'),(8,3,4,0,0,'4枚そろえ','QUADS'),
  (4,4,2,0,1,'たいせんペア','VS PAIRS'),(6,4,2,0,1,'たいせんペア24','VS PAIRS 24'),(6,5,2,0,1,'たいせんペア30','VS PAIRS 30'),(6,3,3,0,1,'たいせん3枚','VS TRIPLES')]:
    add(f'pr_{c}{r}_{st}_{tl}_{vs}',t,en,'puzzle',['npc'] if vs else ['solo'],f'{c*r}枚のカードで{st}枚ずつそろえる記憶ゲーム。'+(f'{tl}秒以内に。' if tl else '')+('NPCと取りあう。' if vs else ''),'pairs',dict(c=c,r=r,set=st,time=tl,vs=vs),mo='rings')
for n,md,sh,t,en in [(3,'up',0,'数字タッチ9','NUMBER TOUCH 9'),(4,'up',0,'数字タッチ16','NUMBER TOUCH 16'),(5,'up',0,'数字タッチ25','NUMBER TOUCH 25'),(6,'up',0,'数字タッチ36','NUMBER TOUCH 36'),(7,'up',0,'数字タッチ49','NUMBER TOUCH 49'),
  (4,'down',0,'さかさ数字タッチ','COUNTDOWN TOUCH'),(5,'down',0,'さかさ数字タッチ25','COUNTDOWN TOUCH 25'),(5,'alt',0,'赤青数字タッチ','RED BLUE TOUCH'),(6,'alt',0,'赤青数字タッチ36','RED BLUE TOUCH 36'),
  (3,'up',1,'シャッフル数字タッチ9','SHUFFLE TOUCH 9'),(4,'up',1,'シャッフル数字タッチ','SHUFFLE TOUCH'),(5,'up',1,'シャッフル数字タッチ25','SHUFFLE TOUCH 25')]:
    add(f'nt_{n}{md}{sh}',t,en,'puzzle',['solo'],f'{n}×{n}の数字を'+('大きい順' if md=='down' else '赤青交互' if md=='alt' else '順番')+'にすばやくタッチ。'+('押すたびに数字が入れかわる。' if sh else ''),'numtouch',dict(n=n,mode=md,shuf=sh),mo='grid',pal=['#f6f4ee','#2b2f3a','#e2493f','#2b2f3a'])
for d,pg,aj,t,en in [(3,3,0,'ハノイの塔3','HANOI 3'),(5,3,0,'ハノイの塔5','HANOI 5'),(6,3,0,'ハノイの塔6','HANOI 6'),(7,3,0,'ハノイの塔7','HANOI 7'),(8,3,0,'ハノイの塔8','HANOI 8'),(6,4,0,'4本ハノイ','FOUR PEG HANOI'),(4,3,1,'となりハノイ','ADJACENT HANOI'),(5,3,1,'となりハノイ5','ADJACENT HANOI 5')]:
    add(f'hn_{d}_{pg}_{aj}',t,en,'puzzle',['solo'],f'{d}まいの円盤を右の棒へ移す。'+(f'棒が{pg}本。' if pg>3 else '')+('となりの棒にしか動かせない。' if aj else ''),'hanoi',dict(d=d,pegs=pg,adj=aj),mo='bars')
for bd,dg,t,en in [('english',0,'ペグソリテア','PEG SOLITAIRE'),('french',0,'フランス式ペグ','FRENCH PEGS'),('cross',0,'ミニ十字ペグ','MINI CROSS PEGS'),('plus',1,'ちびペグ','TINY PEGS'),('diamond',0,'ダイヤペグ','DIAMOND PEGS'),
  ('square',1,'四角ペグ','SQUARE PEGS'),('tri5',0,'三角ペグ','TRIANGLE PEGS'),('tri6',0,'三角ペグ21','TRIANGLE PEGS 21'),('wiegleb',0,'大十字ペグ','BIG CROSS PEGS'),('asym',0,'ゆがみペグ','ASYMMETRIC PEGS'),('english',1,'ななめペグ','DIAGONAL PEGS')]:
    add(f'pg_{bd}{dg}',t,en,'puzzle',['solo'],'ピンを飛びこえて取っていき、最後の1本をめざす。'+('ななめにも飛べる。' if dg else ''),'peg',dict(board=bd,diag=dg),mo='pawns')
for L,K,dp,T,t,en in [(3,5,0,8,'いろあて3','CODE 3'),(4,6,0,10,'いろあて','CODE BREAKER'),(4,6,1,10,'いろあて かぶりあり','CODE BREAKER DUP'),(5,8,0,12,'いろあて5','CODE 5'),(5,8,1,12,'いろあて5 かぶりあり','CODE 5 DUP'),
  (4,8,0,9,'いろあて 8色','CODE 8 COLORS'),(3,6,1,7,'いろあて ミニ','MINI CODE'),(6,8,1,14,'いろあて6','CODE 6'),(4,5,1,8,'いろあて はやうち','QUICK CODE')]:
    add(f'cb_{L}{K}{dp}{T}',t,en,'puzzle',['solo'],f'{K}色から作られた{L}けたの色の並びを{T}回以内に当てる推理ゲーム。'+('同じ色が入ることもある。' if dp else ''),'codebreak',dict(len=L,colors=K,dup=dp,tries=T),mo='rings')

# ---- group 3: action ----
PJ={'rain':'いし','side':'よこ','ring':'まわり','bounce':'はねる','laser':'ビーム','seek':'おいかけ','mix':'ミックス'}
PE2={'rain':'RAIN','side':'SIDE','ring':'RING','bounce':'BOUNCE','laser':'LASER','seek':'CHASER','mix':'MIX'}
for pt in ['rain','side','ring','bounce','laser','seek','mix']:
    for mv,sp,cn,suf,ensuf in [('xy',1,0,'','') ,('xy',1.4,1,'ハード',' HARD'),('x',1,1,'よこだけ',' LINE')]:
        if pt in ('side','laser') and mv=='x' and False: pass
        add(f'dg_{pt}_{mv}_{int(sp*10)}',f'{PJ[pt]}よけ{suf}',f'DODGE {PE2[pt]}{ensuf}','action',['solo'],f'{PJ[pt]}の攻撃をよけ続けるサバイバル。'+('左右だけで動く。' if mv=='x' else '')+('コインでボーナス。' if cn else ''),'dodge',dict(pat=pt,mv=mv,sp=sp,coin=cn),mo='stars',pal=random.choice(DARK))
for id,t,en,pp,dd in [('dg_rain_hyper','いしよけ超','DODGE RAIN EX',dict(pat='rain',mv='xy',sp=1.9,coin=1),'とても速い石の雨。'),('dg_mix_hyper','ミックスよけ超','DODGE MIX EX',dict(pat='mix',mv='xy',sp=1.7,coin=1),'すべての攻撃が速く来る。'),('dg_bounce_x','はねるよけライン','DODGE BOUNCE LINE',dict(pat='bounce',mv='x',sp=1.2,coin=0),'左右だけではねる玉をよける。')]:
    add(id,t,en,'action',['solo'],dd,'dodge',pp,mo='stars',pal=random.choice(DARK))
for id,t,en,pp,dd in [('ct_basic','フルーツキャッチ','FRUIT CATCH',dict(),'くだものを受けとめる基本のキャッチ。'),('ct_bomb','ばくだんキャッチ','BOMB CATCH',dict(bomb=.2),'ばくだんをよけながら受けとめる。'),('ct_wind','かぜキャッチ','WINDY CATCH',dict(wind=1),'風で流されるくだものを追いかける。'),
  ('ct_fast','スピードキャッチ','SPEED CATCH',dict(sp=1.5),'速く落ちてくる。'),('ct_time','30秒キャッチ','30 SEC CATCH',dict(time=30,gold=1),'30秒でどれだけ取れるか。'),('ct_time60','60秒キャッチ','60 SEC CATCH',dict(time=60,bomb=.15,gold=1),'60秒・ばくだんあり。'),
  ('ct_small','ちびかごキャッチ','TINY BASKET',dict(w=60),'小さなかごで受けとめる。'),('ct_big','おおかごキャッチ','BIG BASKET',dict(w=150,sp=1.4),'大きなかご、でも速い。'),('ct_one','いっこもおとせない','NO MISS CATCH',dict(lives=1),'1こ落としたら終わり。'),
  ('ct_storm','あらしキャッチ','STORM CATCH',dict(wind=1,bomb=.15,sp=1.2),'風とばくだん。'),('ct_star','ほしキャッチ','STAR CATCH',dict(gold=1,lives=5),'金の星をねらう。'),('ct_bombtime','ばくだん30秒','BOMB RUSH',dict(time=30,bomb=.3),'ばくだんだらけの30秒。'),
  ('ct_windfast','かぜスピード','WINDY SPEED',dict(wind=1,sp=1.5),'風と速さ。'),('ct_smallbomb','ちびかごばくだん','TINY BOMB',dict(w=65,bomb=.2),'小さなかごとばくだん。'),('ct_marathon','キャッチマラソン','CATCH MARATHON',dict(lives=10,sp=.9),'10こ落とすまで続く。'),('ct_hard','キャッチ上級','CATCH EXPERT',dict(sp=1.6,bomb=.25,wind=1,w=80),'全部入りの上級。')]:
    add(id,t,en,'action',['solo'],dd,'catcher',pp,mo='burst',pal=['#eaf5fb','#e2493f','#3fa56a','#2b4a1c'])
for md,lab,en in [('run','ジャンプラン','JUMP RUN'),('dbl','2段ジャンプラン','DOUBLE JUMP RUN'),('flip','グラビティラン','GRAVITY RUN'),('hop','あしばジャンプ','PLATFORM HOP'),('duck','とりよけラン','DUCK RUN')]:
    for sp,suf,es,colr in [(1,'','','#3fa56a'),(1.35,'ハード',' HARD','#c98a3a'),(1.7,'エクストリーム',' EXTREME','#9b6fd6')]:
        add(f'jp_{md}_{int(sp*100)}',lab+suf,en+es,'action',['solo'],{'run':'障害物をとびこえて走る。','dbl':'2段ジャンプで高い障害物もこえる。','flip':'重力を反転して床と天井を走る。','hop':'足場から足場へわたる。','duck':'ジャンプとしゃがみを使い分ける。'}[md]+('スピードアップ版。' if sp>1 else ''),'jumper',dict(mode=md,sp=sp,col=colr),mo='bars',pal=random.choice(PALS))
add('jp_flip_slow','やさしいグラビティラン','EASY GRAVITY RUN','action',['solo'],'ゆっくりの重力反転ラン。','jumper',dict(mode='flip',sp=.8),mo='bars',price=0)
BL=[('rows',10,6,0,0,0,90,1,3),('pyramid',11,8,0,0,0,90,1,3),('checker',10,7,0,0,0,90,1,3),('frame',10,7,.3,0,0,90,1,3),('diamond',11,9,0,1,0,90,1,3),('stripes',12,6,.4,0,0,90,1,3),('wave',12,7,0,0,1,90,1,3),
  ('random',10,7,.3,1,0,90,1.1,4),('smile',13,9,0,0,0,90,1,2),('columns',11,7,.5,0,0,80,1,3),('cross',11,9,0,1,0,90,1,3),('heart',13,10,0,0,0,90,1,2),('rows',12,8,.5,0,0,70,1.2,4),('pyramid',11,8,.4,1,1,90,1.1,4),
  ('checker',12,8,0,1,1,100,1.15,4),('frame',12,9,.6,1,0,80,1.2,5),('diamond',13,11,.3,0,1,80,1.2,4),('stripes',12,7,0,1,0,120,1,3),('wave',13,8,.3,1,1,80,1.25,5),('random',12,8,.6,0,1,70,1.3,5),
  ('rows',8,4,0,0,0,130,.85,2),('smile',13,9,.3,1,1,80,1.2,4),('heart',13,10,.4,1,0,80,1.2,3),('columns',12,8,0,0,1,90,1.1,4),('cross',13,11,.5,0,1,80,1.25,4),('checker',10,6,0,0,0,140,.8,2),('pyramid',13,10,.7,1,1,70,1.35,6),('rows',10,6,1,0,0,90,1.1,3)]
LJ={'rows':'ならび','pyramid':'ピラミッド','checker':'いちまつ','frame':'わく','diamond':'ダイヤ','stripes':'しま','wave':'なみ','random':'ばらばら','smile':'にっこり','columns':'はしら','cross':'じゅうじ','heart':'ハート'}
for i,(ly,cc,rr,hd,mu,mv,pw,sp,lv) in enumerate(BL):
    tags=('かたい' if hd>.45 else '')+('マルチ' if mu else '')+('うごく' if mv else '')
    nm=f'ブロックくずし {LJ[ly]}'+(f'・{tags}' if tags else '')+(' やさしい' if pw>=130 else '')
    add(f'br_{i:02d}_{ly}',nm,f'BRICKS {ly.upper()} {i+1}','action',['solo'],f'{LJ[ly]}の形にならんだブロックをくずす。全{lv}ステージ。'+('かたいブロックが多い。' if hd>.45 else '')+('ボールがふえる。' if mu else '')+('ブロックが動く。' if mv else ''),'bricks',dict(lay=ly,c=cc,r=rr,hard=hd,multi=mu,move=mv,pw=pw,sp=sp,lv=lv),mo='bars',pal=random.choice(DARK))

# ---- group 4: more action ----
SJ={'wave':'へんたい','zig':'ジグザグ','dive':'きゅうこうか','rock':'いんせき','swarm':'むれ','turret':'ほうだい'}
WJ={'single':'','spread':'スプレッド','laser':'レーザー','twin':'ツイン'}
SH=[('wave','single',1,0),('wave','spread',1.2,1),('zig','twin',1,0),('zig','laser',1.3,1),('dive','single',1,0),('dive','spread',1.3,1),('rock','single',1,0),('rock','laser',1.2,1),
    ('swarm','spread',1,0),('swarm','twin',1.3,1),('turret','twin',1,0),('turret','laser',1.3,1),('wave','laser',1.5,1),('zig','spread',1.5,1),('dive','twin',1.5,1),('rock','twin',1.5,0),
    ('swarm','laser',1.6,1),('turret','spread',1.6,1),('wave','twin',.85,0),('rock','spread',.85,0),('dive','laser',1,1),('zig','single',1.2,1),('turret','single',1.1,0),('swarm','single',1.1,0)]
for i,(pt,wp,sp,bs) in enumerate(SH):
    add(f'sh_{pt}_{wp}_{int(sp*100)}',f'スターシューター {SJ[pt]}'+(f'・{WJ[wp]}' if WJ[wp] else '')+(' ハード' if sp>=1.5 else ''),f'STAR SHOOTER {pt.upper()} {wp.upper()}','action',['solo'],f'{SJ[pt]}の敵をうちおとすシューティング。'+(f'武器は{WJ[wp]}。' if WJ[wp] else '')+('ボス戦あり。' if bs else '')+('速い。' if sp>=1.5 else ''),'shmup',dict(pat=pt,wep=wp,sp=sp,boss=bs),mo='stars',pal=random.choice(DARK))
SN=[(20,0,'none',1,0,0,'へびゲーム','SNAKE CLASSIC'),(16,1,'none',1,0,0,'ループへび','WRAP SNAKE'),(20,0,'box',1,0,0,'はこへび','BOX SNAKE'),(20,1,'cross',1,0,0,'じゅうじへび','CROSS SNAKE'),(20,1,'pillars',1.1,0,0,'はしらへび','PILLAR SNAKE'),
    (22,1,'rooms',1.1,0,0,'へやへび','ROOM SNAKE'),(20,1,'random',1,0,0,'いわへび','ROCK SNAKE'),(14,0,'none',1.4,0,0,'はやへび','FAST SNAKE'),(24,1,'none',1,0,3,'ぐんぐんへび','GROW SNAKE'),(16,0,'none',1,0,0,'へび20','SNAKE TO 20'),
    (20,1,'none',1,1,0,'へびバトル','SNAKE BATTLE'),(20,0,'box',1,1,0,'へびバトル はこ','SNAKE BATTLE BOX'),(22,1,'pillars',1.1,1,0,'へびバトル はしら','SNAKE BATTLE PILLARS'),(18,1,'cross',1.2,1,0,'へびバトル じゅうじ','SNAKE BATTLE CROSS')]
for n,wr,mp,sp,vs,gr,t,en in SN:
    gl=20 if t=='へび20' else 0
    add(f'sn_{n}_{wr}_{mp}_{int(sp*10)}_{vs}_{gr}',t,en,'action',['npc'] if vs else ['solo'],('NPCのへびと対決。' if vs else '')+f'{n}×{n}の'+('ループする' if wr else '')+'フィールドでエサを食べて長くなる。'+({'none':'','box':'まわりはかべ。','cross':'十字のかべ。','pillars':'柱がたくさん。','rooms':'部屋にわかれている。','random':'岩が散らばる。'}[mp])+('1こで3つのびる。' if gr else '')+(f'長さ{gl}でクリア。' if gl else ''),'snakes',dict(n=n,wrap=wr,map=mp,sp=sp,vs=vs,grow=gr or 1,goal=gl),mo='maze',pal=['#eef3e6','#3fa56a','#e2493f','#2b4a1c'])
for c,r,tm,bd,sp,gd,t,en in [(3,3,30,0,1,0,'もぐらたたき30','WHACK 30'),(4,3,30,.2,1,0,'うさぎにちゅうい','DONT HIT BUNNY'),(4,4,40,.15,1.2,1,'もぐらたたき16','WHACK 16'),(3,2,20,0,1.3,0,'もぐら20秒','WHACK SPRINT'),(5,3,45,.25,1.1,1,'もぐらまつり','WHACK FESTIVAL'),
    (3,3,60,.1,1,1,'もぐら60秒','WHACK 60'),(2,2,20,0,1.6,0,'もぐら4つ穴','WHACK FOUR'),(4,4,30,.35,1.4,1,'もぐら上級','WHACK EXPERT'),(5,4,40,.2,1.3,1,'もぐら20穴','WHACK 20 HOLES'),(3,3,30,.3,1,1,'きんもぐら','GOLDEN MOLE')]:
    add(f'wh_{c}{r}_{tm}_{int(bd*100)}_{int(sp*10)}',t,en,'action',['solo'],f'{c*r}この穴から出てくるもぐらを{tm}秒でたたく。'+('うさぎはたたかない。' if bd else '')+('金のもぐらは5点。' if gd else ''),'whack',dict(c=c,r=r,time=tm,bad=bd,sp=sp,gold=gd),mo='burst',pal=['#bfe3a0','#9a6b4a','#e2493f','#2b4a1c'])
for L,bpm,dn,ln,spd,t,en in [(3,90,.45,35,1,'リズムタップ やさしい','RHYTHM EASY'),(3,120,.55,40,1.1,'リズムタップ3','RHYTHM THREE'),(4,100,.5,40,1,'リズムタップ','RHYTHM TAP'),(4,120,.6,45,1.15,'リズムタップ ふつう','RHYTHM NORMAL'),(4,140,.65,50,1.3,'リズムタップ むずかしい','RHYTHM HARD'),
    (4,160,.7,50,1.45,'リズムタップ げきむず','RHYTHM EXTREME'),(5,110,.55,45,1.1,'リズムタップ5','RHYTHM FIVE'),(5,140,.65,50,1.3,'リズムタップ5 むずかしい','RHYTHM FIVE HARD'),(3,150,.6,40,1.4,'はやうちリズム3','RHYTHM RUSH'),
    (4,80,.4,60,.9,'のんびりリズム','RHYTHM RELAX'),(4,128,.75,40,1.25,'ぎっしりリズム','RHYTHM DENSE'),(5,170,.7,45,1.5,'リズムタップ5 げきむず','RHYTHM FIVE EXTREME'),(3,110,.7,60,1.1,'リズムマラソン','RHYTHM MARATHON'),(4,150,.5,30,1.6,'スピードノーツ','SPEED NOTES')]:
    add(f'rt_{L}_{bpm}_{int(dn*100)}_{ln}',t,en,'action',['solo'],f'{L}レーンのリズムゲーム。テンポ{bpm}、約{ln}秒。','rhythm',dict(lanes=L,bpm=bpm,dens=dn,len=ln,spd=spd),mo='bars',pal=random.choice(DARK))
for ln,sp,fu,ni,oi,fr,t,en in [(3,1,0,0,0,0,'ハイウェイ','HIGHWAY'),(4,1.1,0,0,0,0,'ハイウェイ4','HIGHWAY FOUR'),(5,1.2,0,0,0,0,'ワイドハイウェイ','WIDE HIGHWAY'),(3,1,1,0,0,0,'ガソリンレース','FUEL RACE'),(3,1.1,0,1,0,0,'よるのハイウェイ','NIGHT HIGHWAY'),
    (3,1.1,0,0,1,0,'オイルロード','OIL ROAD'),(4,1,0,0,0,1,'フリーハンドル','FREE STEER'),(4,1.2,1,0,1,0,'ラリーロード','RALLY ROAD'),(5,1.3,1,1,0,0,'よるのガソリンレース','NIGHT FUEL RACE'),(3,1.5,0,0,0,0,'スピードハイウェイ','SPEED HIGHWAY'),
    (4,1.3,0,1,1,1,'よるのフリーラン','NIGHT FREE RUN'),(2,1.2,0,0,0,0,'2車線ダッシュ','TWO LANE DASH'),(5,1,1,0,1,1,'ロングドライブ','LONG DRIVE'),(4,1.6,0,0,0,0,'ターボハイウェイ','TURBO HIGHWAY')]:
    add(f'rc_{ln}_{int(sp*10)}_{fu}{ni}{oi}{fr}',t,en,'action',['solo'],f'{ln}車線の道路で前の車をよけて走る。'+('ガソリンを取りながら。' if fu else '')+('夜道で見えにくい。' if ni else '')+('オイルですべる。' if oi else '')+('なめらかにハンドルを切る。' if fr else ''),'racer',dict(lanes=ln,sp=sp,fuel=fu,night=ni,oil=oi,free=fr),mo='bars',pal=['#55585e','#2f5fc4','#f5c23b'])
for md,ta,hd,sp,t,en in [('stop',5,0,1,'ぴったり5秒','JUST 5 SEC'),('stop',10,1,1,'かくれ10秒','HIDDEN 10 SEC'),('stop',3,0,1,'ぴったり3秒','JUST 3 SEC'),('stop',7,1,1,'かくれ7秒','HIDDEN 7 SEC'),('zone',0,0,1,'ゲージストップ','GAUGE STOP'),
    ('zone',0,0,1.4,'ゲージストップ はやい','FAST GAUGE'),('zone',0,0,.8,'ゲージストップ やさしい','EASY GAUGE'),('ring',0,0,1,'リングあわせ','RING MATCH'),('ring',0,0,1.4,'リングあわせ はやい','FAST RING'),('stop',15,1,1,'かくれ15秒','HIDDEN 15 SEC')]:
    add(f'tm_{md}_{ta}_{hd}_{int(sp*10)}',t,en,'action',['solo'],{'stop':f'{ta}秒ぴったりで止める感覚ゲーム。'+('とちゅうから数字が消える。' if hd else ''),'zone':'動く針をゾーンで止める。','ring':'ちぢむ輪を円に重ねる。'}[md],'timing',dict(mode=md,target=ta,hide=hd,sp=sp),mo='rings')

# ---- group 5: brain & cards ----
OPJ={'add':'たし算','sub':'ひき算','mul':'かけ算','div':'わり算','mix':'ミックス計算','missing':'□うめ計算','compare':'どっちが大きい','make10':'あわせていくつ','double':'2ばい計算','chain':'れんぞく計算'}
OPE={'add':'ADDITION','sub':'SUBTRACTION','mul':'MULTIPLY','div':'DIVISION','mix':'MIXED MATH','missing':'MISSING NUMBER','compare':'WHICH IS BIGGER','make10':'MAKE TEN','double':'DOUBLE IT','chain':'CHAIN MATH'}
RG={'s':(1,9,'1けた'),'m':(10,99,'2けた'),'l':(100,999,'3けた')}
MD={'time':('60秒','60 SEC'),'q':('20問','20 Q'),'sudden':('サドンデス','SUDDEN')}
combos=[]
for op in ['add','sub','mul','div','mix','missing','chain']:
    for rg in (['s','m'] if op in('mul','div','missing') else ['s','m','l']):
        for md in ['time','q','sudden']:
            combos.append((op,rg,md))
for op in ['compare','make10','double']:
    for rg in ['s','m']:
        for md in ['time','q']:
            combos.append((op,rg,md))
random.shuffle(combos)
for op,rg,md in combos[:53]:
    lo,hi,rl=RG[rg]
    if op=='make10' and rg=='m': lo,hi,rl=1,99,'100'
    add(f'mq_{op}_{rg}_{md}',f'{OPJ[op]} {rl} {MD[md][0]}',f'{OPE[op]} {rg.upper()} {MD[md][1]}','puzzle',['solo'],f'{rl}の{OPJ[op]}。'+{'time':'60秒で何問とけるか。','q':'20問のタイムアタック。','sudden':'まちがえるまで続くサドンデス。'}[md],'mathq',dict(op=op,lo=lo,hi=hi,mode=md),mo='grid',pal=random.choice(PALS),price=random.choice([0,0,100,100,200]))
RF=[('odd',2,45,1,'いろちがいさがし','ODD COLOR'),('odd',3,60,1.3,'いろちがいさがし ハード','ODD COLOR HARD'),('odd',2,30,.8,'いろちがい30秒','ODD COLOR 30'),('odd',4,60,1.6,'いろちがい 達人','ODD COLOR EXPERT'),
    ('shape',3,45,1,'かたちちがいさがし','ODD SHAPE'),('shape',4,60,1,'かたちちがい ハード','ODD SHAPE HARD'),('shape',2,30,1,'かたちちがい30秒','ODD SHAPE 30'),('shape',5,60,1,'かたちちがい 達人','ODD SHAPE EXPERT'),
    ('stroop',0,30,1,'もじのいろ30秒','COLOR WORDS 30'),('stroop',0,60,1,'もじのいろ60秒','COLOR WORDS 60'),('stroop',0,45,1,'もじのいろ','COLOR WORDS'),('stroop',0,90,1,'もじのいろ マラソン','COLOR WORDS MARATHON'),
    ('react',0,0,1,'はんのうテスト','REACTION TEST'),('react',0,0,1,'はやおしテスト','QUICK PRESS'),
    ('count',0,30,1,'いくつあった30秒','QUICK COUNT 30'),('count',0,60,1,'いくつあった','QUICK COUNT'),('count',0,90,1,'いくつあった マラソン','QUICK COUNT MARATHON'),('count',0,45,1,'しゅんかんカウント','FLASH COUNT'),
    ('odd',5,90,1.2,'いろちがい マラソン','ODD COLOR MARATHON'),('shape',3,90,1,'かたちちがい マラソン','ODD SHAPE MARATHON'),('odd',3,45,1,'いろちがい ふつう','ODD COLOR NORMAL'),('shape',4,45,1,'かたちちがい ふつう','ODD SHAPE NORMAL'),('stroop',0,20,1,'もじのいろ20秒','COLOR WORDS 20'),('count',0,20,1,'いくつあった20秒','QUICK COUNT 20')]
for i,(md,n,tm,df,t,en) in enumerate(RF):
    add(f'rf_{md}_{i:02d}',t,en,'puzzle',['solo'],{'odd':'1つだけ色がちがうタイルを見つける。','shape':'1つだけ形がちがうものを見つける。','stroop':'文字の意味ではなく色をえらぶ。','react':'緑になった瞬間に押す反応速度テスト。','count':'一瞬だけ出る点の数を当てる。'}[md]+(f'{tm}秒。' if tm else ''),'reflex',dict(mode=md,n=n or 2,time=tm or 45,diff=df),mo='blobs',pal=random.choice(PALS),price=random.choice([0,100,100,200]))
for w,h,k,ri,mv,t,en in [(10,10,3,0,0,'まとめけし','COLLAPSE'),(12,10,4,0,0,'まとめけし ワイド','COLLAPSE WIDE'),(14,12,5,0,0,'まとめけし 大盤','COLLAPSE BIG'),(8,8,3,0,0,'ミニまとめけし','MINI COLLAPSE'),(10,10,4,0,15,'まとめけし 15手','COLLAPSE 15 MOVES'),
    (12,12,5,0,25,'まとめけし 25手','COLLAPSE 25 MOVES'),(10,12,4,1,0,'せりあがりけし','RISING COLLAPSE'),(12,14,5,1,0,'せりあがりけし ハード','RISING COLLAPSE HARD'),(8,10,3,1,0,'せりあがりけし やさしい','RISING COLLAPSE EASY'),
    (16,10,6,0,0,'6色まとめけし','SIX COLOR COLLAPSE'),(10,10,2,0,10,'2色10手','TWO COLOR TEN'),(12,10,3,0,20,'まとめけし 20手','COLLAPSE 20 MOVES'),(14,8,4,0,0,'よこながけし','LONG COLLAPSE'),(8,14,4,1,0,'たてながせりあがり','TALL RISING')]:
    add(f'co_{w}{h}_{k}_{ri}_{mv}',t,en,'puzzle',['solo'],f'{w}×{h}・{k}色のブロックをまとめて消す。'+('下からせりあがる。' if ri else '')+(f'{mv}手まで。' if mv else ''),'collapse',dict(w=w,h=h,k=k,rise=ri,moves=mv),mo='blobs',pal=random.choice(PALS))
for n,k,vs,t,en in [(10,4,0,'いろぬり ミニ','FLOOD MINI'),(14,6,0,'いろぬり14','FLOOD 14'),(18,6,0,'いろぬり18','FLOOD 18'),(14,8,0,'8色いろぬり','FLOOD 8 COLORS'),(20,7,0,'いろぬり 大盤','FLOOD BIG'),
    (10,5,1,'じんちとり ミニ','TERRITORY MINI'),(14,6,1,'じんちとり','TERRITORY'),(18,7,1,'じんちとり 大盤','TERRITORY BIG'),(12,8,1,'じんちとり 8色','TERRITORY 8 COLORS'),(16,5,1,'じんちとり 5色','TERRITORY 5 COLORS')]:
    add(f'fl_{n}_{k}_{vs}',t,en,'puzzle',['npc'] if vs else ['solo'],(f'NPCと色をえらびあって陣地を広げる。' if vs else '左上から色をぬり広げて1色にする。')+f'{n}×{n}・{k}色。','flood',dict(n=n,k=k,vs=vs),mo='grid',pal=random.choice(PALS))
for tp,wr,ps,t,en,dd in [('golf',0,1,'ゴルフ','GOLF SOLITAIRE','台札と1ちがいのカードを取っていく。'),('golf',1,1,'ゴルフ つながり','GOLF WRAP','KとAもつながるゴルフ。'),('tripeaks',1,1,'トライピークス','TRIPEAKS','3つの山を連続で取りくずす。'),
    ('tripeaks',0,1,'トライピークス ハード','TRIPEAKS HARD','KとAがつながらないトライピークス。'),('pyramid',0,1,'ピラミッド','PYRAMID','合計13になる2枚を取る。'),('pyramid',0,3,'ピラミッド 3回めくり','PYRAMID THREE PASS','山札を3回までめくれるピラミッド。'),
    ('acesup',0,1,'エースアップ','ACES UP','同じマークの弱いカードを捨てていく。'),('pyramid',0,2,'ピラミッド 2回めくり','PYRAMID TWO PASS','山札を2回までめくれる。'),('golf',1,1,'ゴルフ れんぞく','GOLF STREAK','連続で取るほど高得点のゴルフ。')]:
    add(f'so_{tp}_{wr}_{ps}' + ('b' if t.endswith('れんぞく') else ''),t,en,'card',['solo'],dd,'soli',dict(type=tp,wrap=wr,passes=ps),mo='domino',pal=['#2f6f5a','#ffffff','#e2493f','#ffffff'])

# ---- group 6: 3D ----
D3=[]
for lanes,sp,col,sky,gnd,t,en in [(3,1,'#e9821c','#bfe3f7','#8fcf7a','3Dラン','3D RUN'),(3,1.3,'#2f9ec4','#f7d9bf','#e0c08a','3Dラン さばく','3D RUN DESERT'),(5,1.1,'#9b6fd6','#cfe8f7','#a8d8a0','3Dラン ワイド','3D RUN WIDE'),(3,1.6,'#e2493f','#d8d0f2','#b8a8e0','3Dラン ハイパー','3D RUN HYPER'),
  (4,1.2,'#3fa56a','#ffe4c8','#f0b888','3Dラン ゆうやけ','3D RUN SUNSET'),(3,.85,'#f5c23b','#d8f0ff','#c8e8ff','3Dラン ゆきみち','3D RUN SNOW'),(5,1.45,'#e9821c','#c8f0e0','#80c8a0','3Dラン ワイドハード','3D RUN WIDE HARD'),(4,1,'#e07bb0','#f8e0ee','#e8b8d0','3Dラン さくら','3D RUN SAKURA'),(3,2,'#2b2f3a','#e8e8e8','#bcbcbc','3Dラン ゴースト','3D RUN GHOST')]:
    D3.append((t,en,dict(t='run',lanes=lanes,sp=sp,col=col,sky=sky,ground=gnd),'走って、とんで、コインを集める3Dランゲーム。'))
for lanes,sp,nt,t,en in [(3,1,0,'3Dドライブ','3D DRIVE'),(4,1.2,0,'3Dドライブ 4車線','3D DRIVE FOUR'),(5,1.3,0,'3Dドライブ ワイド','3D DRIVE WIDE'),(3,1,1,'3Dナイトドライブ','3D NIGHT DRIVE'),(4,1.3,1,'3Dナイトドライブ 4車線','3D NIGHT DRIVE FOUR'),(3,1.7,0,'3Dドライブ ターボ','3D DRIVE TURBO'),(5,1.5,1,'3Dナイトハイウェイ','3D NIGHT HIGHWAY'),(2,1.4,0,'3Dドライブ 2車線','3D DRIVE TWO LANE'),(4,.9,0,'3Dドライブ のんびり','3D DRIVE EASY')]:
    D3.append((t,en,dict(t='drive',lanes=lanes,sp=sp,night=nt),'3Dの道路で車をよけて走る。'+('夜道はライトだけがたより。' if nt else '')))
for sp,bg,wl,rg,t,en in [(1,'#1a1d38','#3a4a8a','#7fd0ff','3Dトンネル','3D TUNNEL'),(1.3,'#2a1530','#7a3a6a','#ffb0d8','3Dトンネル ピンク','3D TUNNEL PINK'),(1.6,'#0e2a24','#2a7a6a','#a0ffe0','3Dトンネル ハイパー','3D TUNNEL HYPER'),(.8,'#1e2a40','#4a6a9a','#ffe08a','3Dトンネル やさしい','3D TUNNEL EASY'),
  (1.2,'#30200e','#8a5a2a','#ffd08a','3Dトンネル こはく','3D TUNNEL AMBER'),(1.9,'#101010','#3a3a3a','#ffffff','3Dトンネル モノクロ','3D TUNNEL MONO'),(1.4,'#10203a','#2a5aa0','#80ffff','3Dトンネル ブルー','3D TUNNEL BLUE'),(1.1,'#2a3a10','#5a8a2a','#e0ff80','3Dトンネル もり','3D TUNNEL FOREST')]:
    D3.append((t,en,dict(t='tunnel',sp=sp,bg=bg,wall=wl,ring=rg),'回るトンネルの中をとびぬけ、ブロックをよける。'))
for n,dk,st,tl,wc,fl,t,en in [(6,0,0,0,'#c9b48a','#7fa86a','3Dめいろ ミニ','3D MAZE MINI'),(9,0,0,0,'#c9b48a','#7fa86a','3Dめいろ','3D MAZE'),(12,0,0,0,'#b8c8d8','#8a9aaa','3Dめいろ 大','3D MAZE BIG'),(8,1,0,0,'#8a7a6a','#3a3a3a','3Dやみめいろ','3D DARK MAZE'),
  (11,1,0,0,'#8a7a6a','#3a3a3a','3Dやみめいろ 大','3D DARK MAZE BIG'),(8,0,4,0,'#e0b8b8','#a8c8a0','3Dほしあつめめいろ','3D STAR MAZE'),(10,0,6,0,'#b8d0e0','#a0b8a0','3Dほしあつめめいろ 大','3D STAR MAZE BIG'),(8,0,0,90,'#c9b48a','#7fa86a','3Dめいろ 90秒','3D MAZE 90 SEC'),
  (10,1,3,0,'#7a6a8a','#2a2a3a','3Dやみほしめいろ','3D DARK STAR MAZE'),(15,0,0,0,'#d8c8a8','#90b080','3Dめいろ 特大','3D MAZE HUGE')]:
    D3.append((t,en,dict(t='maze',n=n,dark=dk,stars=st,time=tl,wallc=wc,floor=fl),'3Dの迷路を歩いてゴールへ。'+('暗くて少し先しか見えない。' if dk else '')+(f'星{st}こを集めてから。' if st else '')+(f'{tl}秒以内に。' if tl else '')))
for sz,ho,tl,t,en in [(7,0,60,'3Dころころ','3D ROLL'),(9,0,60,'3Dころころ ワイド','3D ROLL WIDE'),(7,1,60,'3Dころころ あなあき','3D ROLL HOLES'),(9,2,60,'3Dころころ あなだらけ','3D ROLL MANY HOLES'),(5,1,45,'3Dころころ ミニ','3D ROLL MINI'),(11,1,90,'3Dころころ ビッグ','3D ROLL BIG'),(7,2,30,'3Dころころ 30秒','3D ROLL 30 SEC'),(9,1,120,'3Dころころ マラソン','3D ROLL MARATHON')]:
    D3.append((t,en,dict(t='roll',size=sz,holes=ho,time=tl),'台をかたむけてボールを転がし、宝石を集める。'+('穴に注意。' if ho else '')))
for sp,w,bg,t,en in [(1,3,'#f3e6d8','3Dタワーつみ','3D STACK'),(1.4,3,'#e0ecf5','3Dタワーつみ はやい','3D STACK FAST'),(1,2,'#eef3e0','3Dタワーつみ ほそい','3D STACK THIN'),(.8,4,'#f5e0ea','3Dタワーつみ やさしい','3D STACK EASY'),(1.8,3,'#e8e0f5','3Dタワーつみ げきむず','3D STACK EXTREME'),(1.2,2.5,'#fff0d8','3Dタワーつみ ふつう','3D STACK NORMAL')]:
    D3.append((t,en,dict(t='stack',sp=sp,w=w,bg=bg),'動くブロックを落として高く積む3Dタワー。'))
for sp,rg,pl,sky,t,en in [(1,1.6,0,'#a8d8f5','3Dフライト','3D FLIGHT'),(1.3,1.4,1,'#a8d8f5','3Dフライト 柱','3D FLIGHT PILLARS'),(1,1.1,0,'#f5d8b8','3Dフライト 小さな輪','3D FLIGHT SMALL RINGS'),(1.6,1.6,1,'#d8c8f5','3Dフライト ハイパー','3D FLIGHT HYPER'),(.8,2,0,'#c8f0e0','3Dフライト のんびり','3D FLIGHT EASY'),(1.2,1.2,1,'#f0e0c8','3Dフライト ゆうがた','3D FLIGHT DUSK')]:
    D3.append((t,en,dict(t='fly',sp=sp,ring=rg,pillars=pl,sky=sky),'空を飛んで輪をくぐる3Dフライト。'+('柱をよけながら。' if pl else '')))
for tl,sp,bm,t,en in [(45,1,0,'3Dまとあて','3D SHOOTING GALLERY'),(30,1.3,.15,'3Dまとあて 30秒','3D GALLERY 30'),(60,1,.2,'3Dまとあて 60秒','3D GALLERY 60'),(45,1.6,.1,'3Dまとあて はやい','3D GALLERY FAST'),(45,.8,0,'3Dまとあて やさしい','3D GALLERY EASY'),(60,1.4,.3,'3Dまとあて ばくだん','3D GALLERY BOMBS')]:
    D3.append((t,en,dict(t='shoot',time=tl,sp=sp,bomb=bm),'動く的をねらう3Dシューティングギャラリー。'+('黒い的は減点。' if bm else '')))
for i,(t,en,pp,dd) in enumerate(D3):
    add(f'd3_{pp["t"]}_{i:02d}',t,en,'action',['solo'],dd+'（3D）','g3d',pp,mo='stars',pal=random.choice(DARK),price=random.choice([0,200,300,300,400,500,600]))

# ---- group 7: more variants (round-robin across families) ----
import itertools
IDS=set(e['id'] for e in E);TT=set(e['t'] for e in E)
FAM={}
def V(fam,id,t,en,g,m,d,f,pp,mo='grid',pal=None,price=None):
    if id in IDS: return
    IDS.add(id);FAM.setdefault(fam,[]).append((id,t,en,g,m,d,f,pp,mo,pal,price))
R7=random.Random(77)
# mnk
for w,h,k,gr,mi,wr in itertools.product([5,6,7,8,9,10,11],[5,6,7,8,9],[4,5],[0,1],[0,1],[0,1]):
    if k>max(w,h) or (gr and w>11) or (not gr and abs(w-h)>2) or (gr and h>w+1) : continue
    if R7.random()<.75: continue
    t=f'{"おとし" if gr else ""}{k}もく {w}×{h}'+('よけ' if mi else '')+(' ループ' if wr else '')
    V('mnk',f'mk_{w}{h}{k}{gr}{mi}{wr}',t,f'CONNECT {k} {w}X{h}'+(' DROP' if gr else '')+(' MISERE' if mi else '')+(' TORUS' if wr else ''),'board',BO,f'{w}×{h}の盤で'+('石を下から積み、' if gr else '')+(f'{k}つ並べたら負け。' if mi else f'{k}つ並べたら勝ち。')+('盤のはしがつながる。' if wr else '')+'NPC・ふたり・オンライン対戦。','mnk',dict(w=w,h=h,k=k,grav=gr,mis=mi,wrap=wr),mo='rings')
# lights
for n,pt,wr,k in itertools.product([3,4,5,6,7,8],list(PN),[0,1],[2,3,4]):
    if (k>2 and n>6) or R7.random()<.55: continue
    V('lights',f'lt_{pt}{n}{"w" if wr else ""}{"c%d"%k if k>2 else ""}',f'ライト{PN[pt]}{n}×{n}'+('ループ' if wr else '')+(f'{k}色' if k>2 else ''),f'LIGHTS {PE[pt]} {n}','puzzle',['solo'],f'{n}×{n}のライトを全部消すパズル。押すと{PN[pt]}の形で切りかわる。'+('盤はループ。' if wr else '')+(f'{k}色が順に回る。' if k>2 else ''),'lights',dict(n=n,pat=pt,wrap=wr,col=k),pal=R7.choice(DARK))
# slide
for w,h,o,pic in itertools.product([2,3,4,5,6],[2,3,4,5,6],['row','snake','rev'],[0,1]):
    if w*h<6 or w*h>36 or R7.random()<.6: continue
    V('slide',f'sl_{w}{h}{o}{pic}',f'{"いろ" if pic else ""}スライド {w}×{h}'+({'row':'','snake':' ぐるぐる','rev':' さかさ'}[o]),f'SLIDE {w}X{h} {o.upper()}','puzzle',['solo'],f'{w}×{h}のスライドパズル。','slide',dict(w=w,h=h,order=o,pic=pic))
# sudoku
for n,ho,dg in [(4,7,0),(4,8,0),(4,11,1),(6,16,0),(6,18,0),(6,22,0),(9,40,0),(9,42,0),(9,46,0),(9,50,0),(9,52,0),(9,56,0),(9,38,1),(9,48,1),(9,52,1),(4,6,1)]:
    lv={4:'ミニナンプレ',6:'ナンプレ6',9:'ナンプレ'}[n]
    V('sudoku',f'su_{n}_{ho}{"x" if dg else ""}',f'{lv}{" 対角" if dg else ""} レベル{ho}',f'SUDOKU {n} L{ho}','puzzle',['solo'],f'{n}×{n}の数字パズル（空きマス{ho}）。','sudokuf',dict(n=n,holes=ho,diag=dg),pal=['#f6f3ec','#2b2f3a','#2f5fc4','#2b2f3a'])
# mines
for w,h,dens,wr in itertools.product([7,8,9,10,12,14,16,18],[7,8,9,10,12],[.12,.16,.2,.24],[0,1]):
    if R7.random()<.8: continue
    m=max(4,round(w*h*dens));V('mines',f'mi_{w}{h}_{m}{"w" if wr else ""}',f'{"ループ" if wr else ""}地雷 {w}×{h} {m}こ',f'MINES {w}X{h} {m}','puzzle',['solo'],f'{w}×{h}に地雷{m}こ。'+('ループ盤。' if wr else ''),'minesf',dict(w=w,h=h,m=m,wrap=wr),pal=R7.choice(DARK))
# merge
for n,go,fb,rk,bs in itertools.product([3,4,5,6],[512,1024,2048,4096],[0],[0,1,3],[2,3]):
    if R7.random()<.75: continue
    g2=go*bs//2;V('merge',f'mg_{n}_{g2}_{rk}',f'合体{g2} {n}×{n}'+(f' 岩{rk}' if rk else ''),f'MERGE {g2} {n}X{n}','puzzle',['solo'],f'{n}×{n}で{g2}をめざす合体パズル。','merge',dict(n=n,goal=g2,fib=0,rocks=rk,base=bs),pal=['#f5efe3','#e9821c','#f5c23b','#5a4a3a'])
for n,go in [(3,89),(4,377),(5,1597),(6,2584)]:
    V('merge',f'mg_{n}_{go}_f',f'フィボナッチ合体 {n}×{n}',f'FIB MERGE {n}','puzzle',['solo'],f'フィボナッチ数を合体させて{go}をめざす。','merge',dict(n=n,goal=go,fib=1,base=1))
# pairs
for c,r,st,tl,vs in itertools.product([3,4,5,6,8],[2,3,4,5,6],[2,3],[0,30,45,90],[0,1]):
    if (c*r)%st or c*r>40 or c*r<8 or (vs and tl) or R7.random()<.85: continue
    V('pairs',f'pr_{c}{r}_{st}_{tl}_{vs}',f'{"たいせん" if vs else ""}{"3枚そろえ" if st==3 else "しんけいすいじゃく"}{c*r}'+(f' {tl}秒' if tl else ''),f'PAIRS {c*r} {st}','puzzle',['npc'] if vs else ['solo'],f'{c*r}枚で{st}枚ずつそろえる。','pairs',dict(c=c,r=r,set=st,time=tl,vs=vs),mo='rings')
# numtouch
for n,md,sh in itertools.product([3,4,5,6,7,8],['up','down','alt'],[0,1]):
    V('num',f'nt_{n}{md}{sh}',f'{ {"up":"","down":"さかさ","alt":"赤青"}[md]}{"シャッフル" if sh else ""}数字タッチ {n*n}',f'NUMBER TOUCH {n*n} {md.upper()}','puzzle',['solo'],f'{n}×{n}の数字を順にタッチ。','numtouch',dict(n=n,mode=md,shuf=sh),pal=['#f6f4ee','#2b2f3a','#e2493f','#2b2f3a'])
# hanoi
for d,pg,aj in itertools.product([3,4,5,6,7,8,9],[3,4],[0,1]):
    if aj and (pg==4 or d>6): continue
    V('hanoi',f'hn_{d}_{pg}_{aj}',f'{"となり" if aj else ""}ハノイ{d}'+(' 4本' if pg==4 else ''),f'HANOI {d}','puzzle',['solo'],f'{d}まいの円盤を移す。','hanoi',dict(d=d,pegs=pg,adj=aj),mo='bars')
# peg
for bd in ['french','cross','diamond','square','tri6','wiegleb','asym','tri5']:
    V('peg',f'pg_{bd}1',f'ななめペグ {bd}'.replace('french','フランス').replace('cross','十字').replace('diamond','ダイヤ').replace('square','四角').replace('tri6','三角21').replace('tri5','三角15').replace('wiegleb','大十字').replace('asym','ゆがみ'),f'DIAGONAL PEGS {bd.upper()}','puzzle',['solo'],'ななめにも飛べるペグソリテア。','peg',dict(board=bd,diag=1),mo='pawns')
# codebreak
for L,K,dp in itertools.product([3,4,5,6],[4,5,6,7,8],[0,1]):
    if (not dp and K<L) : continue
    T=6+L*2-(0 if dp else 1)
    V('code',f'cb_{L}{K}{dp}{T}',f'いろあて {L}けた{K}色'+(' かぶり' if dp else ''),f'CODE {L}/{K}','puzzle',['solo'],f'{K}色・{L}けたの色当て。','codebreak',dict(len=L,colors=K,dup=dp,tries=T),mo='rings')
# dodge
for pt,mv,sp,cn in itertools.product(['rain','side','ring','bounce','laser','seek','mix'],['xy','x'],[.8,1.2,1.7,2.2],[0,1]):
    if R7.random()<.7: continue
    V('dodge',f'dg_{pt}_{mv}_{int(sp*10)}_{cn}',f'{PJ[pt]}よけ'+('ライン' if mv=='x' else '')+f' スピード{int(sp*10)}'+(' コイン' if cn else ''),f'DODGE {PE2[pt]} {int(sp*10)}','action',['solo'],f'{PJ[pt]}の攻撃をよける。','dodge',dict(pat=pt,mv=mv,sp=sp,coin=cn),mo='stars',pal=R7.choice(DARK))
# catcher
for sp,bm,wd,tm,w in itertools.product([.9,1.2,1.5,1.8],[0,.15,.3],[0,1],[0,30,60],[70,100,140]):
    if R7.random()<.93: continue
    V('catch',f'ct_{int(sp*10)}_{int(bm*100)}_{wd}_{tm}_{w}',f'キャッチ{"かぜ" if wd else ""}{"ばくだん" if bm else ""} {int(sp*10)}'+(f' {tm}秒' if tm else '')+(f' かご{w}' if w!=100 else ''),f'CATCH {int(sp*10)}','action',['solo'],'くだものを受けとめる。','catcher',dict(sp=sp,bomb=bm,wind=wd,time=tm,w=w,gold=1),mo='burst',pal=['#eaf5fb','#e2493f','#3fa56a','#2b4a1c'])
# jumper
for md,sp in itertools.product(['run','dbl','flip','hop','duck'],[.9,1.15,1.5,2.0]):
    V('jump',f'jp_{md}_{int(sp*100)}',{'run':'ジャンプラン','dbl':'2段ジャンプラン','flip':'グラビティラン','hop':'あしばジャンプ','duck':'とりよけラン'}[md]+f' レベル{int(sp*100)}',f'{md.upper()} RUN {int(sp*100)}','action',['solo'],'走ってとぶアクション。','jumper',dict(mode=md,sp=sp,col=R7.choice(['#3fa56a','#c98a3a','#9b6fd6','#2aa198'])),mo='bars')
# bricks
k=0
for ly,hd,mu,mv,sp in itertools.product(list(LJ),[0,.3,.6],[0,1],[0,1],[.9,1.2]):
    if R7.random()<.9: continue
    k+=1;cc=R7.choice([10,11,12,13]);rr=R7.choice([6,7,8,9]);pw=R7.choice([70,90,110]);lv=R7.choice([2,3,4,5])
    V('bricks',f'br_x{k:02d}_{ly}',f'ブロックくずし {LJ[ly]} No.{k}',f'BRICKS {ly.upper()} X{k}','action',['solo'],f'{LJ[ly]}の形のブロックくずし。全{lv}ステージ。','bricks',dict(lay=ly,c=cc,r=rr,hard=hd,multi=mu,move=mv,pw=pw,sp=sp,lv=lv),mo='bars',pal=R7.choice(DARK))
# shmup
for pt,wp,sp,bs,au in itertools.product(list(SJ),list(WJ),[.9,1.25,1.7],[0,1],[1,0]):
    if R7.random()<.86: continue
    V('shmup',f'sh_{pt}_{wp}_{int(sp*100)}_{bs}{au}',f'スターシューター {SJ[pt]}・{WJ[wp] or "ノーマル"} {int(sp*100)}'+('' if au else ' 手うち'),f'STAR SHOOTER {pt.upper()} {int(sp*100)}','action',['solo'],f'{SJ[pt]}の敵をうつ。'+('' if au else '{a}でうつ。'),'shmup',dict(pat=pt,wep=wp,sp=sp,boss=bs,auto=bool(au)),mo='stars',pal=R7.choice(DARK))
# snakes
for n,wr,mp,sp,vs,gr in itertools.product([14,18,22,26],[0,1],['none','box','cross','pillars','rooms','random'],[.9,1.2,1.5],[0,1],[1,2]):
    if R7.random()<.93: continue
    V('snake',f'sn_{n}_{wr}_{mp}_{int(sp*10)}_{vs}_{gr}',f'{"へびバトル" if vs else "へび"} {n}マス'+({'none':'','box':' はこ','cross':' じゅうじ','pillars':' はしら','rooms':' へや','random':' いわ'}[mp])+(' ループ' if wr else '')+f' {int(sp*10)}',f'SNAKE {n} {mp.upper()}','action',['npc'] if vs else ['solo'],'へびを長くするゲーム。','snakes',dict(n=n,wrap=wr,map=mp,sp=sp,vs=vs,grow=gr),mo='maze',pal=['#eef3e6','#3fa56a','#e2493f','#2b4a1c'])
# whack
for c,r,tm,bd,sp in itertools.product([2,3,4,5],[2,3,4],[20,30,45,60],[0,.2,.35],[1,1.3,1.6]):
    if R7.random()<.94: continue
    V('whack',f'wh_{c}{r}_{tm}_{int(bd*100)}_{int(sp*10)}',f'もぐらたたき {c*r}穴 {tm}秒'+(' うさぎ' if bd else '')+f' {int(sp*10)}',f'WHACK {c*r} {tm}','action',['solo'],'もぐらをたたく。','whack',dict(c=c,r=r,time=tm,bad=bd,sp=sp,gold=1),mo='burst',pal=['#bfe3a0','#9a6b4a','#e2493f','#2b4a1c'])
# rhythm
for L,bpm,dn in itertools.product([3,4,5],[85,100,115,130,145,160,175],[.45,.6,.75]):
    if R7.random()<.6: continue
    V('rhythm',f'rt_{L}_{bpm}_{int(dn*100)}_45',f'リズムタップ{L} テンポ{bpm}'+({.45:' やさしい',.6:'',.75:' ぎっしり'}[dn]),f'RHYTHM {L} {bpm}','action',['solo'],f'{L}レーン・テンポ{bpm}のリズムゲーム。','rhythm',dict(lanes=L,bpm=bpm,dens=dn,len=45,spd=.8+bpm/300),mo='bars',pal=R7.choice(DARK))
# racer
for ln,sp,fu,ni,oi,fr in itertools.product([2,3,4,5],[.9,1.2,1.5],[0,1],[0,1],[0,1],[0,1]):
    if R7.random()<.85: continue
    V('racer',f'rc_{ln}_{int(sp*10)}_{fu}{ni}{oi}{fr}',f'ハイウェイ{ln} '+''.join(x for x,f in [('ガソリン',fu),('よる',ni),('オイル',oi),('フリー',fr)] if f)+f' {int(sp*10)}',f'HIGHWAY {ln} {int(sp*10)}','action',['solo'],f'{ln}車線のレース。','racer',dict(lanes=ln,sp=sp,fuel=fu,night=ni,oil=oi,free=fr),mo='bars',pal=['#55585e','#2f5fc4','#f5c23b'])
# timing
for ta in [1,2,4,6,8,9,12,20]:
    for hd in [0,1]:
        V('timing',f'tm_stop_{ta}_{hd}_10',f'{"かくれ" if hd else "ぴったり"}{ta}秒',f'JUST {ta} SEC','action',['solo'],f'{ta}秒ぴったりで止める。','timing',dict(mode='stop',target=ta,hide=hd,sp=1),mo='rings')
for md in ['zone','ring']:
    for sp in [.6,1.2,1.7,2.0]:
        V('timing',f'tm_{md}_0_0_{int(sp*10)}',{'zone':'ゲージストップ','ring':'リングあわせ'}[md]+f' {int(sp*10)}',f'{md.upper()} {int(sp*10)}','action',['solo'],'タイミングよく止める。','timing',dict(mode=md,target=0,hide=0,sp=sp),mo='rings')
# math
for op,rg,md in combos[53:]+[(o,r,'t30') for o in ['add','sub','mul','div','mix','missing','chain'] for r in ['s','m']]:
    lo,hi,rl=RG[rg]
    if op=='make10' and rg=='m': lo,hi,rl=1,99,'100'
    mm='time' if md=='t30' else md;tt=30 if md=='t30' else 60
    V('math',f'mq_{op}_{rg}_{md}',f'{OPJ[op]} {rl} '+('30秒' if md=='t30' else MD[md][0]),f'{OPE[op]} {rg.upper()} {md.upper()}','puzzle',['solo'],f'{rl}の{OPJ[op]}。','mathq',dict(op=op,lo=lo,hi=hi,mode=mm,time=tt),price=R7.choice([0,0,100,200]))
# reflex
for md,n,tm,df in itertools.product(['odd','shape','stroop','count'],[2,3,4],[25,40,75],[1,1.4]):
    if (md in('stroop','count') and (n>2 or df>1)) or R7.random()<.55: continue
    V('reflex',f'rf_{md}_{n}{tm}{int(df*10)}',{'odd':'いろちがい','shape':'かたちちがい','stroop':'もじのいろ','count':'いくつあった'}[md]+f' {tm}秒'+(f' {n}から' if md in('odd','shape') else '')+(' ハード' if df>1 else ''),f'{md.upper()} {tm}','puzzle',['solo'],'目と頭の反応ゲーム。','reflex',dict(mode=md,n=n,time=tm,diff=df),mo='blobs')
# collapse & flood
for w,h,kk,ri,mv in itertools.product([8,10,12,14,16],[8,10,12,14],[2,3,4,5,6],[0,1],[0,15,25]):
    if (ri and mv) or R7.random()<.94: continue
    V('collapse',f'co_{w}{h}_{kk}_{ri}_{mv}',f'{"せりあがり" if ri else "まとめ"}けし {w}×{h} {kk}色'+(f' {mv}手' if mv else ''),f'COLLAPSE {w}X{h} {kk}','puzzle',['solo'],'同じ色をまとめて消す。','collapse',dict(w=w,h=h,k=kk,rise=ri,moves=mv),mo='blobs')
for n,kk,vs in itertools.product([8,10,12,14,16,18,20,22],[4,5,6,7,8],[0,1]):
    if R7.random()<.82: continue
    V('flood',f'fl_{n}_{kk}_{vs}',f'{"じんちとり" if vs else "いろぬり"} {n}×{n} {kk}色',f'{"TERRITORY" if vs else "FLOOD"} {n} {kk}','puzzle',['npc'] if vs else ['solo'],'色をぬり広げる。','flood',dict(n=n,k=kk,vs=vs))
# kalah & take
for pp,sd,cap,rest,nx in itertools.product([4,5,6,7,8],[3,4,5,6],[1,0],['own','emp'],[0,1]):
    if R7.random()<.94: continue
    V('kalah',f'kl_{pp}{sd}{cap}{rest}{nx}',f'カラハ 穴{pp}・種{sd}'+('' if cap else ' 横どりなし')+(' ひっくり' if rest=='emp' else '')+(' 一手ずつ' if nx else ''),f'KALAH {pp}/{sd}','board',BO,'カラハのルール違い。NPC・ふたり・オンライン対戦。','kalah',dict(pits=pp,seeds=sd,cap=bool(cap),rest=rest,noExtra=bool(nx)),mo='pits')
for st in [[1,2],[1,4],[2,3],[1,2,4],[1,3,5],[2,3,7],[1,5,6],[3,4,5]]:
    for mi in [0,1]:
        V('take',f'tk_s{"".join(map(str,st))}{mi}',f'とりっこ{"・".join(map(str,st))}'+(' さいごまけ' if mi else ''),f'TAKE {" ".join(map(str,st))}','board',BO,f'{"・".join(map(str,st))}こずつ取る取りあい。','take',dict(type='sub',set=st,mis=mi,min=14,max=24),mo='heaps')
# 3D more
for i,(t,en,pp,dd) in enumerate(D3):
    q=dict(pp);
    for key,mul in [('sp',1.35),('time',1.5),('n',1.3),('size',1.2)]:
        if key in q and isinstance(q[key],(int,float)) and q[key]: q[key]=round(q[key]*mul,2) if key=='sp' else int(q[key]*mul) if key!='n' else min(18,int(q[key]*mul))
    V('d3',f'd3x_{pp["t"]}_{i:02d}',t+' EX',en+' EX','action',['solo'],dd+'（3D・EX版）','g3d',q,mo='stars',pal=R7.choice(DARK))
order=list(FAM)
added=0
while added<944-len(E)+added and any(FAM.values()):
    for f in order:
        if FAM[f] and len(E)<944:
            id,t,en,g,m,d,f2,pp,mo,pal,price=FAM[f].pop(0)
            base=t;nn=2
            while t in TT: t=f'{base} {nn}';nn+=1
            TT.add(t);add(id,t,en,g,m,d,f2,pp,price=price,mo=mo,pal=pal)
    if len(E)>=944: break

# ---- group 8: free install games (price 0, inst) ----
R8=random.Random(88);base=list(E);CARF=('racer',)
def tweak(e):
    f=e['f'];p=dict(e['p']);tt=''
    if f=='mnk': p['w']+=1;p['h']+=1;tt=' ワイド'
    elif f=='kalah': p['seeds']+=1;tt=' たね+1'
    elif f=='take': p['mis']=0 if p.get('mis') else 1;tt=' 逆ルール'
    elif f=='lights': p['wrap']=0 if p.get('wrap') else 1;tt=' ループ' if p['wrap'] else ' ノーマル'
    elif f=='slide': p['pic']=0 if p.get('pic') else 1;tt=' いろ' if p['pic'] else ' 数字'
    elif f=='sudokuf': p['holes']=max(4,p['holes']-3);tt=' やさしい'
    elif f=='minesf': p['m']=max(3,round(p['m']*.8));tt=' やさしい'
    elif f=='merge': p['rocks']=p.get('rocks',0)+1;tt=' 岩+1'
    elif f=='pairs':
        if p.get('vs'): p['c'],p['r']=p['r'],p['c'];tt=' たて'
        else: p['time']=(p.get('time') or 0)+60;tt=' じかん制'
    elif f=='numtouch': p['shuf']=0 if p.get('shuf') else 1;tt=' シャッフル' if p['shuf'] else ' そのまま'
    elif f=='hanoi': p['d']+=1;tt=' +1まい'
    elif f=='peg': p['diag']=0 if p.get('diag') else 1;tt=' ななめ' if p['diag'] else ' たてよこ'
    elif f=='codebreak': p['tries']+=3;tt=' やさしい'
    elif f=='mathq': p['hi']=p['hi']*2;tt=' ワイド'
    elif f=='reflex': p['time']=p.get('time',45)+15;tt=' ロング'
    elif f=='collapse': p['k']=max(2,p.get('k',4)-1);tt=' へらし色'
    elif f=='flood': p['k']=max(3,p.get('k',6)-1);tt=' へらし色'
    elif f=='rhythm': p['bpm']=p['bpm']-15;p['spd']=round(p.get('spd',1)*.9,2);tt=' ゆっくり'
    elif f=='timing':
        if p['mode']=='stop': p['target']=p['target']+1;tt=' +1秒'
        else: p['sp']=round(p['sp']*.8,2);tt=' やさしい'
    elif f=='g3d':
        if 'sp' in p: p['sp']=round(p['sp']*.8,2);tt=' やさしい'
        elif p['t']=='maze': p['n']=p['n']+2;tt=' ひろい'
        elif p['t']=='roll': p['size']=p['size']+2;tt=' ひろい'
        else: p['time']=p.get('time',45)+15;tt=' ロング'
    elif 'sp' in p: p['sp']=round(p['sp']*.8,2);tt=' やさしい'
    else: return None
    return p,tt
cand=[e for e in base if e['f'] in ('racer','g3d') and (e['f']=='racer' or e['p'].get('t')=='drive')]+R8.sample([e for e in base if not (e['f']=='racer' or (e['f']=='g3d' and e['p'].get('t')=='drive'))],len(base)-50)
n8=0
for e in cand:
    if n8>=500: break
    r=tweak(e)
    if not r: continue
    p,tt=r;id=e['id']+'_f'
    if id in IDS: continue
    IDS.add(id);t=e['t']+tt;base_t=t;k=2
    while t in TT: t=f'{base_t} {k}';k+=1
    TT.add(t);car=e['f']=='racer' or e['p'].get('t')=='drive'
    add(id,t,e['en']+' FREE',e['g'],e['m'],e['d']+('（車のゲーム）' if car else '')+'無料で入手できます。',e['f'],p,price=0,mo=e['mo'],pal=e['pal'])
    E[-1]['inst']=1;n8+=1

H9={'tetro':'落ちてくるブロックをならべて列を消す。','flap':'はばたいてすきまを通りぬける。','skyjump':'足場をふんで上へ上へ。','cross':'車と川をこえて前へすすむ。','cave':'どうくつを飛ぶ。押すと上がる。','fruit':'同じまるを合体させて大きくする。','astro':'回って進んでいん石をうつ。','dots':'めいろのドットを食べつくす。','bubble':'ねらってうって3つそろえて消す。','colm':'落ちてくる宝石を3つそろえる。'}
# ---- group 9: 新作 (neo) ----
R9=random.Random(99)
NEO={
 'tetro':('ブロックフォール','BLOCK FALL',dict(w=[8,10,12],h=[16,20,22],sp=[.8,1,1.3,1.6],set=['std','small','big','mix'],mode=['marathon','40','ultra']),lambda q:f"{ {'std':'','small':'ミニ','big':'ビッグ','mix':'ミックス'}[q['set']]}{ {'marathon':'エンドレス','40':'40ライン','ultra':'2分'}[q['mode']]} {q['w']}×{q['h']} スピード{int(q['sp']*10)}"),
 'flap':('パタパタバード','FLAP BIRD',dict(gr=[.8,1,1.2],gap=[140,170,200,230],sp=[.8,1,1.25,1.5],sky=['#bfe6f7','#ffd9b0','#d8c8f5','#1f2a4a'],col=['#f5c23b','#e2493f','#4fb3e8']),lambda q:f"{ {'#bfe6f7':'あおぞら','#ffd9b0':'ゆうやけ','#d8c8f5':'ゆめぞら','#1f2a4a':'よぞら'}[q['sky']]} すきま{q['gap']} スピード{int(q['sp']*100)} 重さ{int(q['gr']*10)}"),
 'skyjump':('スカイホッパー','SKY HOPPER',dict(dens=[.8,1,1.3],mov=[0,.2,.4],spr=[0,.08,.15],sp=[.9,1,1.2],brk=[0,1]),lambda q:f"足場{int(q['dens']*10)}"+(' うごく' if q['mov'] else '')+(' バネ' if q['spr'] else '')+(' こわれる' if q['brk'] else '')+f" {int(q['sp']*10)}"),
 'cross':('みちわたりチャレンジ','ROAD CROSSER',dict(sp=[.8,1,1.2,1.5,1.8],river=[0,.2,.35,.5],cars=[1,2]),lambda q:f"スピード{int(q['sp']*10)} 川{int(q['river']*100)}%"+(' 車おおめ' if q['cars']==2 else '')),
 'cave':('どうくつフライヤー','CAVE FLYER',dict(sp=[.8,1,1.2,1.5],gap=[220,260,300],bg=['#2a2f45','#1f3a2a','#3a2a1f','#2a1f3a'],rock=['#7a6a5a','#5a7a6a','#8a6a8a']),lambda q:f"{ {'#2a2f45':'よる','#1f3a2a':'もり','#3a2a1f':'さばく','#2a1f3a':'ゆめ'}[q['bg']]}{ {'#7a6a5a':'つち','#5a7a6a':'こけ','#8a6a8a':'すいしょう'}[q['rock']]} はば{q['gap']} スピード{int(q['sp']*10)}"),
 'fruit':('まるまるマージ','ROUND MERGE',dict(lv=[7,8,9,10,11],gv=[.8,1,1.3],rs=[3,4,5]),lambda q:f"{q['lv']}だんかい 重さ{int(q['gv']*10)} はじめ{q['rs']}種"),
 'astro':('いん石ブレイカー','ROCK BREAKER',dict(n=[2,3,4,5,6],sp=[.8,1,1.3,1.6],lives=[1,3,5]),lambda q:f"いん石{q['n']} スピード{int(q['sp']*10)} のこり{q['lives']}"),
 'dots':('ドットイーター','DOT EATER',dict(n=[11,13,15,17],gh=[1,2,3,4,5],sp=[.8,1,1.2]),lambda q:f"めいろ{q['n']} 追手{q['gh']} スピード{int(q['sp']*10)}"),
 'bubble':('バブルシューター','BUBBLE SHOOTER',dict(k=[3,4,5,6,7],rows=[4,6,8],drop=[4,6,8,99]),lambda q:f"{q['k']}色 {q['rows']}だん"+('' if q['drop']==99 else f" {q['drop']}発でさがる")),
 'colm':('ジュエル3','JEWEL THREE',dict(w=[5,6,7,8],h=[11,13,15],k=[4,5,6,7],sp=[.8,1,1.3]),lambda q:f"{q['w']}×{q['h']} {q['k']}色 スピード{int(q['sp']*10)}"),
}
import itertools as _it
QU={'cross':40,'fruit':45,'tetro':58,'colm':57}
for t,(nm,en,space,lab) in NEO.items():
    keys=list(space);combos=list(_it.product(*[space[k] for k in keys]));R9.shuffle(combos);n=0
    for cb in combos:
        if n>=QU.get(t,50): break
        q=dict(zip(keys,cb));q['t']=t;title=f'{nm} {lab(q)}'
        if title in TT: continue
        TT.add(title);n+=1
        add(f'nw_{t}_{n:02d}',title,f'{en} {n}',{'tetro':'puzzle','fruit':'puzzle','bubble':'puzzle','colm':'puzzle'}.get(t,'action'),['solo'],H9[t],'neo',q,mo=R9.choice(['stars','burst','grid','blobs','bars']),pal=R9.choice(DARK+PALS),price=R9.choice([0,0,100,200,300,400]))

# ---- group 10: 新作2 (neo2) ----
R10=random.Random(1010)
NEO2={
 'lander':('つきのちゃくりく','MOON LANDING',200,dict(gv=[.6,.8,1,1.2,1.5],pw=[60,90,120],fuel=[60,100,150],wind=[0,1,2],lv=[3,5,8]),lambda q:f"重力{int(q['gv']*10)} 着陸場{q['pw']} 燃料{q['fuel']}"+(f" 風{q['wind']}" if q['wind'] else '')+f" {q['lv']}ステージ"),
 'missile':('まちをまもれ','CITY DEFENSE',170,dict(sp=[.8,1,1.2,1.5],per=[5,8,12],cities=[3,4,5,6],rad=[35,45,60,70]),lambda q:f"町{q['cities']} ミサイル{q['per']} ばくはつ{q['rad']} スピード{int(q['sp']*10)}"),
 'tron':('ひかりのバイク','LIGHT BIKE',150,dict(n=[24,30,40,50,60],npc=[1,2,3],sp=[.8,1,1.3,1.6,2.0],wrap=[0,1]),lambda q:f"{q['n']}マス 相手{q['npc']} スピード{int(q['sp']*10)}"+(' ループ' if q['wrap'] else '')),
 'grow':('まるまるイーター','BLOB EATER',190,dict(size=[1200,1600,2200,2800],npc=[6,10,14,20],sp=[.8,1,1.3],goal=[80,120,160,220]),lambda q:f"広さ{q['size']//100} 相手{q['npc']} 目標{q['goal']} スピード{int(q['sp']*10)}"),
 'knife':('ナイフなげチャレンジ','KNIFE THROW',180,dict(sp=[.8,1,1.2,1.5,1.8],rev=[0,1,2],kn=[5,7,9,11],st=[3,5,8]),lambda q:f"{q['st']}ステージ ナイフ{q['kn']} スピード{int(q['sp']*10)}"+(f" ぎゃく回転{q['rev']}" if q['rev'] else '')),
 'colorgate':('カラーゲート','COLOR GATE',180,dict(k=[2,3,4],sp=[.8,1,1.3,1.6,2.0],gap=[240,300,360,420],types=[['ring'],['bar'],['ring','bar']]),lambda q:f"{q['k']}色 {'わ' if q['types']==['ring'] else 'バー' if q['types']==['bar'] else 'わとバー'} 間{q['gap']} スピード{int(q['sp']*10)}"),
 'tiles':('くろタイルタップ','BLACK TILE TAP',180,dict(lanes=[3,4,5],sp=[.8,1,1.2,1.5,1.8],acc=[.5,1,2],goal=[0,30,50,100]),lambda q:f"{q['lanes']}レーン スピード{int(q['sp']*10)} 加速{int(q['acc']*10)}"+(f" {q['goal']}枚" if q['goal'] else ' エンドレス')),
 'golf':('ミニゴルフ','MINI GOLF',48,dict(holes=[3,6,9,12],obs=[2,4,6,8],fr=[.8,1,1.3]),lambda q:f"{q['holes']}ホール 障害物{q['obs']} 芝{int(q['fr']*10)}"),
 'tank':('タンクバトル','TANK BATTLE',101,dict(npc=[1,2,3,4,5],walls=[.05,.1,.15,.2],sp=[.8,1,1.3],bounce=[0,1,2]),lambda q:f"敵{q['npc']} かべ{int(q['walls']*100)} スピード{int(q['sp']*10)} はね返り{q['bounce']}"),
 'puyo':('つなげてポン','LINK FOUR',101,dict(w=[5,6,7,8],h=[10,12,14],k=[3,4,5,6],sp=[.8,1,1.3],junk=[0,6,4]),lambda q:f"{q['w']}×{q['h']} {q['k']}色 スピード{int(q['sp']*10)}"+(f" おじゃま{q['junk']}" if q['junk'] else '')),
}
H10={'lander':'ロケットをあやつって着陸する。','missile':'ミサイルをばくはつで止めて町を守る。','tron':'光の線を引くバイクで最後まで残る。','grow':'小さいまるを食べて大きくなる。','knife':'回る丸太にナイフを刺す。','colorgate':'同じ色だけを通りぬける。','tiles':'黒いタイルだけを順番にタップ。','golf':'少ない打数でカップイン。','tank':'戦車で敵をたおす。','puyo':'同じ色4つをつなげて消す。'}
for t,(nm,en,qu,space,lab) in NEO2.items():
    keys=list(space);combos=list(_it.product(*[space[k] for k in keys]));R10.shuffle(combos);n=0
    for cb in combos:
        if n>=qu: break
        q=dict(zip(keys,cb));q['t']=t;title=f'{nm} {lab(q)}'
        if title in TT: continue
        TT.add(title);n+=1
        add(f'n2_{t}_{n:03d}',title,f'{en} {n}','new',['npc'] if t=='tron' else ['solo'],H10[t],'neo2',q,mo=R10.choice(['stars','burst','grid','blobs','bars','rings']),pal=R10.choice(DARK+PALS),price=R10.choice([0,0,100,200,300,400,500]))

# ---- group 11: 人気ゲーム風 (neo3) ----
R11=random.Random(1111)
CATJ={'food':'たべもの','animal':'どうぶつ','place':'ばしょ','game':'ゲーム用語','mix':'ミックス'}
NEO3={
 'typing':('タイピングチャレンジ','TYPING CHALLENGE',63,dict(time=[30,60,90,120],cat=list(CATJ),mm=[(1,4),(4,6),(6,9),(1,9)],bonus=[0,1]),lambda q:f"{CATJ[q['cat']]} {q['time']}秒 {q['mm'][0]}〜{q['mm'][1]}文字"+(' タイムボーナス' if q['bonus'] else '')),
 'survivor':('まものサバイバー','MONSTER SURVIVOR',63,dict(goal=[120,180,300,600],rate=[.7,1,1.4,1.8],hp=[3,5,8],bg=['#dfe9d0','#e9e0d0','#d0dde9']),lambda q:f"{ {'#dfe9d0':'草原','#e9e0d0':'さばく','#d0dde9':'こおり'}[q['bg']]} {q['goal']//60}分 敵{int(q['rate']*10)} 体力{q['hp']}"),
 'plat':('ぼうけんジャンプ','ADVENTURE JUMP',63,dict(len=[40,60,90,130],gaps=[.08,.15,.25],en=[.06,.12,.2],sp=[.9,1.1,1.3],sky=['#bfe3f7','#ffe0c0']),lambda q:f"{'ひるま' if q['sky']=='#bfe3f7' else 'ゆうがた'} ながさ{q['len']} あな{int(q['gaps']*100)} 敵{int(q['en']*100)} スピード{int(q['sp']*10)}"),
 'sling':('スリングショット','SLINGSHOT',60,dict(lv=[3,5,8,12],shots=[2,3,4,5,6,8],wind=[0,1,2]),lambda q:f"{q['lv']}ステージ {q['shots']}発"+(f" 風{q['wind']}" if q['wind'] else '')),
 'battle':('モンスターバトル','MONSTER BATTLE',63,dict(team=[1,2,3],lv=[3,5,8,12],st=[1,3,5,8],ai=[1,2,3]),lambda q:f"{q['team']}体チーム Lv{q['lv']} {q['st']}連戦 相手のつよさ{q['ai']}"),
 'paint':('じんちぬり','TERRITORY PAINT',63,dict(n=[40,50,60,70],npc=[1,2,3,4],sp=[.8,1,1.3],goal=[25,40,60]),lambda q:f"{q['n']}マス 相手{q['npc']} 目標{q['goal']}% スピード{int(q['sp']*10)}"),
 'helix':('らせんおとし','HELIX DROP',63,dict(gap=[.6,.9,1.2],red=[0,1,2],lv=[20,30,50,80],rs=[.8,1,1.3],bg=['#f0e8f8','#e8f4f0']),lambda q:f"{q['lv']}だん すきま{int(q['gap']*10)} 赤{q['red']} 回転{int(q['rs']*10)}"+(' ミント' if q['bg']=='#e8f4f0' else '')),
 'dash':('ダッシュジャンプ','DASH JUMP',62,dict(sp=[.9,1,1.15,1.3],len=[80,120,180,260],dens=[.25,.35,.5],seed=[1,2,3]),lambda q:f"ステージ{q['seed']} ながさ{q['len']} 障害物{int(q['dens']*100)} スピード{int(q['sp']*100)}"),
}
H11={'typing':'ことばをローマ字で打つタイピングゲーム。','survivor':'自動でうって、まものの群れから生きのびる。','plat':'走ってジャンプしてゴールをめざす横スクロール。','sling':'ボールをとばしてターゲットをたおす。','battle':'タイプ相性で戦うターン制モンスターバトル。','paint':'線で囲んで陣地を広げる。','helix':'タワーを回してボールを下へ落とす。','dash':'自動で走る四角をジャンプさせてゴールへ。'}
for t,(nm,en,qu,space,lab) in NEO3.items():
    keys=list(space);combos=list(_it.product(*[space[k] for k in keys]));R11.shuffle(combos);n=0
    for cb in combos:
        if n>=qu: break
        q=dict(zip(keys,cb));q['t']=t
        if 'mm' in q: q['min'],q['max']=q.pop('mm')
        title=f'{nm} {lab(dict(q,mm=(q.get("min"),q.get("max"))))}'
        if title in TT: continue
        TT.add(title);n+=1
        add(f'n3_{t}_{n:02d}',title,f'{en} {n}','new',['solo'],H11[t],'neo3',q,mo=R11.choice(['stars','burst','grid','blobs','bars','rings']),pal=R11.choice(DARK+PALS),price=R11.choice([0,0,100,200,300,400,500]))

# ---- series grouping (s = series key, sn = series name) ----
FN={'kalah':'カラハ','take':'とりあいゲーム','lights':'ライトパズル','slide':'スライドパズル','sudokuf':'ナンプレ','minesf':'地雷さがし','merge':'合体パズル','numtouch':'数字タッチ','hanoi':'ハノイの塔','peg':'ペグソリテア','codebreak':'いろあて','dodge':'よけゲーム','catcher':'フルーツキャッチ','bricks':'ブロックくずし','shmup':'スターシューター','whack':'もぐらたたき','rhythm':'リズムタップ','racer':'ハイウェイ','timing':'タイミングゲーム','reflex':'目と頭のゲーム','collapse':'まとめけし','mathq':'計算ゲーム'}
JM={'run':'ジャンプラン','dbl':'2段ジャンプラン','flip':'グラビティラン','hop':'あしばジャンプ','duck':'とりよけラン'}
G3={'run':'3Dラン','drive':'3Dドライブ','tunnel':'3Dトンネル','maze':'3Dめいろ','roll':'3Dころころ','stack':'3Dタワーつみ','fly':'3Dフライト','shoot':'3Dまとあて'}
SO={'golf':'ゴルフ','tripeaks':'トライピークス','pyramid':'ピラミッド','acesup':'エースアップ'}
def ser(e):
    f=e['f'];p=e['p']
    if f=='mnk': return ('mnk_g' if p.get('grav') else 'mnk','おとしならべ' if p.get('grav') else 'ならべゲーム')
    if f=='pairs': return ('pairs_vs' if p.get('vs') else 'pairs','たいせんしんけいすいじゃく' if p.get('vs') else 'しんけいすいじゃく')
    if f=='snakes': return ('snakes_vs' if p.get('vs') else 'snakes','へびバトル' if p.get('vs') else 'へびゲーム')
    if f=='flood': return ('flood_vs' if p.get('vs') else 'flood','じんちとり' if p.get('vs') else 'いろぬり')
    if f=='jumper': return ('jumper_'+p['mode'],JM[p['mode']])
    if f=='g3d': return ('g3d_'+p['t'],G3[p['t']])
    if f=='soli': return ('soli_'+p['type'],SO[p['type']])
    if f=='neo': return ('neo_'+p['t'],NEO[p['t']][0])
    if f=='neo2': return ('neo2_'+p['t'],NEO2[p['t']][0])
    if f=='neo3': return ('neo3_'+p['t'],NEO3[p['t']][0])
    return (f,FN.get(f,f))
for e in E:
    k,nm=ser(e);e['s']=k;e['sn']=nm

N = int(sys.argv[1]) if len(sys.argv) > 1 else len(E)
out = E[:N]
js = '/* ファミリー型ゲーム（tools/gen4.py で生成） */\nTC2_ADD(' + json.dumps(out, ensure_ascii=False, separators=(',',':')).replace('},{','},\n{') + ');\n'
open('js/catalog4.js','w',encoding='utf-8').write(js)
print(len(E), 'total family entries;', N, 'written')
