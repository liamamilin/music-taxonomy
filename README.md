# Music Taxonomy · 音乐风格听觉图鉴

[打开图鉴](https://liamamilin.github.io/music-taxonomy/)

从分区和家族浏览风格，按中英文名称、别名、地区或听辨特征搜索。图鉴包含 6 个分区、19 个家族、66 种风格，其中 16 种已上线 Mureka 试听。

## 分类口径

- 主索引采用 `分区 → 家族 → 风格`。分区便于浏览，家族依据共同谱系或演奏实践组织，风格条目描述一种可听辨的范例。
- 风格使用稳定的 `id`，用于网页地址、关系和音频清单。别名用于检索。起源、时期和听辨线索以条目所选范例为准。
- `relations` 记录两种连接。`influence` 由提供影响的风格指向吸收影响的风格。`compare` 可从两端进入，用理由帮助对照编制、音色或节奏。比如早期芝加哥浩室影响深浩室，深浩室与新灵魂乐可对照电钢琴和声。
- 每一分支选取声音特征可辨的范例。欧洲古典器乐选取写作时期，戏曲和地方器乐选取具有独立曲目与演奏实践的传统。条目简述注明选取范围。

分类和关系模型参考 [Discogs](https://support.discogs.com/hc/en-us/articles/360005055213-Database-Guidelines-9-Genres-Styles) · [MusicBrainz](https://musicbrainz.org/genres) · [FMA](https://arxiv.org/abs/1612.01840) · [W3C SKOS](https://www.w3.org/TR/skos-reference/#semantic-relations)

## 本地运行

```sh
python3 -m http.server 8080 --directory docs
```

打开 `http://localhost:8080`。项目为原生静态站，GitHub Pages 读取 `main` 分支的 `/docs`。

## 内容与音频

- [`docs/data/taxonomy.json`](docs/data/taxonomy.json) 保存分区、家族、风格、资料和关系。已有样曲的条目还记录 Mureka 提示及对应歌词（如有）。
- [`docs/data/tracks.json`](docs/data/tracks.json) 记录已上架的音频版本和时长。对应文件为 `docs/audio/<子风格 ID>.mp3`。目录页按清单显示播放器。
- 音频由 Mureka 生成，供线上试听。Mureka Pro 官方页面说明该档位的商业授权与下载能力。音频文件的再使用依其适用授权。[Mureka 会员说明](https://www.mureka.cn/subscribe)
