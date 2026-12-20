# 花信飞行　Broom & Bloom

[**▶ 在线试玩**](https://sakanavvv.github.io/broom-bloom/)　 · 　[游戏厅](https://sakanavvv.github.io/Sakanavvv/)　 · 　[游戏源码](src/game.js)

骑着扫帚掠过花田，穿过金环，把十封春信送往风车镇。

[![花信飞行实机画面](cover.jpg)](https://sakanavvv.github.io/broom-bloom/)

## 怎么玩

选蔷薇晨谷、落日麦田或蓝月原野出发。在 16 个金环中至少穿过 10 个。连续命中会提高得分倍率，正中圆心能拿到更多分。

用 WASD 或方向键控制左右和升降，也可以按住拖动。扫帚自动向前飞。偏离航线时，淡黄色箭头指向下一封信。

按 Esc 或 P 暂停与继续。也可以使用右上角的音效和暂停按钮。最佳成绩保存在当前浏览器。

## 实现细节

- 花瓣用三角面折成。茎、花瓣和花蕊分别用 InstancedMesh 批量绘制。地形按周期函数衔接，三段花田随飞行距离循环移动。
- 雾层远处省去花蕊与茎，触屏设备缩小种植范围，减少每帧绘制的三角面。
- 以穿越环平面时的径向误差计分，用指数阻尼控制角色和转向。三种时辰使用独立的天空、雾色、植被与首段航线偏移。

## 本地运行

下载仓库后，直接打开 [docs/index.html](docs/index.html) 即可离线玩。需要支持 WebGL 2 的浏览器。修改代码可使用 Node.js 20 或更新版本。

```sh
npm ci
npm run dev
```

打开终端输出的本地网址。执行 `npm run build` 可更新 `docs/game.js`，静态站点直接发布 `docs/`。

## 验证

三种时辰都能完成 16 次穿环并结算。起飞后不控制方向也能走完整条航线，并进入未达标结算。

---

Sakana Arcade　/　02　·　游戏逻辑与画面实现在 [game.js](src/game.js)，输入、场景状态与 Web Audio 合成在 [kit.js](src/kit.js)。渲染依赖 [Three.js](https://threejs.org/) r180，随包保留 [MIT 许可](docs/THREE-LICENSE.txt)。
