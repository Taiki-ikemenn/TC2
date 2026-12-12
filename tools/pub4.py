# ファミリー型ゲームを10本ずつ公開する。 python3 tools/pub4.py <公開済みの件数> <ここまで公開>
import json, subprocess, sys, re
a, b = int(sys.argv[1]), int(sys.argv[2]); ST = int(sys.argv[3]) if len(sys.argv) > 3 else 10
def sh(c): r = subprocess.run(c, shell=True, capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
base = 56
for n in range(a + ST, b + 1, ST):
    sh(f'python3 tools/gen4.py {n}')
    src = open('js/catalog4.js', encoding='utf-8').read()
    items = json.loads(src[src.index('(') + 1:src.rindex(')')])
    new = items[n - ST:n]
    v = json.load(open('version.json'))['version'].split('.')
    ver = f'{v[0]}.{int(v[1]) + 1}.0'
    titles = '／'.join(x['t'] for x in new)
    code, out = sh(f'python3 tools/release.py {ver} "新しいゲーム{ST}本（合計{base + n}本）" "{titles}"')
    if code: print(out); sys.exit(1)
    sh('git add -A')
    sh(f'git commit -q -m "v{ver}: +{ST} games ({base + n} total)\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01B1yQomeTSixyC37unGE58b"')
    code, out = sh('git -c push.negotiate=true push -q origin main')
    print(ver, base + n, 'push', 'ok' if code == 0 else 'FAIL ' + out[-300:])
    if code: sys.exit(1)
