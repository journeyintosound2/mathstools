import sys
from PIL import Image
out=sys.argv[1]; n=int(sys.argv[2]); w=int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]
rows=[ims[i:i+n] for i in range(0,len(ims),n)]
H=sum(max(i.height for i in r)+6 for r in rows); S=Image.new('RGB',(n*(w+6),H),'#64748b'); y=0
for r in rows:
    x=0
    for i in r: S.paste(i,(x,y)); x+=w+6
    y+=max(i.height for i in r)+6
S.save(out); print(S.size)
