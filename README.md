# Music Taxonomy · 音乐风格听觉图鉴

[打开图鉴](https://liamamilin.github.io/music-taxonomy/)

图鉴包含 10 个分区、50 个家族、196 个条目，其中 174 个已有 Mureka 试听，覆盖全部 173 个叶子节点。可以按名称、别名或地区搜索，也可以叠加条目类型、节奏、音色与编制筛选。

## 分类口径

- 主索引采用 `分区 → 家族 → 条目 → 子类`，子类按条目的覆盖范围选填。同一家族内，`parent` 指向直接上级。例如深浩室与酸性浩室同属浩室谱系。跨家族的历史影响和听感对照记录在 `relations`。每个条目使用稳定的 `id`，用于网页地址、关系和音频清单。
- `entryType` 描述条目的对象。曲风有特定的音乐语言与场景，风格集合汇聚多项实践，演奏传统以传承和演出为纽带，曲式与表演形式指可反复运用的结构，时期范式取一个时代的代表性写作语言。
- `rhythm` 和 `sound` 分别记录节奏、音色与编制，值来自 `facets`，可多选。标签以条目选取的听辨范例为准。循环节拍指有明确结构标记的周期，例如 salsa 的 clave、卡纳提克的 tāla 或甘美兰以锣声标记的周期。声乐标签记录所选范例里独唱或无器乐伴奏等可辨特征。索引筛选会保留命中条目的上级路径，计数以命中条目为准。
- `relations` 记录两种连接。`influence` 由提供影响的风格指向吸收影响的风格。`compare` 可从两端进入，用理由帮助对照编制、音色或节奏。比如早期芝加哥浩室影响深浩室，深浩室与新灵魂乐可对照电钢琴和声。

分类和关系模型参考 [Discogs](https://support.discogs.com/hc/en-us/articles/360005055213-Database-Guidelines-9-Genres-Styles) · [MusicBrainz](https://musicbrainz.org/genres) · [FMA](https://arxiv.org/abs/1612.01840) · [W3C SKOS](https://www.w3.org/TR/skos-reference/#semantic-relations) · [美国国会图书馆演奏编制](https://www.loc.gov/marc/authority/ad382.html)

## 本地运行

```sh
python3 -m http.server 8080 --directory docs
```

打开 `http://localhost:8080`。项目为原生静态站，GitHub Pages 读取 `main` 分支的 `/docs`。

修改分类数据后，运行 `node scripts/validate-taxonomy.mjs`，检查条目 ID、筛选词、关系和音频文件的对应关系。

## 内容与音频

- [`docs/data/taxonomy.json`](docs/data/taxonomy.json) 保存分区、家族、风格、资料和关系。已有样曲的条目还记录 Mureka 提示及对应歌词（如有）。
- [`docs/data/tracks.json`](docs/data/tracks.json) 记录已上架的音频版本和时长。对应文件为 `docs/audio/<子风格 ID>.mp3`。目录页按清单显示播放器。
- 音频由 Mureka 生成，供线上试听。Mureka Pro 官方页面说明该档位的商业授权与下载能力。音频文件的再使用依其适用授权。[Mureka 会员说明](https://www.mureka.cn/subscribe)
