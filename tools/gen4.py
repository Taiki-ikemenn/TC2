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

N = int(sys.argv[1]) if len(sys.argv) > 1 else len(E)
out = E[:N]
js = '/* ファミリー型ゲーム（tools/gen4.py で生成） */\nTC2_ADD(' + json.dumps(out, ensure_ascii=False, separators=(',',':')).replace('},{','},\n{') + ');\n'
open('js/catalog4.js','w',encoding='utf-8').write(js)
print(len(E), 'total family entries;', N, 'written')
