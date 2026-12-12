# scallion7 的个人主页

[访问主页](https://scallion7.github.io/)

首页展示个人介绍，支持中英文切换。顶部导航连接[个人项目](https://scallion7.github.io/projects/)、[个人随笔](https://scallion7.github.io/notes/)和[友情链接](https://scallion7.github.io/links/)。网站通过 GitHub Pages 从 `main` 分支根目录发布。

全站默认跟随系统的明暗模式。右上角可切换主题，首页右下角可暂停光影。浏览器会记住这两项选择和首页语言。系统启用“减少动态效果”后，页面会停用动画。禁用 JavaScript 时，首页同时显示两段介绍。

## 修改内容

| 内容 | 文件 |
| --- | --- |
| 首页介绍与封面 | [index.html](index.html) |
| 首页布局与动画 | [home.css](home.css) |
| 明暗模式、首页语言与光影交互 | [site.js](site.js) |
| 项目列表与详情 | [projects/index.html](projects/index.html) 和 [projects](projects/) 下各项目目录中的 `index.html` |
| 个人随笔 | [notes/index.html](notes/index.html) |
| 友链名录 | [links/index.html](links/index.html) |
| 全站样式 | [styles.css](styles.css) |

可在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1` 预览。提交到 `main` 后，GitHub Pages 会重新发布。

首页的反光轮廓按封面原图的 1448 × 1086 坐标绘制。更换封面构图时，需要同步调整 `index.html` 中的 `.reflections` 路径。光影周期由 `home.css` 中的 `--cycle` 控制。

## 素材

项目界面截图分别来自 [AfterSales Agent](https://github.com/scallion7/aftersales-agent/tree/main/docs/assets) 和[智算编排实验台](https://github.com/scallion7/compute-orchestration-lab/tree/main/docs/images)。Instrument Serif 字体随站点托管，授权见 [SIL Open Font License](assets/fonts/InstrumentSerif-OFL.txt)。

[封面图](assets/scallion-glass.jpg)使用内置 ImageGen 生成。

<details>
<summary>封面图提示词</summary>

Use case: product-mockup. A photographic hero artwork for scallion7, a minimalist software engineering portfolio. A single studio art object made of three long, slender nested ribbons of translucent deep green optical glass, inspired by the folded hollow blades of a scallion leaf. The glass blades rise diagonally from a shared flattened base at the lower left toward the upper right, some curl and overlap, with precise exposed cut edges and delicate parallel ridges, like a botanical specimen engineered in glass. Product photograph, slightly elevated three-quarter angle, polished editorial art direction. Muted pale gray-green seamless matte backdrop and table, directional daylight from the upper left, realistic green refractions and a long quiet shadow. Strong physical depth, crisp cut edges and restrained contrast. The whole sculptural object visible with breathing room at all edges. Landscape 4:3 composition, centered, lush dark jade core. Only the object and its contact shadow. No typography, numerals, logos, people, vase, paper labels or other props.

</details>
