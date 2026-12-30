// Local, silent, fixed timestep showcase. Only the encoder output is saved.
// Run node reel.cjs, open the printed address, then use ffmpeg to mux the IVF.
const sumi=process.argv.includes('--ink');
const dragon=process.argv.includes('--dragon');
const portrait=process.argv.includes('--portrait'),solo=process.argv.includes('--goat');
const {engine}=require('./artist-build.cjs');
const {buildSync}=require('esbuild');
const {createServer}=require('node:http');
const fs=require('node:fs');
const base=fs.readFileSync('index.html','utf8');
const library=base.slice(base.indexOf('window.GOAT_ARTISTS='),base.indexOf(';</script>',base.indexOf('window.GOAT_ARTISTS=')));
const js=buildSync({stdin:{contents:`
import {ArtistPlayer,waveform} from './site/artists.js';
import {demoMix} from './site/mix.mjs';
const cvs=document.querySelector('canvas'),status=document.querySelector('p');
const w=${portrait?720:1280},h=${portrait?1280:720},fps=24,sequence=[13,12,1,0,12,0,1,11,3],length=90,N=${sumi?384:dragon||solo?270:portrait?540:720};
const key=location.pathname;
async function produce(){
 const player=new ArtistPlayer(cvs,w,h),config={codec:'vp8',width:w,height:h,bitrate:14000000,framerate:fps};
 const header=new ArrayBuffer(32),v=new DataView(header);
 v.setUint32(0,0x444b4946);v.setUint16(6,32,true);v.setUint32(8,0x56503830);
 v.setUint16(12,w,true);v.setUint16(14,h,true);v.setUint32(16,fps,true);v.setUint32(20,1,true);v.setUint32(24,N,true);
 const parts=[header];let count=0;
 const encoder=new VideoEncoder({output(chunk){
    const buf=new Uint8Array(12+chunk.byteLength),head=new DataView(buf.buffer);
    head.setUint32(0,chunk.byteLength,true);head.setUint32(4,count++,true);
    chunk.copyTo(buf.subarray(12));parts.push(buf)
 },error(e){status.textContent=e.message}});
 encoder.configure(config);
 for(let i=-30;i<N;i++){
   const t=i/fps,b=52+t*128/60,d=demoMix(b,{}),f={kick:Math.exp(-7*(b%1))*(d.low>.04),bass:d.sub,mid:.3+.18*Math.sin(4*t),high:d.high};
   const slot=Math.max(0,Math.floor((i+45)/length)),scene=sequence[slot];
   const mode=d.low<.04?'break':'groove';
   player.draw(f,{scene,action:${dragon?"(i<75?'Fly':i<137?'Roar':i<171?'Attack':'Fly')":"'Auto'"},subject:${sumi?"(i<61?'goat':i<312?'scroll':'goat')":dragon?'"dragon"':solo?`"goat"`:`"auto"`},form:"ritual",dt:1/fps,signalMix:.92,speed:1.05,segue:.82,bpm:128,counterpoint:[0,0,0,12,0,12,0,0,1][slot],cue:{mode,hit:i===45||i===405},audioLevels:waveform(null,f,t)},w,h);
   if(i>=0){
     const frame=new VideoFrame(cvs,{timestamp:Math.round(i*1e6/fps)});
     encoder.encode(frame,{keyFrame:(i+45)%length===0});frame.close()
   }
   if(i%6===0||encoder.encodeQueueSize>5){
     status.textContent='Rendering '+i+' / '+N;
     await new Promise(resolve=>setTimeout(resolve,4));
   }
 }
 await encoder.flush();encoder.close();
 if(count!==N)throw Error('Check frame count '+count);
 const res=await fetch(key,{method:'POST',body:new Blob(parts)});
 status.textContent=await res.text()
}
produce().catch(e=>status.textContent=String(e));
`,resolveDir:process.cwd()},loader:{'.frag':'text','.vert':'text'},bundle:true,write:false}).outputFiles[0].text;
const page='<!doctype html><style>body{background:#101011;color:#eee;font:16px monospace}canvas{max-width:86vw;max-height:85vh}</style><p>Starting renderer</p><canvas></canvas><script>'+engine+'\n'+library+';</script><script>'+js+'</script>';
const port=sumi?8808:dragon?8807:solo?8806:portrait?8805:8804;
const server=createServer((req,res)=>{
 if(req.url!=='/reel'){res.writeHead(404).end();return}
 if(req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html'}).end(page);return}
 if(req.method!=='POST'||req.headers.origin!=='http://127.0.0.1:'+port||!(Number(req.headers['content-length'])<100000000)){res.writeHead(403).end();return}
 const parts=[];req.on('data',b=>parts.push(b));req.on('end',()=>{
   const buf=Buffer.concat(parts);
   if(buf.toString('ascii',0,4)!=='DKIF'){res.writeHead(400).end();return}
   fs.writeFileSync(sumi?'ink.ivf':dragon?'eastern.ivf':solo?'baphomet-v3.ivf':portrait?'scan-vertical.ivf':'scan-fusion.ivf',buf);
   res.end('Saved '+buf.length+' bytes');server.close()
 })
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/reel'));
setTimeout(()=>process.exit(),480000).unref()
