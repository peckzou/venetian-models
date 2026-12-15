# Venezia 威尼斯水城

用 Three.js 构建的交互城市，默认从黄昏的窄水巷开始。在底部点“威尼斯全城”查看城市（小屏先点“选择地点”），或在网页地址后加 `#city`。水巷的构图、拱桥、贡多拉、遮阳篷和暖色窗灯参考了 [Dorianxxbt 的画面](https://x.com/Dorianxxbt/status/2132052268190928994)。本项目独立建模，没有原作者的三维工程，也没有嵌入参考视频。

![水巷实机画面](preview.jpg)

## 拍照与保存

点击顶部相机或按 C，预览当前视角。点击“保存照片”下载 PNG，点右上角关闭按钮或按 Esc 回到游览。乘船时也可以拍照。照片按当前渲染分辨率导出，不包含网页按钮和标题，整个过程在本机完成。对外发布照片时，请保留文末的地图数据署名。

网页会在浏览器允许本地存储时记住上次调节的音量。每次重新打开时默认静音，点扬声器开启。

## 乘贡多拉

点击“乘贡多拉”或打开 [船上视角](https://peckzou.github.io/venetian-models/venice/#ride)，沿大运河经过里亚托桥。拖动环顾，双指捏合或滚轮变焦，点指南针重新看向船头。按 P 暂停或继续，H 隐藏或显示界面，Esc 或“下船”返回上一个地点。开启扬声器后可拖动滑块调节音量。地点菜单展开时，按 Esc 或点画面空白处即可收起。

## 城市生活

全城有 1,733 名人物，其中 1,712 人配置了动作。新增 773 条独立步行路线，路人会减速、驻足、转身，再以不同速度出发。其他人物有交谈、看风景、工作或乘船等动作。镜头附近的街区才会更新人物动画，远景不会同时绘制所有人。

三个新场景可以从地点名旁的按钮进入。

- 在“威尼斯全城”点“看送货”，查看[里亚托附近的搬运工和手推车](https://peckzou.github.io/venetian-models/venice/#delivery)。
- 在“安康圣母圣殿”点“看写生”，查看[水岸画家和画板上的钟楼](https://peckzou.github.io/venetian-models/venice/#artist)。
- 在“水城天际线”点“冰淇淋”，查看[码头摊贩和手拿甜筒的顾客](https://peckzou.github.io/venetian-models/venice/#gelato)。

点击地点名旁的“近看”，可以切换到[蔬果摊前](https://peckzou.github.io/venetian-models/venice/#fruit)、[水岸午茶](https://peckzou.github.io/venetian-models/venice/#espresso)、[广场乐手](https://peckzou.github.io/venetian-models/venice/#music)和[水巷散步](https://peckzou.github.io/venetian-models/venice/#dog)。点击“返回全景”即可回到原来的构图。

行走时按距离计算支撑脚和摆动脚的位置，再求解髋、膝和踝关节角度。市场摊主与顾客、咖啡桌边的同伴轮流打手势和点头。船桨跟随船夫躯干和握桨的双手。广场上有小孩撒面包屑、鸽子短暂振翅的循环。动作是预设编排，角色没有自主对话系统。

| 地点 | 生活场景 |
| --- | --- |
| 贡多拉水巷 | 船夫与乘客、桥上摄影和挥手的游客、岸边小狗 |
| 里约咖啡馆 | 桌边喝咖啡的客人、端托盘的服务员和吧台店员 |
| 里亚托市集 | 三座条纹遮阳棚、蔬果摊贩、挑选水果的居民和来回穿行的游客 |
| 圣马可广场 | 吉他手、琴盒、围观家庭和啄食的鸽群 |
| 里亚托桥 | 沿大运河往来的三艘贡多拉、停在石栏边的游人 |
| 安康圣母圣殿 | 沿水岸散步、在石阶上停留的行人 |

![里亚托市集](market.jpg)

![里亚托桥下的贡多拉](rialto.jpg)

![圣马可广场的街头乐手](piazza.jpg)

![咖啡馆](caffe.jpg)

## 打开与操作

直接在支持 WebGL 2 的浏览器中打开 `dist/index.html`。模型数据、代码和立面贴图都在这个文件里，无需联网获取地图。建议启用硬件加速。首次载入时需要在设备上构建网格，较旧的设备可能需要等待。若浏览器限制本地文件，可在项目目录执行 `python3 -m http.server 3000 -d dist` 后打开 <http://localhost:3000>。

- 鼠标左键拖动旋转，右键或 Shift 加拖动平移，滚轮缩放，双击向选中方向靠近。
- 触屏单指转动，双指平移或捏合缩放。
- WASD 或方向键平移，按 0 返回全城，按 H 隐藏或恢复界面。
- 点顶部暂停按钮或按 P 可暂停和恢复人物及船只动作，水波保持流动。
- 点太阳切换日间与黄昏，点罗盘朝北。底部提供八个视角，进入后仍可以自由移动。
- 地址片段依次为 `#city`、`#piazza`、`#rialto`、`#salute`、`#caffe`、`#rio`、`#panorama`、`#market`。

## 地图和建模

![全城实机画面](city.jpg)

![圣马可广场上空](panorama.jpg)

岛岸、街区、建筑轮廓、桥梁和绿地来自 OpenStreetMap 的矢量数据，来源和许可见 [DATA.md](DATA.md)。城市底图包含 7,201 个建筑轮廓和 122 个陆地多边形。这些计数对应导入的几何轮廓，同一建筑或岛屿可能被拆分或合并。未提供高度的街区采用估算值，立面、屋顶和植被按规则生成。主水巷根据参考画面重新布置，圣马可广场、里亚托桥和安康圣母圣殿等地标作了局部建模。模型不能用于测绘，街区的细节密度低于主水巷。

## 重新构建

使用 Node.js 22.12+、npm 和 Bash。执行以下命令会覆盖相应的构建产物。

```sh
npm ci
node motion.test.js
npm run build
node export.js
node glb.js
blender -b -P blender_scene.py
```

前两步生成网页。其余三步依次生成中间网格、通用 GLB 与可编辑 Blender 工程。Blender 脚本已用 4.3.2 测试。交互程序在 app.js，地图网格生成在 fabric.js，重点建筑和近景在 city.js，界面在 intro.html。人物造型、道具、路径和动作在 vita.js，关节矩阵、反射与动态绘制在 living.js。crowd.json 和 routes.json 包含外围行人位置和候选路线。重新取样可在安装 Shapely 2.2 后依次执行 `python3 pedestrians.py` 和 `python3 routes.py`。路线从地图步行区取样，留出建筑、水面、固定场景和其他路线的空隙。人物在预设路段内往返，不做实时寻路。若只修改网页交互，无需执行模型导出步骤。

- `dist/Venezia.blend` 含分区网格、打包贴图、灯具、水面材质及九台固定相机。可在大纲视图选中相机后按 Ctrl 加小键盘 0 切换，再按 F12 渲染。为便于编辑，物体按街区或地标合并。搜索 Vita 和 Passeggiata 可找到人群。
- `dist/Venezia.glb` 供其他 3D 工具导入，保留网格、顶点色和立面贴图。GLB 未包含网页里的动态水波、实时倒影、界面、相机、招牌文字和灯光。实际外观受查看器的材质和灯光设置影响。
- 两种导出格式都保留人物和船只在初始时刻的静态姿势，不含动画绑骨。网页可实时播放动作。场景中的人物、摊位和活动是艺术化安排，没有使用实地客流数据或个体轨迹。
- 网页版有独立的着色器和近水面反射，Blender 使用 Cycles 材质。不同渲染器的效果有差异。
- 源码压缩包只附带已构建的网页。两份大型模型提供单独下载，也可以用上面的命令生成。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [OpenFreeMap](https://openfreemap.org/) · [OpenMapTiles](https://openmaptiles.org/)。Three.js 的 MIT 许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。

## 环境音

点击扬声器开启或关闭声音。镜头位置、朝向、昼夜决定混音和声像，后台标签页会暂停播放。音频由程序合成，使用多层 Flite 语音模拟远处交谈。重新构建请保留仓库根目录的 audio 文件夹。
