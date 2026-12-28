# 资料来源与使用范围

## 本地运行

仓库不附对音表、研究快照或语料库。将自行取得并有权使用的[古音小镜批量结果](http://www.kaom.net/sgy_fanhan_fan8.php)保存为单文件网页 `後漢三國.mhtml`，放在项目根目录。将 [Zenodo v1](https://zenodo.org/records/14567004) 的 `LHantab.tsv` 放到 `research/` 下。

运行 `python -X utf8 build.py` 后，用浏览器打开 `index.html`。脚本仅使用 Python 标准库。初次构建生成空的研究索引，保留少量人工核读的三译例词。可用 `node test.cjs` 验证，或运行 `node build-site.cjs` 生成静态站点。生成文件仅供本地使用，发布前需另行核对数据许可。

## 对音和拟音

- 俞敏《後漢三國梵漢對音譜》，据[古音小镜](http://www.kaom.net/sgy_fanhan.php)查询结果整理。导入器核对 1,016 条记录、508 种对音和 441 个字头或字组。字组按字符串计，不能直接与单字数比较。网页的原创内容许可不能自动延伸到第三方原著及整理表。精简源码提供导入程序，不附查询结果。
- 后汉拟音取自 [Schuessler 数据集 v1](https://zenodo.org/records/14567004) 的 `LHantab.tsv`（CC0）。以 `zi` 为字头，合并去重后的 `syl_bok` 读音。反查时简化部分音值与调类，显示时保留所用拟音。音值近似、候选排序和补韵权重均为本项目规则。
- 英语读音取自 [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict)。`cmudict.dict` 是词典输入，`words.js` 是经过转换和去重的简化 IPA 索引。保留 [CMU 的版权声明和许可](CMU-LICENSE.txt)。

## 梵汉译例

- [香港教育大学梵漢對勘雙語語料庫](https://bcbs.eduhk.hk/)提供平行文本核对入口。人工核读示例见《維摩詰經》[第一品第一段](https://bcbs.eduhk.hk/vimala/view/1-1)和[第二品第一段](https://bcbs.eduhk.hk/vimala/view/2-1)。支谦、鸠摩罗什、玄奘的译文分别列示。段落中共同出现的词只供查检，不能直接认定为逐音对应。
- 廖湘美（2018），[《從〈維摩詰經〉異譯管窺音譯詞歧異的成因》](https://dlbs.liberal.ntu.edu.tw/FT/JA/592161.pdf)。完整版列出部分正文与附录译形，保留例号及页码。重复例词不作为独立频次。
