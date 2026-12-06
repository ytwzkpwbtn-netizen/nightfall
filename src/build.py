import base64,sys,os
SRC=os.path.dirname(os.path.abspath(__file__))
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(SRC,'..','index.html')
enc=lambda f:base64.b64encode(open(f,'rb').read()).decode()
rd=lambda f:open(os.path.join(SRC,f)).read()
t=rd('template.html')
t=t.replace('{{FONT_UI}}',enc(os.path.join(SRC,'fonts/jersey-15-latin-400-normal.woff2'))).replace('{{FONT_TITLE}}',enc(os.path.join(SRC,'fonts/new-rocker-latin-400-normal.woff2')))
t=t.replace('{{SPRITES}}',rd('sprites.js')).replace('{{GAME}}',rd('game.js'))
import re
ver=re.search(r"const VERSION='([^']+)'",rd('game.js')).group(1)
sw=os.path.join(SRC,'..','sw.js');s=open(sw).read();s=re.sub(r"const CACHE='[^']*'","const CACHE='nightfall-v"+ver+"'",s,1);open(sw,'w').write(s)
open(out,'w').write(t)
print('version',ver);print('built',os.path.abspath(out),len(t))
