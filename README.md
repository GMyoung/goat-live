# G.O.A.T. · 2027

**在线演出：<https://gmyoung.github.io/goat-live/>**　[自动演出](https://gmyoung.github.io/goat-live/#auto) · [无控件演出画面](https://gmyoung.github.io/goat-live/#show) · [40 幕总览墙](https://gmyoung.github.io/goat-live/#patterns)

用 Chrome 或 Edge 打开。默认是静音的演示节拍，点顶部 Demo beat 可换成音频文件、麦克风或 System audio。

首次接手请从 [交接导览](./START-HERE.html) 或 [项目交接文档](./HANDOFF.md) 开始。当前展示片是 [INK-GOAT.mp4](./INK-GOAT.mp4)，本文保留的历史文件名仅供回溯。

双击根目录的 index.html 即可离线播放。当前预览地址为 http://127.0.0.1:8785/ 。浏览器建议使用开启硬件加速的 Chrome 或 Edge。默认打开 Artist set。左上角可改为 Lunar set。每套 15 幕，预设、着色器、代码和字体都内置在 HTML 中。

## 当前版本

按 R 打开[完整来源索引](http://127.0.0.1:8785/#sources)。单独查看[持珠龙](http://127.0.0.1:8785/#ink)、[第三版山羊](http://127.0.0.1:8785/#goat) 或[恢复自动演出](http://127.0.0.1:8785/#auto)。用 #artist-1 至 #artist-15 对照 15 个单层预设，用 #lunar-1 至 #lunar-15 查看自绘场景。

- 水墨龙取自陈容 1244 年[《九龙图》](https://commons.wikimedia.org/wiki/File:Chen_Rong_-_Nine_Dragons.jpg)，波士顿美术馆藏，公有领域。原卷 site/assets/nine-dragons.jpg 从 (20900,66) 取 1510 × 960 的灰度数据作为墨色纹理。site/scroll.mjs 建立 22 个控制区的浮雕网格。头颈、下颌、火珠、爪和尾巴分别运动，site/gold.frag 生成纸纹、山、雾、红日和金色反光。
- [Ink-Dragon.blend](./Ink-Dragon.blend) 是适合正面拍摄的 2.5D 浮雕。Blender 4.5 打开后按空格预览 8 秒循环，用姿态模式编辑 22 个控制骨骼。实时山雾和音乐联动在网页里运行。可通过安装 bpy 4.5、NumPy 及 Node 后运行 python scroll-blender.py 重建。
- [INK-GOAT.mp4](./INK-GOAT.mp4) 由 node reel.cjs --ink 渲染，16 秒、720p、24 fps、无声，按指定时间切换两种主体。现场自动模式每 32 拍前 8 拍安排山羊，Drop 优先，交替给水墨龙和山羊约 7 拍。其他时间由场景决定。主体更换时先淡出约 0.48 拍，至少 0.35 拍只留流体，再用 0.76 拍引入新主体。


- 顶栏 Auto mix 自动编排主体，开场是羊头。Original goat 固定羊头，Ink dragon 固定持珠龙，Fluids only 保留双层流体。底部 Auto VJ 单独负责背景换场。按 S 关闭 Gold fusion 就能看单个艺术家预设。全部 15 幕均参与自动编排。
- 默认羊头为第三版 Baphomet。site/assets/ritual.png 与 archive-first-version/ritual.png 完全一致。ritual-build.cjs 用初版采样公式和固定随机种子离线生成 190,000 颗粒子的坐标、深度、切线、相位和亮度。现场通过 site/original.vert 和 site/original.frag 实时渲染，沿表面流动的时钟由低频、高频和底鼓连续控制。可在顶栏选 Original goat 固定观看，在设置中切到 Feral 或 Classic。
- [BAPHOMET-V3.mp4](./BAPHOMET-V3.mp4) 是本次恢复后的羊头单幕预览。运行 node reel.cjs --goat 可重新导出 baphomet-v3.ivf。下方两段旧的 GOAT 视频展示此前版本的组合编排。
- 旧版绿龙、扫描龙、Dragonfire 和 Golden Spine 仅留在项目历史文件中。现场版不再加载它们。
- 在 Artist set 里拖入本地静态 Wavefront OBJ，或按 S 选 Load .obj。加载后自动预览 My model，切回 Auto mix 后将由你的模型接替水墨龙。只读几何，不载入贴图和外链。再次打开页面要重新选文件。Clear OBJ 可还原。文件小于等于 64 MB，三角面和顶点各不超过 100 万。建议使用 Y 轴向上的模型。
- 两个背景层各有独立的 WebGL 反馈。高频偏向 Paint Spill，低频偏向 Liquid Fire，过门偏向 Quicksilver。频段稳定 4 拍且配对达到 32 拍时可换搭档，主幕切换和 Drop 可以提前换。Extreme Heat 与 Quicksilver 同场，用局部裂口限制其亮度。演出时可通过 Gold fusion 开关切换合成或单层模式。
- [GOAT-REEL.mp4](./GOAT-REEL.mp4) 为 720 × 1280 竖屏，22.5 秒。[GOAT-STAGE.mp4](./GOAT-STAGE.mp4) 为 1280 × 720 横屏，30 秒。均以 128 BPM 静音测试信号渲染，24 fps，第一处 Drop 在 1.875 秒。两版均有独立编排和取景。为避免舞台干扰，视频不包含操控栏和署名，使用时请附上本页资产来源。

## Artist set

以 [Butterchurn 2.6.7](https://github.com/jberg/butterchurn) 实时运行 [Butterchurn Presets 2.4.7](https://github.com/jberg/butterchurn-presets) 的 15 个作品。需要 WebGL 2。G 打开作品库，悬停可看原名，S 在设置顶部显示当前作品名和作者。控台的彩色曲线是按参数绘制的识别标记。手动选场后按 A 关闭自动切换，即可停留在该作品。

- 01 Quicksilver 由 Flexi、martin、geiss 创作。02 Liquid Fire 来自 Cope。03 Jelly Parade 来自 Flexi、stahlregen。04 Magellan 来自 TonyMilkdrop 和 Flexi。05 Witchery 来自 Flexi、fishbrain、Geiss、Martin。
- 06 Sky Study 来自 Flexi。07 Thumbdrum 来自 Geiss、Flexi、Stahlregen。08 Mindblob 来自 Flexi、fishbrain。09 Diamond Cut 来自 martin、Flexi。10 Cauldron 来自 Geiss。
- 11 Acid Etching 来自 Flexi。12 Extreme Heat 来自 martin。13 Paint Spill 来自 Zylot。14 Astral 来自 Flexi、Martin。15 Piercing 来自 Flexi、amandio c。
- 左右声道波形驱动原作的音频方程。site/flow.mjs 在 42 × 26 个网格单元上计算阻尼波。低频冲击改变局部压力，高频沿移动的曲线激发细波，低中频推动整体流动。每幕有不同的波源、宽高比和速度。Flow depth 可单独降为 0 来关闭新增的网格位移。过渡期间两个作品先混合网格，再一起受持续的波场影响。Gold fusion 中 Drop 的主层过渡约 0.62 秒，单层约 0.18 秒，乐句边界的普通换场约 4 拍，抽空段内约 8 拍。
- 构建时剔除了引擎内置贴图、外部图像入口、文字贴图和截图读回，取消了网格的全局旋转量。水墨纹理由构建步骤直接嵌入。浏览器禁止加载图片，二维码逐格绘制，已取消图片 Logo 上传。第三版羊头在构建时读取原图生成粒子数据。演出时不加载图片。
- 原 ARTIST-SET.mp4 是此前版本的单层预览。重做新版预览前运行 node build.cjs，然后用 node reel.cjs 或 node reel.cjs --portrait 启动本地导出，打开打印的本机地址等待 Saved。生成 scan-fusion.ivf 或 scan-vertical.ivf。使用 ffmpeg -i scan-fusion.ivf -an -pix_fmt yuv420p -movflags +faststart -c:v libx264 -crf 16 -preset veryfast output.mp4 转为 MP4，竖屏时将输入改成 scan-vertical.ivf。

## 演出

- 打开后默认是静音的 128 BPM 演示。Demo beat 菜单可选择麦克风或声卡输入，也可直接拖入本地音乐。文件会循环播放。使用文件作安静测试时，先取消 Play file through speakers。
- 要让画面跟着电脑正在播放的声音走，选 System audio。浏览器会弹出共享对话框，选“整个屏幕”并打开“同时分享系统音频”。页面只保留声音用于本机分析，画面轨道立即丢弃，不录制也不回放。浏览器的“正在共享”提示条可以点隐藏，点停止共享会回到演示节拍。该功能需要 Windows 上的 Chrome 或 Edge。
- 现场建议将调音台的录音输出连接至 USB 音频接口，选择 Microphone / Line in 并批准浏览器提示。再次打开菜单可选择设备和调整增益。输入信号仅在本机分析，不会回放到扬声器。
- 按 F 全屏，H 隐藏控制，S 打开设置。投影端可直接打开 index.html#show，进入不带任何控件的演出画面。此时鼠标移动不会唤出控件，提示条也不显示，按 Esc 或 H 回到主控，按 F 或双击进入全屏。Stage window 打开独立输出页，可拖到投影屏并双击全屏。主页面须保持打开。
- 按 G 或底部四格图标打开 15 幕总览。按 1 到 9 选前九幕，0 选第 10 幕，Shift 加 1 到 5 选第 11 到 15 幕。方向键前后切换，A 锁定或自动切换场景。空格暂停，可在设置中添加二维码。Lunar set 还支持动态镜头、三种羊头、修改艺名和用 M 触发文字彩蛋。
- 美术方向默认 Locked。画面库是 3 种流体加 40 个原创图形，全部走红、黑、金、墨白一张色板，43 个画面轮完才重复。主体的轮换见下面“每 20 个画面为一轮”一条。水墨龙只落在流体上，两只羊优先配中心留空的图形，龙、羊和标识共用一个位置，不会同屏。设置里的 Art direction 选 Open 可回到 15 幕流体、原始配色和旧的主体规则。Lunar set 在菜单里标为 archive，保留可选，但不属于锁定世界。关闭 Gold fusion 的单层预设不经过色板，仍是原作配色。
- 鼓点同步：底鼓、军鼓或拍手、高频镲片直接从波形里抓瞬态，同一帧内响应，不靠 BPM 推算。底鼓把整幅画面和山羊推向观众，军鼓让细条横向错位，镲片加细闪，40 个图形都读这三路信号。BPM 时钟只用来数乐句和排换场。检测在 site/hits.mjs，用 2.7 毫秒的能量块比较三个频段，对持续的超低频长音不误触发。
- 画面厚度：每个图形在底图之上再叠五层以上：雾、双层尘粒、光束、底鼓冲击环、军鼓爆散、技术标线、数据条、印章等 22 种图层按场景各自搭配，其中至少一层读实时频谱或波形（五层带延迟的频谱环线、带峰值保持和倒影的 LED 频谱柱、示波线），并带一条把上一帧推、转、滑之后叠回来的残影拖尾。做法参考开源项目 js.nation、audioMotion-analyzer 和 Hydra，代码为本项目自行编写。标识出现时坐在随底鼓胀缩的黑色圆盘里，外圈是实时频谱冠。底鼓让整屏放大约 6.5% 并抖动，设置里的 Impact 调整这股力度。
- 构图与四周：焦点不再固定在正中：每两小节图形在居中、偏左、偏右、左右对称双焦点和对角之间切换，山羊和标识在锁定模式下也轮流站左、中、右，有主体时图形一定让到旁边。四周另有一圈独立元素：四角的频谱扇、两侧向内生长的频谱条、一对响应军鼓的卫星、顶部和底部的波形线、沿边框跑的光点，每个图形各取其中几种。鼓点检测的门槛调低，底鼓让整屏放大约 8.5% 并抖动，军鼓也会带动抖动，Impact 默认 125%。
- 换场方式：全部踩拍。律动和低频段每小节换一个画面，高频段每两拍，抽空段每两小节。Drop 之后的四小节每拍换一次，然后回到每小节。切点踩在拍线前后四分之一拍内的真实底鼓上，没有底鼓时晚四分之一拍切。转场有 11 种：四向擦除、百叶、冲镜放大、圆形开光、横条撕裂、斜向擦除、方块散切、对开门、整屏推走、明暗侵蚀、竖条坠落，另有纯硬切穿插。旧画面定格后离场，新画面已在下面运行。普通转场半拍，Drop 中 0.3 拍，Drop 第一拍永远是纯硬切。
- 转场有 12 种，旧画面不再整块滑走，而是被处理掉：过曝闪入、冲镜拉丝、故障错位、纵向拖尾、从暗部烧穿、甩镜、碎片旋转、斜向撕开、失锁滚动、墨迹渗入、冲击波、竖条抛出，另有纯硬切。旧画面带色散。Drop 第一拍是纯硬切，之后每拍只用最快的几种。切换那一帧主体直接换掉，不再淡出淡入。 所有图形画面带三层光晕、横向光条和边缘色散。
- 40 个原创图形写在 site/patterns.mjs，每个都只用共享色板并响应底鼓。打开 index.html#patterns 看总览墙，点任意一幕单独上台，或用 #pattern-1 到 #pattern-40 直达。#club 和 #logo 单独看 Jade Dragon Social Club 字标和 Harvey 标志。标志原图在 site/assets/harvey-logo.png，换图后重新构建即可。
- 在 Artist set 按 S 打开 Show settings，拖动 Jade Dragon frequency。默认 20%（每 20 幕出现 4 次），每格 5%，0% 关闭自动出现，40% 恢复原频率。设置保存在当前浏览器，从下次切场生效。若显示 Switch to Auto mix，点击即可启用 Locked、Gold fusion 和自动混合。频率按场景数计算，单次时长跟随场景。手动指定 #club 不受影响。
- 默认每 20 幕中，Jade Dragon 字标出现 4 次，Harvey 标志出现 1 次（0.8 秒后退场），西式山羊、中式吉羊和水墨龙各 3 次，另有 6 幕纯画面。中式吉羊是盘角羊头，由曲线生成 15 万个粒子：带横纹的卷角、杏仁形金瞳、祥云卷纹、长须和额上的火珠，朱红配金，没有五芒星，单独查看用 #ram。
- 能量阶梯控制明暗，0 为全黑，1 为全开。律动约 0.8，低频段 0.9，Drop 为 1。低频缺失超过约 1.5 拍开始收暗，约一小节内只剩暗底上的一条金线。输入全静音时立即全黑，静音超过 3 拍后回到 0.3 的待机亮度。抽空段每四小节的最后一拍黑场，回归的底鼓把画面瞬间打满。连续 16 小节以上没有低频会被当成独立段落，亮度逐步恢复。设置里的 Dynamics 调整幅度，0% 等于旧版的恒定亮度，Phrase blackout 可单独关闭按格黑场。演示节拍在回归前加入了一拍静音来展示这段语法。
- Beat threshold 是相对近期归一化能量的阈值，默认 52%。底鼓触发太频繁时提高它，低音漏拍时降低它。至少 4 拍低频缺失后有足够强的低频回归才触发 Drop，之后冷却 16 拍。全静音超过 3 拍进入待机。间歇性底鼓或非常规拍号可能误判。
- 画面包含快速推拉和变景。在设置中关闭动态镜头或减小运动量，关闭 Auto VJ 可固定主题。无 WebGL 2 时自动转为 Lunar set 的简化 Canvas 版本，动态金属、火焰和部分转场需要 WebGL 2。演出前在目标设备上检查输入、帧率、双屏和整场稳定性。

## Lunar set 逐幕编排

15 幕的主绘制函数都在 site/acts.js 注册。每帧重新计算几何、运动和光照。字墙中的卡片同样由当前代码绘制，缩略图只在控制台显示。演出页和视频导出均不读取旧版图像。

| 幕 | 组件 | 运动 | 源文件 |
|---|---|---|---|
| 01 Fire Goat | 羊角、眉、眼、鼻、颌、须 | 粒子沿每条曲线前进，低频牵引角尖和胡须 | mask.js |
| 02 Fire Rain | 火雨 | 高频带动飞溅 | acts.js 与 signal.frag |
| 03 Red Gates | 门框、横梁、踏步 | 距离投影和消失点共同决定穿行轨迹 | sky.js |
| 04 Liquid Gold | 液面、反射、金滴 | 波面斜率改变反光位置，金滴沿抛物线飞出 | acts.js 与 signal.frag |
| 05 Spider Lily | 花瓣、脉络、花丝 | 低频推开花瓣，高频拉长花丝 | organic.js |
| 06 Porcelain Sea | 三层浪脊、浪花、红日 | 波峰分层涌动，水沫从浪尖喷出 | organic.js |
| 07 Lantern Sky | 灯骨、光晕、流苏 | 不同速度升空，流苏独立摆动 | sky.js |
| 08 Viper | 鳞片、虹膜、瞳孔 | 低频扩瞳，按节拍眨眼 | organic.js |
| 09 Sun Temple | 山峦、塔、日晕 | 远近山脊视差，高频控制光线 | sky.js |
| 10 Blood Moon | 月食、鸦群、芦苇 | 月影扫过，飞鸟扑翼，芦苇起伏 | sky.js |
| 11 Thunder Rift | 云、闪电、雨 | 半拍更新分叉，鼓点改变放电亮度 | sky.js |
| 12 Silk Current | 金丝涌动 | 波浪随低频起伏 | acts.js |
| 13 Abyss | 水母伞体、触须 | 节律收缩，波沿触须传导 | organic.js |
| 14 G.O.A.T. FM | 字列、滚动卡片 | 行间反向移动，按拍更换卡片 | letters.js |
| 15 Rune Gate | 字形路径、细粒子 | 依次写入、成形、解散 | letters.js |

Signal glitch 控制信号撕裂、黑白网点和熔金灼烧，调到 0 为普通混合。Particle size 控制山羊和符文粒径。手动选择后 Auto VJ 仍会继续编排，按 A 可锁定。节拍判断采用近期的音量和能量，不同场地可能需要校准。

## Lunar set 视频

旧版 RITUAL-CODE.mp4 是 30 秒、16 小节的展示，包含 15 幕，赤龙出现两次。GOLD-FLOW.mp4、DRAGON-BREATH.mp4、ECLIPSE.mp4 各 7.5 秒，4 小节。均为固定 128 BPM、1080p、30 fps、无声 H.264。实时演出使用网页。请留意闪电、快速换场和亮度变化。

## 开发

安装 Node.js 依赖后运行 npm ci、npm run build、npm test。npm start 在本机启动预览。signal-check.wav 是无音乐的合成频段测试信号。Lunar set 视频需要 Python、moderngl、OpenGL 3.3 和 FFmpeg。在此目录运行 python render.py，或以不带扩展名的视频名指定单个输出。frames.mjs 在内存中逐帧绘制各组件，render.py 与网页共用 site/signal.vert 和 site/signal.frag。

音频分析与节拍时钟基于 [DRIFT](https://github.com/kacperTheCat/drift-visuals) 的 MIT 代码，来源为 f3ef753777ed38e777bb1ffe03a22520b11d7bae。字墙和转场分别参考 [Wodniack](https://wodniack.dev/#work) 与 [MAZiN](https://www.m4zin.net/portfolio) 的视觉风格。第三方许可证保留在构建文件内。旧版资料单独存放在 archive-first-version 中，构建和渲染均不依赖该目录。
