# joins the three shots, adds the small slide text, the holds and the sound.  python box/cut.py out.mp4
import sys,os,subprocess
from PIL import Image
D='box/'; W,H=Image.open(D+'fr/x1/0000.png').size
seq=[('x1',i) for i in range(149)]+[('x1',148)]*8+[('x2',i) for i in range(128)]+[('x2',127)]*6+[('x4',i) for i in range(108)]; ov={'x1':('o-cups.png',123,130),'x2':('o-ball.png',100,107)}; ims={k:Image.open(D+v[0]).convert('RGBA').resize((W,H)) for k,v in ov.items()}
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%(W,H),'-r','24','-i','-','-i',D+'mix.wav','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-af','volume=5.5dB,alimiter=limit=0.82:attack=2:release=60:level=false','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','%.4f'%(len(seq)/24),sys.argv[1]],stdin=subprocess.PIPE)
for s,i in seq:
    im=Image.open(D+'fr/%s/%04d.png'%(s,i)).convert('RGBA')
    if s in ov and i>=ov[s][1]:
        k=min(1,(i-ov[s][1]+1)/(ov[s][2]-ov[s][1])); o=ims[s].copy(); o.putalpha(o.getchannel('A').point(lambda v:round(v*k))); im.alpha_composite(o)
    ff.stdin.write(im.convert('RGB').tobytes())
ff.stdin.close(); print('frames',len(seq),'exit',ff.wait())
