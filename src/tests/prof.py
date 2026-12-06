import os,sys,json,collections
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 400
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(800)
    pg.evaluate("""(N)=>{const n=__nf;n.newGame(false);const g=n.G;g.t=420;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.p.hp=g.p.maxHp=1e9;n.state='play';
      const ty=['bat','wolf','boar','archer','spider','druid'];g.weapons={};for(const w of ['bow','axe','wisp','firefly','spore','thorn']){g.weapons[w]={id:w,stage:0,lvl:7,t:0.1,a:0};}
      for(let i=0;i<N;i++){n.spawnEnemy(ty[i%ty.length],i/N*6.28,120+(i%9)*40,1);}for(let i=0;i<60;i++)n.update(0.016);}""",N)
    c=pg.context.new_cdp_session(pg);c.send('Profiler.enable');c.send('Profiler.start')
    pg.evaluate("""()=>{const n=__nf,ctx=document.getElementById('c').getContext('2d');for(let i=0;i<80;i++){n.update(0.016);ctx.setTransform(2,0,0,2,0,0);n.renderWorld();n.renderHUD();}}""")
    prof=c.send('Profiler.stop')['profile']
    nodes={n['id']:n for n in prof['nodes']};self_t=collections.Counter()
    dt=prof['timeDeltas'];
    par={}
    for n in prof['nodes']:
        for ch in n.get('children',[]):par[ch]=n['id']
    for sid,d in zip(prof['samples'],dt):
        nid=sid
        while nid in nodes and nodes[nid]['callFrame']['url']=='' and nid in par:nid=par[nid]
        cf=nodes[nid]['callFrame'];self_t[(cf['functionName'] or '(anon)')+':'+str(cf['lineNumber']+1)]+=d
    tot=sum(self_t.values())
    for k,v in self_t.most_common(14):print(f'{v/1000:8.1f}ms {100*v/tot:5.1f}% {k}')
    b.close()
