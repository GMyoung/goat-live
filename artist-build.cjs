// Butterchurn 2.6.7 MIT, Jordan Berg. Keep its equations, generated noise and WebGL feedback.
// Removes the complete external-image subsystem, including both built-in data URIs.
const fs=require('node:fs');
const raw=fs.readFileSync(require.resolve('butterchurn'),'utf8');
const a=raw.indexOf('function ImageTextures(gl)'),b=raw.indexOf('return ImageTextures;',a);
if(a<0||b<0)throw Error('Check upstream image paths');
let engine=raw.slice(0,a)+`function ImageTextures(){}
ImageTextures.prototype.getTexture=function(){throw Error('No image samplers in this set')};
ImageTextures.prototype.loadExtraImages=function(){throw Error('External textures disabled')};
`+raw.slice(b);
// No title rasterizer, screenshot exports or global rotation. Retain local shear.
const t=engine.indexOf('function TitleText(gl)'),u=engine.indexOf('return TitleText;',t);
const v=engine.indexOf('  }, {\n    key: "toDataURL"'),w=engine.indexOf('  }], [{\n    key: "getHighestBlur"',v);
if(!(t>=0&&u>t&&v>=0&&w>v&&w<t))throw Error('Check Butterchurn renderer version');
engine=(engine.slice(0,v)+engine.slice(w,t)+'function TitleText(){} TitleText.prototype.updateGlobals=function(){};'+engine.slice(u))
 .replace(/\/\/# sourceMappingURL=.*$/,'')
 .replace('var rot = mdVSVertex.rot;', 'var rot = Math.max(-.012,Math.min(.012,mdVSVertex.rot-mdVSFrame.rot));');
if(/data:image|new Image\(|drawImage\(/.test(engine))throw Error('Unexpected image input');
const all=Object.entries(require('butterchurn-presets').getPresets());
function selected(ids){
 return ids.map(i=>{
   const [title,preset]=all[i];
   for(const sampler of (preset.warp+preset.comp).match(/sampler_\w+/g)||[]){
     if(!/^sampler_(?:[fp][cw]_)?(?:main|blur[123]|noise(?:vol)?_[lmh]q)$/.test(sampler))throw Error(title+' uses '+sampler)
   }
   if(preset.shapes.some(s=>s.baseVals.image))throw Error('Image shape');
   return {title,preset,id:i}
 })
}
module.exports={engine,selected};
