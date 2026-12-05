import os,struct
from playwright.sync_api import sync_playwright
HTML='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(HTML);pg.wait_for_timeout(500)
    names=pg.evaluate("Object.keys(__nf.SFXR)")
    r=pg.evaluate("""async (names)=>{const buf=await __nf.sfxTest(names,1.0);const a=buf.getChannelData(0);const sr=buf.sampleRate;const per=[];
      names.forEach((n,i)=>{let pk=0;for(let j=i*sr;j<(i+1)*sr&&j<a.length;j++){const v=Math.abs(a[j]);if(v>pk)pk=v;}per.push([n,pk]);});
      return {per,data:Array.from(a.filter((_,i)=>i%2===0).map(v=>Math.round(v*32767))),sr}}""",names)
    for n,pk in r['per']:print(f'{n:7s} peak {pk:.3f}')
    d=r['data'];sr=r['sr']//2;b2=bytearray()
    for s in d:b2+=struct.pack('<hh',int(s),int(s))
    open('/tmp/sfx_sampler.wav','wb').write(b'RIFF'+struct.pack('<I',36+len(b2))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,2,sr,sr*4,4,16)+b'data'+struct.pack('<I',len(b2))+bytes(b2))
    print(errs);b.close()
