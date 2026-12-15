# 秋日森林 · 微缩漫游图鉴

[枫桥站](https://peckzou.github.io/venetian-models/atlas/) · [镜湖夜景](https://peckzou.github.io/venetian-models/atlas/#night) · [自动漫游](https://peckzou.github.io/venetian-models/atlas/#tour) · [纸页版](https://peckzou.github.io/venetian-models/atlas/?paper=1)

沿溪拖动画面或滚动鼠标，在叠瀑、枫桥站和镜湖之间移动。点铃、火车和水面试试，再打开手记查看收集到的印章。点「寄一叶秋色」跟随纸船，在沿途带上铃铛和小旗，最后放灯。暂停时也可以逐站完成旅程。

横屏增加满幅取景和浮动按钮，竖屏沿用纸页布局。按 F 隐藏或显示横屏界面，M 切换声音，N 切换昼夜，R 切换雨景，T 切换移轴，H 打开手记。自动漫游在镜湖入夜，回程恢复日光。

## 离线使用

解压发行包后用现代浏览器打开 index.html。studio.html 是[移轴取景台](https://peckzou.github.io/venetian-models/atlas/studio.html)，可导出 PNG。plotter.html 是[路径标定工具](https://peckzou.github.io/venetian-models/atlas/plotter.html)，预载铁路和场景标记，可编辑并导出 JSON。编辑结果不会自动改写主画卷。

在项目目录或发行包 source 目录运行 `node build.mjs`，在 dist 中生成三个独立 HTML。无需安装额外依赖。assets/rail.json 是预置标定导出样本。

## 来源与许可

根据 [演示](https://x.com/dextune/status/2132687090034811178) 和 RongleCat 的 [Miniature Atlas 秋林示例与工具](https://github.com/RongleCat/miniature-atlas/tree/bfcaa0200cf0b4b8d19d225af7192258ca164909/assets) 改编。保留原作的水彩底图、剪纸动画和声音。原作者注明底图使用 Google Flow 制作。画面通过分层动画和移轴景深呈现 2.5D 微缩效果，视角沿画卷移动，不支持 360° 环绕。

Copyright (c) 2026 RongleCat · [MIT License](LICENSE)
