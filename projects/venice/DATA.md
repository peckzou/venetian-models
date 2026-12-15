# 地图数据来源与许可

地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。衍生数据库 `lagoon.json` 按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。矢量瓦片由 [OpenFreeMap](https://openfreemap.org/) 提供，采用 [OpenMapTiles](https://openmaptiles.org/) 图层结构。图层设计与文档的授权见 [OpenMapTiles 许可说明](https://openmaptiles.org/docs/website/license/) 和 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。分发时请保留署名与相应许可。

`lagoon.json` 是生成模型所需的完整处理后地图。数组第一项为地形及桥梁等多边形，第二项为建筑高度与轮廓。第一个环是外边界，后续环代表孔洞。平面坐标以十分之一米记录，原点约为东经 12.334°、北纬 45.436°，X 向东，Z 向南。建筑高度以米记录。处理步骤包括按范围裁切、合并水面、简化多边形、删除重复轮廓、为重点模型预留位置和估算高度。

`crowd.json` 依据同一份底图计算，同样适用 ODbL 1.0。文件中每条记录依次给出 X 与 Z 坐标（米）、朝向（弧度）和比例。人物位置由固定种子的取样脚本生成。

## 可选的底图再生成

网页与模型的正常构建不需要重新下载瓦片。若要从原始数据重新生成，使用 Python 3.12 安装 `mapbox-vector-tile==2.3.0`、`shapely==2.2.0`、Pillow 及 NumPy。使用的瓦片版本为 `20261122_124456_pt`，历史地址可能随服务方更新而失效。

```bash
mkdir -p tiles
for x in 8751 8752 8753 8754; do
  for y in 5864 5865 5866; do
    curl --fail --location --compressed "https://tiles.openfreemap.org/planet/20261122_124456_pt/14/$x/$y.pbf" -o "tiles/$x-$y.pbf"
  done
done
python3 prepare.py
```

也可用环境变量 `VENEZIA_TILES` 指定只包含以上 12 个解压后瓦片的目录。`python3 materials.py` 可独立生成程序化立面贴图 `facade.jpg`。
