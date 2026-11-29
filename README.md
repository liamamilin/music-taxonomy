# Music Taxonomy · 音乐风格听觉图鉴

[打开图鉴](https://liamamilin.github.io/music-taxonomy/)

从曲风家族浏览子风格，读三个听辨线索，再听一首 Mureka 样曲。首版包含 8 个曲风家族和 16 种子风格，按听辨上的差异选取样本。

## 分类口径

- 主路径是 `音乐 → 曲风家族 → 子风格`。一个叶子有一个主入口和一个样曲企划。
- 子风格记录简述、起源、时期、辨识特征与相关风格。跨家族关系通过相关链接表达。
- 例如 `电子音乐 → 深浩室`。它和当代的一些 R&B 作品共享声音元素，也与新灵魂乐共享一部分爵士和声语汇。听辨线索描述本图鉴关注的特征。
- Discogs 提供 genre/style 两层实践，MusicBrainz 提供术语参照，FMA 展示了可用于音乐信息检索的多层曲风树。本项目有自己的选样口径，首版覆盖范围见数据文件。

参考：[Discogs](https://support.discogs.com/hc/en-us/articles/360005055213-Database-Guidelines-9-Genres-Styles) · [MusicBrainz](https://musicbrainz.org/genres) · [FMA](https://arxiv.org/abs/1612.01840)

## 本地运行

```sh
python3 -m http.server 8080 --directory docs
```

打开 `http://localhost:8080`。项目为原生静态站，GitHub Pages 读取 `main` 分支的 `/docs`。

## 内容与音频

- [`docs/data/taxonomy.json`](docs/data/taxonomy.json) 是站点的曲风数据，包含 Mureka 使用的提示及原创歌词。器乐标签用于适合通过编制和节奏示范的风格。
- [`docs/data/tracks.json`](docs/data/tracks.json) 记录已上架的音频版本和时长。对应文件为 `docs/audio/<子风格 ID>.mp3`。目录页按清单显示播放器。
- 音频由 Mureka 生成，供线上试听。Mureka Pro 官方页面说明该档位的商业授权与下载能力。音频文件的再使用依其适用授权。[Mureka 会员说明](https://www.mureka.cn/subscribe)
