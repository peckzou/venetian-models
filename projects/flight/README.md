# 风的画廊 · Flight in Oils

[在线飞行](https://peckzou.github.io/venetian-models/flight/) · [模型与工程下载](https://github.com/peckzou/venetian-models/releases/tag/flight-v1.0.0)

独立制作的 Three.js 飞行体验。灵感来自[这段飞行演示](https://x.com/simonxxoo/status/2131821471932751977)和梵高的绘画。场景布局、网格、角色、控制程序和合成声音均为本项目制作。没有使用演示视频中的画面或原游戏资源。

## 游览

打开下载包根目录的 index.html，或访问上方链接。推荐使用支持 WebGL 2 并启用硬件加速的浏览器。如果设备限制打开本地文件，可运行 `python -m http.server 8000`，再访问 http://localhost:8000 。

飞鸟沿循环航线自动前进。横向拖动控制左右偏移，纵向拖动升降，也可用方向键或 WASD。轻点画面振翅，滚轮或双指控制视距。没有计分或碰撞惩罚，持续往前会回到相同的风景。

按 P 暂停后拖动，可绕飞鸟观察。再次按 P 继续。按 R 重置视距和操控偏移，H 隐藏界面。点扬声器打开环境声。用数字键 1 至 5 或底部缩略图进入不同风景。

| 场景 | 链接 | 地景模型 |
| --- | --- | --- |
| 星月之境 | [夜间村庄](https://peckzou.github.io/venetian-models/flight/#night) | Night.glb |
| 麦浪与鸦 | [金色田野](https://peckzou.github.io/venetian-models/flight/#wheat) | Wheat.glb |
| 向阳花径 | [向日葵](https://peckzou.github.io/venetian-models/flight/#sun) | Sunflowers.glb |
| 海风白帆 | [海岸](https://peckzou.github.io/venetian-models/flight/#coast) | Sea.glb |
| 暮色钟声 | [暮色村庄](https://peckzou.github.io/venetian-models/flight/#dusk) | Vespers.glb |

## 模型

Flight.blend 包含六个集合、飞行轨迹、跟随相机和循环振翅动画。在 Blender 4.3 中打开后按空格播放，默认显示 Night。在大纲中关掉 Night 后再开启另一个地景集合，同时切换视图和渲染可见性。Indigo.glb 是单独的飞鸟，含四个翼关节的 Wingbeat 动画。五个地景 GLB 使用静态网格与顶点颜色。网页专用的绘画天空、笔触着色器、海浪和音频不随模型导出。

## 构建

在源码目录使用 Node.js 24，执行 `npm ci` 和 `npm run build`。输出 dist/index.html 已内嵌所需素材。依次运行 `node export.js` 和 `blender -b -P blender.py` 重新生成 models 目录中的 GLB 和 Blender 工程。

## 绘画出处

art 目录为文森特·梵高公版画作的局部或缩略图，来自 Wikimedia Commons。网页以画作局部作为天空背景、笔触纹理和选景图，近处飞鸟、地形、植被、房屋、船帆由网格构成。

- [The Starry Night](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg) · night、stroke
- [Wheatfield with Crows](https://commons.wikimedia.org/wiki/File:Korenveld_met_kraaien_-_s0149V1962_-_Van_Gogh_Museum.jpg) · gold
- [Wheat Field with Cypresses](https://commons.wikimedia.org/wiki/File:Wheat-Field-with-Cypresses-%281889%29-Vincent-van-Gogh-Met.jpg) · day、wheat
- [Seascape near Les Saintes-Maries-de-la-Mer](https://commons.wikimedia.org/wiki/File:Zeegezicht_bij_Les_Saintes-Maries-de-la-Mer_-_s0117V1962_-_Van_Gogh_Museum.jpg) · ocean、surf
- [The Church at Auvers](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_The_Church_in_Auvers-sur-Oise%2C_View_from_the_Chevet_-_Google_Art_Project.jpg) · tower

Three.js 使用 MIT 许可，详见 THREE-LICENSE.txt。
