"""Render the original stage shaders at fixed musical intervals, without audio."""
import sys,json,subprocess as sp,pathlib
sys.path.insert(0,'.renderenv')
import moderngl as gl
from math import sin,cos,exp,pi
root=pathlib.Path(__file__).parent
def shader(ext):
    return (root/'site'/('signal.'+ext)).read_text().replace('#version 300 es','#version 330').replace('precision highp float;','').replace('precision highp int;','')
ctx=gl.create_standalone_context()
prog=ctx.program(vertex_shader=shader('vert'),fragment_shader=shader('frag'))
vao=ctx.vertex_array(prog,[])
print(ctx.info['GL_RENDERER'],flush=True)
ctx.enable(gl.BLEND)
ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA
def movie(name,route,per,style=1.,fps=30,w=1920,h=1080):
    if len(sys.argv)>1 and name not in sys.argv[1:]:return
    frames=round(len(route)*per*60/128*fps)
    fbo=ctx.simple_framebuffer((w,h),components=3)
    fbo.use()
    actor=sp.Popen(['node','frames.mjs',str(w),str(h)],stdout=sp.PIPE,stdin=sp.PIPE)
    layer=ctx.texture((w,h),4)
    layer.repeat_x=layer.repeat_y=False
    layer.use(0)
    pipe=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(fps),'-i','pipe:0','-an','-vf','vflip,scale=out_color_matrix=bt709','-pix_fmt','yuv420p','-c:v','libx264','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-preset','veryfast','-crf','19','-maxrate','32M','-bufsize','54M','-movflags','+faststart',name+'.mp4'],stdin=sp.PIPE)
    try:
        for frame in range(frames):
            b=frame*per*len(route)/frames
            step=int(b/per)
            frac=b%per
            # Repeat the same lead-in from the tail at both ends for a seamless junction.
            if len(route)>1:
                f=min(1.,max(0.,(frac-per+1.65)/1.65))
                t=frac*.78
                a=route[step];dest=route[(step+1)%len(route)]
            else:
                f=min(1.,max(0.,(frac-per+1.6)/1.6));f=f*f*(3.-2.*f);t=frac*.78
                a=dest=route[0]
            k=exp(-(b%1)*7.4)
            lo=.23+.54*k+.15*sin(b*pi*.5)
            hi=.22+.63*exp(-((b*4)%1)*4.)
            amount=sin(pi*f)**2 if len(route)>1 else 0.
            ctx.clear()
            for j,id in enumerate([a,dest] if f else [a]):

                clock=t if not j else (frac-per)*.78
                clock+=id*1.93
                actor.stdin.write((json.dumps([id,clock,b,k,lo,hi,.48*amount])+'\n').encode())
                actor.stdin.flush()
                layer.write(actor.stdout.read(4*w*h))
                params=dict(scene=id,ink=0,res=(float(w),float(h)),zoom=1.+.025*sin(clock)+.07*amount,
                    time=clock,beat=b,atmosphere=1.,kick=k,bass=lo,air=hi,pop=.48*amount,amount=amount,
                    blend=f if j else 1.,cut=step%3 if len(route)>1 else 3,signalMix=style)
                for key,v in params.items():
                    if key in prog:prog[key].value=v
                vao.render(mode=gl.TRIANGLES,vertices=3)
            pipe.stdin.write(fbo.read(components=3,alignment=1))
            if frame%120==0:print(name,frame,'/',frames,flush=True)
    finally:
        actor.stdin.close();actor.wait();layer.release()
        pipe.stdin.close();assert pipe.wait()==0;fbo.release()
    print('Rendered',name,flush=True)
if 'proof' in sys.argv:
    movie('proof',list(range(15))+[0],4,fps=4,w=640,h=360)
else:
    movie('RITUAL-CODE',[0,1,7,2,4,10,9,11,5,12,6,8,14,3,13,1],4)
    movie('GOLD-FLOW',[3],16,.48)
    movie('DRAGON-BREATH',[1],16)
    movie('ECLIPSE',[9],16)
