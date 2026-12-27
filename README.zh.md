# 歪蜡笔 · Wonky Crayon

<img src="gallery/wonky.webp" width="1000" alt="一个人写下「正」字，「不」从天上掉下来压在它头上，把它压歪了：合起来就是「歪」。蓝点在旁边看着。">

黑卡纸上的蜡笔画，线条故意画歪，全用程序画。我的短片、封面、文章配图，还有[个人主页](https://battam1111.github.io/zh/)上那些小角色，都是这么画出来的。

名字来自「歪」这个字：一个「不」，压在「正」上面。

English: [README.md](README.md)

## 这套画风

- **人就是「人」字**，一撇一捺，两只眼睛。**AI 是一个蓝圆点**，别的东西一律不许用蓝。
- **一种颜色一个意思**：米白是人和字，橙赭是正说着的那个，红赭是歪的、错的，灰是地面和不要紧的。
- **一张图只讲一件事，靠画面里的动作讲**：锅往旁边一甩，门越开越窄，一个人站在两个人头上。把字盖住，意思还在。
- **柱子照真实的数画，从零起**，要看的那根涂橙。
- **每根线都差一点**：边是毛的，头是斜的，地面不太平。

<img src="gallery/board.zh.jpg" width="800" alt="风格总览：六种颜色各管什么，站着、走路、举手的人，三个人叠成「众」，一群蓝点，还有画图表用的道具。">

完整的说明在 [STYLE.md](STYLE.md)。

## 用在哪

<img src="gallery/films.zh.jpg" width="1000" alt="十支短片的封面，上面两行大字，下面一出蜡笔戏。">

[八篇文章](https://battam1111.github.io/zh/blog/)、一篇论文和一个 RL 引擎，各做成了一支竖屏短片，中英各一版。第一支 2026 年 12 月 26 日发出。

## 代码

就是普通的 JavaScript，不用装东西，也不用编译。[`examples/`](examples/) 里有三个用它画的网页，点开就能看：

| 网页 | 看什么 |
|---|---|
| [`film.html`](https://battam1111.github.io/WonkyCrayon/examples/film.html) | 最上面那段小片 |
| [`board.html`](https://battam1111.github.io/WonkyCrayon/examples/board.html) | 静态图，就是上面那张总览 |
| [`page.html`](https://battam1111.github.io/WonkyCrayon/examples/page.html) | 网页上的小角色，明暗两色；鼠标指上去，它就演一段 |

| 文件 | 里面是什么 |
|---|---|
| [`src/crayon.js`](src/crayon.js) | 蜡笔本身：笔触、直笔画写的字、颜色、着色器 |
| [`src/film.js`](src/film.js) | 黑卡纸上的片子：镜头、图层、写字、字幕、封面 |
| [`src/still.js`](src/still.js) | 静态图：柱子、箭头、大字 |
| [`src/page.js`](src/page.js) | 网页上的画，底是透明的，明暗两种页面都能放 |
| [`cast/leads.js`](cast/leads.js) | 两个主角：`ren` 是人，`agent` 是 AI |
| [`cast/essays.js`](cast/essays.js) | 另外十三个角色，多数是一个动作讲完一篇文章 |

片子只由时刻决定：同一刻永远画出同一张，所以能在网页里直接放，也能一帧帧导出来。

```js
film({
  dur: 4,
  cam: t => ({ x: 0, y: -300, z: 1 }),
  draw(t) {
    const x = -480 + 200 * t, h = 400;
    ground(0);
    // 腿转一圈正好走 4 * STRIDE * h 这么远，脚就不打滑
    ren(g, { x, y: 0, h, walk: x / (4 * STRIDE * h), look: [1, 0] });
    agent(f, 330, -70, 70, { look: [-1, -.4], blink: blinkAt(t) });
  },
});
play();
```

一笔是怎么来的：先把形状平涂在画布上，再由着色器把每个像素挪开一点点，边就毛了；纸的纹路再从颜色里透出来。轮廓一秒重画八次，所以它从来不是完全静止的；纹路长在纸上，只有镜头动它才跟着动。

## 协议

源码公开，能看能学，但不是开源软件：这个仓里的东西都不许拿去赚钱。© 2026 Yanjun Chen。简单说（全文见 [LICENSE.md](LICENSE.md)）：

- **画法的代码**（`src/`、`examples/`）：[PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt)。能看、能学、能拿来画你自己的东西，个人和学校都能用；不许商用，转给别人时要带上署名那一行。
- **角色和成品**（`cast/`、`gallery/`，以及用这些角色画出来的一切）：[CC BY-NC-ND 4.0](LICENSES/CC-BY-NC-ND-4.0.txt)。可以原样转发，要写明出处；不许改，不许商用。
- **名字**「歪蜡笔」和 Wonky Crayon 不授权。

这里不收别人写的代码。哪里坏了，欢迎提 issue 告诉我。
