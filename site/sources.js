import {artists,credits} from './artists.js';
import {scenes} from './acts.js';
import {patterns} from './patterns.mjs';
export function catalog(container){
 const heading=name=>{
   const el=document.createElement('h3');el.textContent=name;container.append(el)
 };
 function item(title,details,url,preview){
   const block=document.createElement('div');
   const a=document.createElement('a');
   a.href=url;a.textContent=title+(url.startsWith('#')?'':' ↗');
   if(!url.startsWith('#')){a.target='_blank';a.rel='noopener noreferrer'}
   const info=document.createElement('span');info.textContent=details;
   block.append(a,info);
   if(preview){
     const go=document.createElement('a');go.className='try';go.href=preview;go.textContent='看现场 →';block.append(go)
   }
   container.append(block)
 }
 item('Auto mix · 返回自动演出','按 R 重新打开索引。点选单幕时会暂停自动换场。','#auto');
 heading('01   正在使用 · 主体');
 item('Jade Dragon Social Club · 字标','用演出字体现场绘制。自动混合默认每 20 幕出现 4 次，按 S 可调频率，停留时间跟随场景。','#club','#club');
 item('Harvey · 标志','随构建嵌入的像素，约百分之五的画面以它开场。','#logo','#logo');
 item('陈容 · 九龙图卷','1244 年，波士顿美术馆。取持珠龙局部的墨色数据，制作分区浮雕和实时动作。','https://commons.wikimedia.org/wiki/File:Chen_Rong_-_Nine_Dragons.jpg','#ink');
 item('Original goat · Baphomet V3','本项目存档原图 ritual.png · 190,000 个采样点。保留 V3 粒子程序，加入随密度流动的背景。','#goat','#goat');
 item('Chinese ram · 吉羊','本项目原创，全部由曲线生成 150,000 个粒子：盘角、金瞳、祥云、长须和火珠。不使用图片。','#ram','#ram');
 heading('02   正在使用 · 引擎与程序');
 item('Butterchurn · 2.6.7','Jordan Berg · WebGL 反馈和 MilkDrop 方程。现场版限制整体旋转。','https://github.com/jberg/butterchurn');
 item('Butterchurn Presets · 2.4.7','下列 15 幕的原始预设。中文索引里的短名供现场选场。','https://github.com/jberg/butterchurn-presets');
 item('DRIFT · kacperTheCat','音频分析和节拍时钟。项目内另写了 Drop 检测、换场和双层编排。','https://github.com/kacperTheCat/drift-visuals/tree/f3ef753777ed38e777bb1ffe03a22520b11d7bae');
 heading('03   Artist set · 点击单独播放原预设');
 artists.forEach(([name],i)=>item(String(i+1).padStart(2,'0')+'   '+name,credits(i),'#artist-'+(i+1)));
 heading('04   原创图形 · 40 幕 · 本项目着色器绘制');
 item('图形总览墙','40 幕同时播放，点任意一幕单独上台。','#patterns');
 patterns.forEach((p,i)=>item(String(i+1).padStart(2,'0')+'   '+p.name,'GLSL · '+p.modes.join(' / ')+(p.goat?' · 可衬山羊与标识':''),'#pattern-'+(i+1)));
 heading('05   Lunar set · 本项目程序绘制');
 scenes.forEach(([name],i)=>item(String(i+1).padStart(2,'0')+'   '+name,'Canvas · GLSL','#lunar-'+(i+1)));
 heading('06   水墨项目候选 · 尚未接入');
 item('Shan Shui · Lingdong Huang','在线生成可无限横向浏览的山水长卷。','https://lingdong-.github.io/shan-shui-inf/');
 item('shan-shui-inf · 源码','山峰、树木、舟船和云雾的程序绘制。','https://github.com/LingDong-/shan-shui-inf');
 item('Shanshui · Leonxlnx','十段 WebGL 2 和 Canvas 2D 水墨动画。','https://github.com/Leonxlnx/shanshui');
 heading('07   视觉参考 · 未引入网站素材');
 item('js.nation · caseif','Trap Nation 风格的开源可视化器 · LGPL-2.1。参考其做法：图标随音量缩放、多层带延迟的镜像频谱环、从中心飞向镜头的粒子、整屏抖动。本项目自行重写，未引入其代码。','https://github.com/caseif/js.nation');
 item('audioMotion-analyzer · hvianna','开源频谱分析器 · AGPL-3.0。参考其做法：LED 频谱柱、峰值保持后下落、倒影、环形频谱。未引入其代码。','https://github.com/hvianna/audioMotion-analyzer');
 item('Hydra · ojack','现场编码视频合成器。参考其做法：把上一帧推、转、滑之后叠回画面的反馈拖尾。未引入其代码。','https://github.com/hydra-synth/hydra');
 item('Wodniack','无限滚动和作品排列。','https://wodniack.dev/');
 item('MAZiN','画面转场和节奏。','https://www.m4zin.net/');
 item('JDSC Visual','DJ 演出网页的使用方式。','https://jdscvisual.netlify.app/');
 heading('08   字体与工具');
 for(const [name,url] of [['Anton','https://fonts.google.com/specimen/Anton'],['Space Grotesk','https://fonts.google.com/specimen/Space+Grotesk'],['IBM Plex Mono','https://fonts.google.com/specimen/IBM+Plex+Mono'],['QRCode','https://github.com/soldair/node-qrcode'],['esbuild','https://esbuild.github.io/'],['pngjs','https://github.com/pngjs/pngjs']])
   item(name,'字体、二维码或构建工具',url);
 heading('09   已停用 · 仅供查阅');
 item('Eastern Dragon · vinish.dev','上版绿龙 · CC BY 4.0。已从现场包移除。','https://vinish.dev/free-3d-models/dragons');
 item('Stanford Dragon','旧版扫描雕塑。已从现场包移除。','https://graphics.stanford.edu/data/3Dscanrep/');
 item('Stanford Dragon · 数据包','Hugh Kennedy · 旧版网格来源。','https://github.com/hughsk/stanford-dragon')
}
