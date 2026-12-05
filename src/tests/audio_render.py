# Renders music layers offline in headless Chrome and writes WAV files to /tmp (for level checks / previews)
import os,sys,struct,json,base64
from playwright.sync_api import sync_playwright
HTML='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))
def wav(ch0,ch1,sr):
    n=len(ch0);b=bytearray()
    for i in range(n):
        for s in (ch0[i],ch1[i]):
            v=max(-1,min(1,s));b+=struct.pack('<h',int(v*32767))
    return b'RIFF'+struct.pack('<I',36+len(b))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,2,sr,sr*4,4,16)+b'data'+struct.pack('<I',len(b))+bytes(b)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(HTML);pg.wait_for_timeout(500)
    for lvl in (0,1,3):
        r=pg.evaluate("""async (l)=>{const buf=await __nf.audioTest(24,l);const a=buf.getChannelData(0);let pk=0,sum=0;for(let i=0;i<a.length;i++){const v=Math.abs(a[i]);if(v>pk)pk=v;sum+=a[i]*a[i];}
          const out=[];const b=buf.getChannelData(1);for(let i=0;i<a.length;i+=2){out.push(a[i],b[i]);}
          return {pk,rms:Math.sqrt(sum/a.length),sr:buf.sampleRate,data:Array.from(a.filter((_,i)=>i%2===0).map(v=>Math.round(v*32767)))};}""",lvl)
        print('int',lvl,'peak',round(r['pk'],3),'rms',round(r['rms'],3))
        d=r['data'];sr=r['sr']//2
        open(f'/tmp/music_{lvl}.wav','wb').write(wav([x/32767 for x in d],[x/32767 for x in d],sr))
    print(errs);b.close()
