import base64,glob,hashlib,os,re
d=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(d,p),encoding='utf-8').read()
g='\n'.join(rd(os.path.basename(f)) for f in sorted(glob.glob(os.path.join(d,'[0-9]*.js'))))
# all the files share one scope, so a second function with the same name would silently replace the first
fn=re.findall(r'^function (\w+)',g,re.M);two={n for n in fn if fn.count(n)>1}
if two:raise SystemExit('Two functions are called '+', '.join(sorted(two))+'. Rename one.')
t=(rd('three.min.js') if os.path.exists(os.path.join(d,'three.min.js')) else rd('../node_modules/three/build/three.min.js')).replace('</script','<\\/script')
# every picture in icons/ becomes a CSS class: icons/wood.svg -> .ic-wood
MIME={'.svg':'svg+xml','.png':'png','.webp':'webp','.jpg':'jpeg','.jpeg':'jpeg'}
css={}
for f in sorted(glob.glob(os.path.join(d,'icons','*'))):
    n,x=os.path.splitext(os.path.basename(f))
    if x.lower() not in MIME:continue
    if n in css:raise SystemExit('Two icons are called '+n+'. Keep one.')
    css[n]='.ic-%s{background-image:url(data:image/%s;base64,%s)}'%(n,MIME[x.lower()],base64.b64encode(open(f,'rb').read()).decode())
out=rd('page.html').replace('/*ICONS*/','\n'.join(css.values())).replace('/*THREE*/',t).replace('/*PEER*/',rd('peerjs.min.js').replace('</script','<\\/script')).replace('/*GAME*/',g).replace('/*ICON*/',base64.b64encode(open(os.path.join(d,'app','icon-small.png'),'rb').read()).decode())
# sounds/chop1.mp3 -> SFX['chop1']
sfx=','.join('"%s":"%s"'%(os.path.splitext(os.path.basename(f))[0],base64.b64encode(open(f,'rb').read()).decode()) for f in sorted(glob.glob(os.path.join(d,'sounds','*.mp3'))))
out=out.replace('/*SOUNDS*/',sfx)
# friends can only play together on the same build
out=out.replace('@BUILD@',hashlib.md5(out.encode()).hexdigest()[:8])
# index.html is the same game, for GitHub Pages
for f in('Holdout rough draft.html','index.html'):open(os.path.join(d,f),'w',encoding='utf-8').write(out)
print('built',len(out)//1024,'KB')
