# 交互式场景

[项目合集与历史工程](https://github.com/peckzou/venetian-models/releases/tag/collection-v1) · [整站离线包](https://github.com/peckzou/venetian-models/releases/download/collection-v1/venetian-models-pages.zip) · [城堡离线版](https://github.com/peckzou/venetian-models/releases/download/collection-v1/Castle.zip) · [威尼斯环境音试听](https://peckzou.github.io/venetian-models/venice/Venice-sound.mp3)

[乘贡多拉游大运河](https://peckzou.github.io/venetian-models/venice/#ride) · [下载新版水城工程与模型](https://github.com/peckzou/venetian-models/releases/tag/v1.4.0) · [早期静态模型](https://github.com/peckzou/venetian-models/releases/tag/v1.0.0)

| 项目 | 场景 |
| --- | --- |
| [秋日森林 · 微缩漫游图鉴](projects/atlas) | [在线漫游](https://peckzou.github.io/venetian-models/atlas/)，水彩秋林、蒸汽列车和镜湖水灯 |
| [风的画廊 · 梵高飞行](projects/flight) | [在线飞行](https://peckzou.github.io/venetian-models/flight/)，五个三维地景与独立飞鸟模型 |
| [威尼斯水城 · 城市生活](projects/venice) | 城市级三维场景，含 1,733 名人物、贡多拉、市集与广场 |
| [威尼斯水城 · 初版](projects/venice-first) | 水巷、拱桥与早期城市布局 |
| [奇幻童话城堡](projects/castle) | 三维城堡、剖面、拆解与烟花 |

用 Node.js 24 执行 `bash build-pages.sh --install`，再用 `python -m http.server 8000 -d _site` 查看五个网页。GitHub Pages 由 `gh-pages` 分支根目录提供。线上入口见 [交互项目主页](https://peckzou.github.io/venetian-models/)。

两版威尼斯的 Blender 和 GLB 模型可按各自项目的 README 重新导出。城市生活版的实时人物动画和水面效果可在网页中体验。
