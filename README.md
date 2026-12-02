# tzk-bday28 · 生日视频工程

一套 Remotion/脚本混排的生日短片工程：分镜脚本、BGM 生成、渲染与校验。

## 内容

- `src/` 视频组件
- `bgm.py` 背景音乐生成
- `build.cjs` 渲染构建
- `check.py` / `ascii.py` 画面与文本检查
- `public/` 素材

## 运行

```bash
pnpm i
node build.cjs
```

`out/` 为渲染产物，未入库。

## License

MIT
