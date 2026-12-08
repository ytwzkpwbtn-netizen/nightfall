# usage: python3 tests/balance_run.py [fresh|mid] [good|poor] [nseeds]
import subprocess,sys,json,os
from concurrent.futures import ThreadPoolExecutor
unl=sys.argv[1] if len(sys.argv)>1 else 'fresh';skill=sys.argv[2] if len(sys.argv)>2 else 'good';n=int(sys.argv[3]) if len(sys.argv)>3 else 12
here=os.path.dirname(os.path.abspath(__file__))
def run(seed):
    env=dict(os.environ,SEED=str(seed),SKILL=skill,UNL=unl)
    out=subprocess.run(['node',os.path.join(here,'balance.js')],env=env,capture_output=True,text=True,cwd=os.path.join(here,'..'))
    try:return json.loads(out.stdout.strip().splitlines()[-1])
    except Exception:return {'dead':'ERR '+out.stderr[-200:],'rows':[],'errs':1}
with ThreadPoolExecutor(6) as ex:res=list(ex.map(run,range(1,n+1)))
deaths=[r['dead'] for r in res]
for i,r in enumerate(res):print('seed',i+1,'hunts',json.dumps(r.get('hunts')),'killer',r.get('killer'))
for i,r in enumerate(res):
    if r.get('deathInfo'):print('seed',i+1,'died',r['dead'],json.dumps(r['deathInfo']))
print(unl,skill,'results:',deaths,'errs',sum(r['errs'] for r in res))
wins=sum(1 for d in deaths if d=='WIN')
print('win rate %d/%d'%(wins,n))
for m in range(1,17):
    rs=[r['rows'][m-1] for r in res if len(r['rows'])>=m]
    if not rs:continue
    k=len(rs)
    print('min %2d  alive %2d  hp %.2f  enemies %3d  lvl %4.1f  hpLost/min %4d  kills %d'%(m,k,sum(x['hp'] for x in rs)/k,sum(x['en'] for x in rs)/k,sum(x['lvl'] for x in rs)/k,sum(x['lost'] for x in rs)/k,sum(x['kills'] for x in rs)/k))
