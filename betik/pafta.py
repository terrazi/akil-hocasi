from PIL import Image; import glob
f=sorted(glob.glob('kaynak/art/foto/*'))[::14][:48]+[x for x in sorted(glob.glob('android/app/src/main/assets/kesif/*.webp')) if '/k_' not in x][::9][:24]
S=Image.new('RGB',(12*130,6*130),'white')
for i,p in enumerate(f):
    m=Image.open(p).convert('RGBA'); 
    if i%24==0: print(p,m.size)
    m.thumbnail((126,126)); S.paste(m,(i%12*130,i//12*130),m)
S.save('../pafta.jpg')
