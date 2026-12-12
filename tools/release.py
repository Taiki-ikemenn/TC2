#!/usr/bin/env python3
"""Bump TC2 version everywhere and prepend an update-log entry.
usage: python3 tools/release.py 1.2.0 "item one" "item two" ..."""
import sys,re,json,datetime,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ver=sys.argv[1];items=sys.argv[2:]
today=(datetime.datetime.utcnow()+datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
p=os.path.join(root,'js/core.js');s=open(p,encoding='utf-8').read()
s=re.sub(r"ver:'[0-9.]+'",f"ver:'{ver}'",s,count=1);open(p,'w',encoding='utf-8').write(s)
p=os.path.join(root,'index.html');s=open(p,encoding='utf-8').read()
s=re.sub(r'\?v=[0-9.]+',f'?v={ver}',s);open(p,'w',encoding='utf-8').write(s)
p=os.path.join(root,'version.json')
try:d=json.load(open(p,encoding='utf-8'))
except Exception:d={'log':[]}
d['log']=[e for e in d.get('log',[]) if e.get('v')!=ver]
d['log'].insert(0,{'v':ver,'date':today,'items':items})
d['version']=ver;d['date']=today
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('released',ver)
