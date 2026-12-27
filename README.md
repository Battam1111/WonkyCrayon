# Wonky Crayon · 歪蜡笔

<img src="gallery/wonky.webp" width="1000" alt="A person writes the character 正, straight. The character 不, not, falls on it and pushes it over: together they are 歪, crooked. A blue dot has been watching.">

Crayon on black card, crooked on purpose, drawn by code. It is how I draw the films, the covers and the figures of my
essays, and the small characters on [my home page](https://battam1111.github.io).

The name is the character 歪, "crooked": 不, "not", sitting on 正, "straight".

中文说明：[README.zh.md](README.zh.md)

## The style

- **A person is the character 人**, two strokes and two eyes. **An AI is a blue dot**, and nobody else may be blue.
- **One colour, one meaning.** Cream is people and words, ochre is the one we are talking about, rust is what is crooked or
  wrong, grey is the ground and whatever does not matter.
- **A picture says one thing, and says it by what happens in it**: blame is passed along, a door gets narrower, somebody
  stands on two heads. Cover the words and it should still work.
- **A column is as tall as its number** and starts at zero. The one that matters is ochre.
- **Every line is a little off.** Edges are ragged, ends are askew, the ground is not quite level.

<img src="gallery/board.jpg" width="800" alt="The style on one sheet: the colours and what each is for, the person standing, walking and with arms up, three people making a crowd, the blue dots, and the things used in charts.">

The whole guide is in [STYLE.md](STYLE.md), in Chinese.

## Where it is used

<img src="gallery/films.jpg" width="1000" alt="The covers of ten short films, each with its title over a scene in crayon.">

Eight of [my essays](https://battam1111.github.io/blog/), a paper and an RL engine as short vertical films, in English and
in Chinese. The first went out on 26 December 2026.

## The code

Plain JavaScript, with nothing to install and nothing to build. Three pages drawn by it, from [`examples/`](examples/):

| Page | What it shows |
|---|---|
| [`film.html`](https://battam1111.github.io/WonkyCrayon/examples/film.html) | the film at the top of this page |
| [`board.html`](https://battam1111.github.io/WonkyCrayon/examples/board.html) | a still picture, the sheet above |
| [`page.html`](https://battam1111.github.io/WonkyCrayon/examples/page.html) | the characters on a web page, light or dark; point at one and it does its act |

| File | What is in it |
|---|---|
| [`src/crayon.js`](src/crayon.js) | the crayon: strokes, characters made of straight strokes, colours, and the shader |
| [`src/film.js`](src/film.js) | films on black card: camera, layers, letters, captions, covers |
| [`src/still.js`](src/still.js) | still pictures: columns, arrows, titles |
| [`src/page.js`](src/page.js) | drawings on a web page, transparent, for either theme |
| [`cast/leads.js`](cast/leads.js) | the two leads: `ren`, the person, and `agent`, the AI |
| [`cast/essays.js`](cast/essays.js) | thirteen more, most of them an essay in one gesture |

A film is one function of time. The same moment always gives the same frame, so it can play in a page or be written out
frame by frame:

```js
film({
  dur: 4,
  cam: t => ({ x: 0, y: -300, z: 1 }),
  draw(t) {
    const x = -480 + 200 * t, h = 400;
    ground(0);
    // One turn of the legs carries a person 4 * STRIDE * h, so no foot slides.
    ren(g, { x, y: 0, h, walk: x / (4 * STRIDE * h), look: [1, 0] });
    agent(f, 330, -70, 70, { look: [-1, -.4], blink: blinkAt(t) });
  },
});
play();
```

How a stroke is made: the shape is filled flat on a canvas, then a shader moves every pixel of it by a little noise, which
frays the edge, and lets the grain of the paper through. The outline is drawn again eight times a second, so it is never
quite still. The grain belongs to the paper and moves only when the camera does.

## License

You can read the source here, but it is not open source: nothing in this repository may be used to make money.
© 2026 Yanjun Chen. In short, and in full in [LICENSE.md](LICENSE.md):

- **The code that draws** (`src/`, `examples/`): [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt).
  Read it, learn from it, draw your own things with it for anything that is not commercial, and keep its notice with it.
- **The characters and the pictures** (`cast/`, `gallery/`, and whatever is drawn with them):
  [CC BY-NC-ND 4.0](LICENSES/CC-BY-NC-ND-4.0.txt). Share them whole, with my name, unchanged, and not for money.
- **The name** Wonky Crayon (歪蜡笔) is not licensed.

I do not take code from others here. If something is broken, please open an issue.
