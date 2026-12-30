const fs=require('node:fs');
const {buildSync}=require('esbuild');
const {engine,selected}=require('./artist-build.cjs');
const artists=selected([43,16,28,92,42,35,50,24,55,46,38,64,97,26,23]);
const emitter=require('./ritual-build.cjs').originalGoat();
const goat=Buffer.from(emitter.buffer,emitter.byteOffset,emitter.byteLength).toString('base64');
// The Harvey logo is embedded as premultiplied pixels, reduced to 640 rows.
// No image file or image decoder is used at show time.
function logo(){
 const {PNG}=require('pngjs'),file='site/assets/harvey-logo.png';
 if(!fs.existsSync(file))return 'null';
 const png=PNG.sync.read(fs.readFileSync(file)),h=Math.min(640,png.height),w=Math.round(png.width*h/png.height);
 const out=Buffer.alloc(w*h*4),sx=png.width/w,sy=png.height/h;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const sum=[0,0,0,0];let n=0;
   for(let v=Math.floor(y*sy);v<Math.max(Math.floor(y*sy)+1,Math.floor((y+1)*sy));v++)
    for(let u=Math.floor(x*sx);u<Math.max(Math.floor(x*sx)+1,Math.floor((x+1)*sx));u++){
     const i=(v*png.width+u)*4,a=png.data[i+3]/255;
     sum[0]+=png.data[i]*a;sum[1]+=png.data[i+1]*a;sum[2]+=png.data[i+2]*a;sum[3]+=png.data[i+3];n++
    }
   for(let k=0;k<4;k++)out[(y*w+x)*4+k]=Math.round(sum[k]/n)
 }
 return JSON.stringify({w,h,data:out.toString('base64')})
}
const src=fs.readFileSync('site/index.html','utf8');
const js=buildSync({entryPoints:['site/main.js'],platform:'browser',bundle:true,loader:{'.vert':'text','.frag':'text'},minify:true,write:false}).outputFiles[0].text;
const css=fs.readFileSync('site/style.css','utf8').replace(/url\((assets\/.+?woff2)\)/g,(_,p)=>'url(data:font/woff2;base64,'+fs.readFileSync('site/'+p).toString('base64')+')');
if(/data:image\/(?:png|jpeg|webp)|assets\/.*\.png/.test(js))throw Error('Unexpected raster asset');
const licenses=['assets/scroll-credit.txt','../node_modules/butterchurn/LICENSE','../node_modules/butterchurn-presets/LICENSE','drift/LICENSE','assets/anton-LICENSE.txt','assets/grotesk-LICENSE.txt','assets/mono-LICENSE.txt','assets/qr-LICENSE.txt'].map(n=>fs.readFileSync('site/'+n,'utf8')).join('\n');
const html=src.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('<script src="app.js"></script>',()=>'<script>'+engine+'\n;window.GOAT_ARTISTS='+JSON.stringify(artists)+';window.RITUAL_POINTS='+JSON.stringify(goat)+';window.LOGO='+logo()+';window.CHEN='+JSON.stringify(fs.readFileSync('site/assets/chen-rong.luma').toString('base64'))+';</script><script>'+js+'</script>\n<script type="text/plain" id="credits">'+licenses+'</script>');
if(/data:image|<img\b|<video\b|new Image\(|(?:drawImage|createImageBitmap|putImageData|getImageData|readPixels)\s*\(/i.test(html))throw Error('Image API in distribution');
fs.writeFileSync('index.html',html);
