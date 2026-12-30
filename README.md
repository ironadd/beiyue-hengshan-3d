# 北岳恒山与悬空寺 · 中国山岳三维志 ｜ Mount Heng, Shanxi

**[在线游览 · Live tour ↗](https://ironadd.github.io/beiyue-hengshan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/beiyue-hengshan-3d/releases/latest/download/beiyue-hengshan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从金龙峡仰望悬空寺，沿朱栏木桥穿过绝壁间的南北二楼。<br>
[Start in Jinlong Gorge](https://ironadd.github.io/beiyue-hengshan-3d/#xuankong/walk/1/0) and look up at the beams supporting the Hanging Temple. Cross the red footbridge between the two towers, then head to the stone steps of Mount Heng.

[![翠屏峰岩檐下的悬空寺，场景渲染](docs/preview.jpg)](https://ironadd.github.io/beiyue-hengshan-3d/)

[地形数据许可](public/DATA.txt)

在金龙峡仰望悬空寺。沿岩壁登上朱栏木桥，从南楼走向北楼。随后转到恒山南坡，在崇灵门内攀登一百零三级石阶，出贞元殿前庭西行，经会仙府、九天宫，抵达天峰岭。

场景由 Three.js 生成，设有 20 个机位、3 条步行路线和 21 个沿途站点。近景有悬挑木梁、铁箍支柱、层叠瓦檐、木格窗、彩枋和题石。崖顶向外探出的复杂岩层单独建模，以表现栈道上方的岩檐。切至月夜可看楼间灯火。还可切换日出、晴昼、晚霞，调节云雾与积雪。

## 游览

|线路|模型内长度|沿途站点|
|---|---:|---|
|[金龙峡至悬空寺](https://ironadd.github.io/beiyue-hengshan-3d/#xuankong/walk/1/0)|178 米|峡谷入口、壮观题石、回折石阶、寺院、南楼、长线桥、北楼|
|[果老岭至恒宗殿](https://ironadd.github.io/beiyue-hengshan-3d/#temples/walk/2/0)|341 米|果老岭、山腰石径、北岳庙前、崇灵门、一百零三级、钟鼓楼、贞元殿|
|[会仙府至天峰岭](https://ironadd.github.io/beiyue-hengshan-3d/#huixian/walk/3/0)|855 米|朝殿前庭、会仙府、松林折道、九天宫、高山草甸、顶峰石径、天峰岭|

- 鼠标或单指拖动可环顾，滚轮或双指缩放。按左右键换机位，H 收起界面。开启巡游后，拖动可接管镜头。
- 徒步时可按 W 和 S 前后移动、A 和 D 小幅横移、Shift 加速、Esc 退出。手机可用屏幕箭头和自动前行。点站名或拖动高程图可沿路线跳转。
- 徒步地址会记录路线编号和大致里程，可复制后继续。路线图在本地生成。环境音默认关闭。设备负载较高时可降低画质或关闭动态效果。

## 本地运行与导出

使用 Node.js 22、npm 和支持 WebGL 2 的浏览器。生成中文匾额需要系统安装中文字体。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/beiyue-hengshan-3d.glb
```

- `dist/` 可部署到静态站点。程序化模型和纹理在本地生成，浏览时无须下载 GLB。
- `tools/export.mjs` 将核心区域、三条步道、寺院、树林和机位写入 `exports/beiyue-hengshan-3d.glb`，使用普通索引网格和内嵌材质。为控制体积，导出保留近景林地，简化远坡。网页的动态天空、季节控制及徒步交互只在浏览器内运行。
- Blender 脚本面向 Blender 5.3，导入 GLB，补充外围山地、大气透视、光照和材质细节，打包纹理，保存可编辑的 .blend 并用 Cycles 渲染 JPG。可追加 `--samples 16 --width 1280 --preview-only` 仅渲染预览。
- `npm test` 检查高程文件、建筑与地形网格、横竖屏机位过渡、步道切线和站点。沿步道每 5 厘米检测地面和障碍物，另对中线与横移位置的膝、胸、眼进行三角面净空采样。检验包含支柱落脚处和树石根部与地表的衔接。采样检验不能覆盖所有自由观察角度。

## 地形与重建边界

以近悬空寺的 39.65970° N、113.70799° E 为局部原点。单位为米，正 X 向东、正 Z 向南、正 Y 向上，Y 为零对应海拔 1,200 米。地形来自 Copernicus DEM GLO-30，按 24 米间距重采样为 1,537 × 1,537 个点，覆盖约 36.86 公里见方。随库附带派生高程和坡面遮蔽图。需要重建时安装 Python、NumPy、Pillow 与 SciPy，按顺序运行 `python tools/terrain.py` 和 `python tools/shade.py`。前者会下载所需的公开高程瓦片。

公开地表高程难以表现狭窄峡谷、悬空檐口和陡峭台阶。近景对谷底、嵌岩平台、山门、峰顶作了局部修形。寺楼尺度、支柱位置、院落间距与游线为参照实景的艺术重建，适度放宽了步道，压缩了部分山径。路线长度是虚拟三维弧长。项目采用 AI 辅助编程与建模，仅供游览和图形学习，不作导航、测绘、边界认定或文物修缮依据。

## 参考资料

- [北岳恒山景区 · 恒山](https://www.byhs.net.cn/Product_detial/1.html)与[悬空寺](https://www.byhs.net.cn/Product_detial/3.html)用于核对主要景点和天峰岭海拔。[景区文化资料](https://www.byhs.net.cn/culture_detial/77.html)用于核对一院两楼与三教殿。
- [恒山北岳庙](https://zh.daoinfo.org/index.php?title=恆山北嶽廟&variant=zh-hans)和[游线资料](https://ty.bendibao.com/tour/2024823/75268.shtm)用于核对殿宇与登山顺序。
- 对照了 Wikimedia Commons 的[悬空寺正面](https://commons.wikimedia.org/wiki/File:Hangingtemple20190929.jpg)、[金龙峡远景](https://commons.wikimedia.org/wiki/File:Hunyuan_Xuankong_Si_2013.08.30_09-45-22.jpg)与[贞元殿](https://commons.wikimedia.org/wiki/File:Zhenyuan_Dian,_Heng_Shan,_Shanxi.jpg)。照片只用于观察构图、岩层走势和建筑配色。项目没有收录照片或将其用于贴图。

## 许可

原创代码和自制模型部分采用 [MIT](LICENSE)。Three.js 许可见 [THREE-LICENSE.txt](public/THREE-LICENSE.txt)。派生地形及包含该地形的模型另受 [Copernicus 原许可](public/DATA.txt)约束。再分发须保留以下来源与免责说明及原许可要求。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/nanyue-hengshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/nanyue-hengshan.webp" alt="南岳衡山 · Mount Heng, Hunan"><br><strong>南岳衡山</strong><br><sub>Mount Heng, Hunan</sub></a><br><a href="https://github.com/ironadd/nanyue-hengshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/wutaishan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/wutaishan.webp" alt="五台山 · Mount Wutai"><br><strong>五台山</strong><br><sub>Mount Wutai</sub></a><br><a href="https://github.com/ironadd/wutaishan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/pingyao-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/pingyao.webp" alt="平遥古城 · Ancient City of Pingyao"><br><strong>平遥古城</strong><br><sub>Ancient City of Pingyao</sub></a><br><a href="https://github.com/ironadd/pingyao-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
