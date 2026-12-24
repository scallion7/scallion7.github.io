# scallion7 的个人主页

[访问主页](https://scallion7.github.io/)

首页展示中英文个人介绍，提供个人项目和 GitHub 两个入口。顶部导航连接[个人项目](https://scallion7.github.io/projects/)、[个人记录](https://scallion7.github.io/notes/)和[友情链接](https://scallion7.github.io/links/)。网站通过 GitHub Pages 从 `main` 分支根目录发布。

个人记录下设[学习笔记](https://scallion7.github.io/notes/study/)和[个人随笔](https://scallion7.github.io/notes/essays/)。两个子栏目可以直接互相切换，原来的 `/notes/` 地址保留为个人记录总页。

学习笔记分为[递归自我改进（RSI）](https://scallion7.github.io/notes/study/rsi/)、[强化学习（RL）](https://scallion7.github.io/notes/study/rl/)和[国央企秋招](https://scallion7.github.io/notes/study/autumn/)。分类页可以互相切换，点击插画可重播规则验证或网格寻路动画。

个人随笔按原来的三个系列分为[影评](https://scallion7.github.io/notes/essays/reviews/)、[影记](https://scallion7.github.io/notes/essays/photos/)和[碎语](https://scallion7.github.io/notes/essays/musings/)。点击标题可展开或收起全文，文末的「本篇链接」可用于分享单篇。日期旁的「编辑于」沿用原帖标注。

全站默认跟随系统的明暗模式。浏览器会记住手动选择的主题和首页语言。禁用 JavaScript 时，首页同时显示两段介绍。

## 栏目配色

首页保留叶绿色，项目列表和详情页共用雾蓝色，个人记录用暖米色和茶褐色，友链用淡紫灰。左上角的绿色标志在各页保持一致。

全站基础色在 [styles.css](styles.css) 中定义。各栏目在自己的样式表中设置浅色与深色变量。修改背景色 `--paper` 时，请同步更新对应 HTML 中的 `theme-color` 初始值。页面加载后，浏览器工具栏颜色会随当前配色更新。

## 页面动效

首页的玻璃光影、项目页的波形、个人记录的湖上纸船、翻页和书写动画，以及友链页的星轨都会自动播放。圆形按钮可暂停和继续当前页的循环动画。刷新或重新进入页面后会恢复播放，切到后台时会暂停。系统启用“减少动态效果”后，网站会显示静态画面并隐藏播放控件。

导航和首页按钮的高光跟随指针移动。较大的桌面窗口中，导航会在滚动时停留在顶部。切换栏目时，导航选中标记滑向新栏目，旧内容先淡出，新内容轻轻上移，背景用 0.56 秒渐变到新色调。项目列表随滚动逐项显示，打开详情时标题会从列表移到页首。

分层动画使用浏览器的跨文档视图过渡和 CSS `match-element`。支持有限时会使用简单淡化或直接跳转。开启“减少动态效果”后直接切页。

| 页面 | 鼠标与触屏操作 |
| --- | --- |
| 首页 | 移到玻璃叶片上，三片叶子会随指针摆动。按住拖动或用手指轻拨，松开后叶片会回弹。 |
| 个人项目 | 移到波形上，按住拖动，松开后波纹向两侧传播。 |
| 项目详情 | 滚动时顶部显示阅读进度。将鼠标移到数据行上可以高亮该行，移到项目截图上可以局部放大。 |
| 个人记录 | 轻点湖面泛起涟漪，纸船会驶向落点。横向拖动可以引导纸船。 |
| 学习笔记、个人随笔 | 轻点书本翻页，轻点羽毛笔重新书写。也可以用 Tab 选中插画，按回车或空格操作。 |
| 影评、影记、碎语 | 分别轻点场记板、相片或羽毛笔重播动画。点击配图可打开图集，左右滑动或按方向键切换，再点图片可放大。按 Esc 关闭。 |
| 友情链接 | 左右拖动星轨，松手后卫星会逐渐回到原来的速度。轻点左右两侧可以改变转动方向。 |

也可用 Tab 选中玻璃叶片、波形、湖面或星轨，再用方向键、空格或回车键操作。暂停动画时，插画也会暂停响应手势。

## 修改内容

| 内容 | 文件 |
| --- | --- |
| 首页介绍与封面 | [index.html](index.html) |
| 首页布局与动画 | [home.css](home.css) |
| 叶片的三维摆动、回弹与光影跟随 | [leaves.js](leaves.js) |
| 明暗模式、首页语言与动画控制 | [site.js](site.js) |
| 波形、纸船和星轨的手势与键盘交互 | [interactions.js](interactions.js) 和 [interactions.css](interactions.css) |
| 项目列表与详情 | [projects/index.html](projects/index.html) 和 [projects](projects/) 下各项目目录中的 `index.html` |
| 波形、列表和详情页动画 | [projects/projects.css](projects/projects.css) |
| 详情页阅读进度和截图放大镜 | [projects/detail.js](projects/detail.js) |
| 个人记录与山水动画 | [notes/index.html](notes/index.html) 和 [notes/scene.css](notes/scene.css) |
| 学习笔记与个人随笔 | [notes/study/index.html](notes/study/index.html) 和 [notes/essays/index.html](notes/essays/index.html) |
| 学习笔记分类 | [递归自我改进](notes/study/rsi/index.html) 和 [强化学习](notes/study/rl/index.html) |
| 学习笔记正文与下载 | [RoVeRSI 网页版](notes/study/roversi/index.html) 和 [Markdown 版](notes/study/roversi/RoVeRSI.md) |
| 笔记排版与误标率演算 | [study.css](notes/study/study.css) 和 [noise.js](notes/study/roversi/noise.js) |
| 随笔正文 | [影评](notes/essays/reviews/index.html)、[影记](notes/essays/photos/index.html)、[碎语](notes/essays/musings/index.html) |
| 随笔排版、分类插画与单篇链接 | [notes/essays/essays.css](notes/essays/essays.css) 和 [notes/essays/essays.js](notes/essays/essays.js) |
| 随笔配图与看图操作 | [assets/essays](assets/essays/)、[gallery.css](notes/essays/gallery.css) 和 [gallery.js](notes/essays/gallery.js) |
| 翻页与书写交互 | [notes/paper.js](notes/paper.js) |
| 友链名录与星轨动画 | [links/index.html](links/index.html) 和 [links/scene.css](links/scene.css) |
| 全站样式 | [styles.css](styles.css) |

可在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1` 预览。提交到 `main` 后，GitHub Pages 会重新发布。

学习笔记按篇存放在 `notes/study/` 下的独立目录中，分类变化时保留文章地址。新增笔记时更新对应分类页、学习笔记总页的篇数和最新笔记。更新正文时同步修改网页和 Markdown 文件，交互示例的结论也写入正文，方便离线阅读。

添加随笔时，在对应分类的 `.essay-list` 里新增一个 `<details>`，为它设置唯一且稳定的 `id`，用同一值填写「本篇链接」的 `#` 锚点。默认仅第一篇带 `open`。记得更新分类页和个人随笔总页的篇数。

配图按原帖顺序存放在 `assets/essays/<文章 id>/`。发布前移除照片的 EXIF 信息，每张大图（如 `01.webp`）配一张预览图（如 `s01.webp`）。在正文前的 `.album` 中用链接指向大图，`img` 填预览图、预览尺寸和画面描述。多图影记的横版首图用 `album-wide`，竖版首图用 `album-tall`，分别从第 4 张和第 6 张起给链接加 `album-extra`。关闭 JavaScript 后，所有照片仍可逐张打开。

首页的叶片、露珠和反光轮廓共用封面原图的 1448 × 1086 坐标。更换封面构图时，需要同步调整 `leaves.js` 中的 `stem`、`blades` 和 `droplets`，以及 `index.html` 中的 `.reflections` 路径。光影周期由 `home.css` 中的 `--cycle` 控制。

三颗露珠共用一张在浏览器中生成的 128 × 128 位移图。支持 SVG 背景滤镜时，露珠会折射下方的叶脉和光影，其他浏览器保留高光和边缘反射。浏览器检测到减少透明度或提高对比度的偏好时，会隐藏露珠并将玻璃控件改为实色。

浏览器优先使用 WebGL 绘制叶片，WebGL 不可用时改用 Canvas 2D。叶片停稳后停止逐帧绘制。静止或准备通过导航切页时，封面使用同一张原图，避免浏览器在切页时丢失画布内容。光影动画由 CSS 继续播放。

## 素材

项目界面截图分别来自 [AfterSales Agent](https://github.com/scallion7/aftersales-agent/tree/main/docs/assets) 和[智算编排实验台](https://github.com/scallion7/compute-orchestration-lab/tree/main/docs/images)。Instrument Serif 字体随站点托管，授权见 [SIL Open Font License](assets/fonts/InstrumentSerif-OFL.txt)。

[封面图](assets/scallion-glass.jpg)使用内置 ImageGen 生成。

<details>
<summary>封面图提示词</summary>

Use case: product-mockup. A photographic hero artwork for scallion7, a minimalist software engineering portfolio. A single studio art object made of three long, slender nested ribbons of translucent deep green optical glass, inspired by the folded hollow blades of a scallion leaf. The glass blades rise diagonally from a shared flattened base at the lower left toward the upper right, some curl and overlap, with precise exposed cut edges and delicate parallel ridges, like a botanical specimen engineered in glass. Product photograph, slightly elevated three-quarter angle, polished editorial art direction. Muted pale gray-green seamless matte backdrop and table, directional daylight from the upper left, realistic green refractions and a long quiet shadow. Strong physical depth, crisp cut edges and restrained contrast. The whole sculptural object visible with breathing room at all edges. Landscape 4:3 composition, centered, lush dark jade core. Only the object and its contact shadow. No typography, numerals, logos, people, vase, paper labels or other props.

</details>
