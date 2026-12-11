# 资料、版本与权限记录

检索日期：2026-12-11。研究范围锁定第一章，暂不混用 2026 年第二章基础盒与 Arkham Grimoire。

## 内容范围

| 版本 | 本项目处理方式 |
|---|---|
| 2016 原始基础版 | 事实元数据与《狂热之夜》3 剧本范围；当前只实现首剧本的部分规则 |
| 2021 修订基础版 | 相同入门战役；额外重印玩家卡、组件数及修订推荐牌组尚未全面核对 |
| 敦威治旧发行 | 大扩展中的 2 剧本 + 6 神话包，共 8 剧本；玩家牌分散发行 |
| 敦威治新发行 | 调查员扩展集中玩家牌；战役扩展集中 8 剧本；不是新增 8 剧本 |
| 重返系列 | 不在当前范围 |
| 2026 第二章基础盒 | 新调查员、新入门战役；不在当前范围 |

“第一季”不是本项目已确认的官方产品名称；仅按用户约定表示以上两个第一章战役。

## 已查来源

| 来源 | 版本 / 内容 | 当前获取和核对程度 | 使用权限 / 项目处理 |
|---|---|---|---|
| [FFG 产品与支持](https://www.fantasyflightgames.com/product/arkham-horror-the-card-game/) | 第一章与第二章分组、规则、FAQ、战役指南 | 已访问现行官网目录 | 官方公开阅读，不等于允许再分发；仅保存链接 |
| [第一章规则参考](https://cdn.svc.asmodee.net/production-fantasyflightgames/uploads/2026/09/ahc60_rules_reference_eng-compressed.pdf) | 32 页；当前官网所链接版本 | 已核对行动、触发能力、借机攻击、四阶段、检定等相关段落；未逐条审核全部实现 | 不复制 PDF 到游戏，不展示规则原文全文 |
| [基础教学手册](https://images-cdn.fantasyflightgames.com/filer_public/dd/78/dd7818fe-0c9a-4a6c-b685-e32ab55b1702/ahc60_learn_to_play_web.pdf) | 修订基础盒教学 | 已找到，尚未完成逐条比对 | 仅链接 |
| [狂热之夜战役指南](https://cdn.svc.asmodee.net/production-fantasyflightgames/uploads/2026/09/night_of_the_zealot_campaign_guide.pdf) | 8 页；初始化、结果和日志 | 已核对《聚集》设置、结局奖励；其余剧本未编写 | 只提取机械关系；界面情境文案独立编写 |
| [敦威治新版战役指南](https://cdn.svc.asmodee.net/production-fantasyflightgames/uploads/2026/09/ahc66_campaign_guide_v6-compressed.pdf) | 官网现行下载链接 | 已定位，检索工具未成功读取；需后续核验 | 仅链接，不能标记已阅读完整 |
| [敦威治旧版指南](https://images-cdn.fantasyflightgames.com/filer_public/f0/ac/f0acf3de-b822-4167-8221-9380dc995baf/ahc02_campaign-guide.pdf) | 大扩展 2 剧本 + 6 神话包说明 | 已读发行结构、战役设置说明 | 不复制剧情 |
| [FAQ 2.5](https://cdn.svc.asmodee.net/production-fantasyflightgames/uploads/2026/09/ahc_faq_v25_february_2026-web-1.pdf) | February 2026，30 页 | 已定位并打开；未逐条对全部卡牌回归 | 不声称已应用所有勘误；禁忌表不启用 |
| [ArkhamDB 原始 JSON](https://github.com/Kamalisk/arkhamdb-json-data) | revision `3cf5f50eb9bedfdd8c59df7d3d412f2ed1f8bc72` | 读取 core/core.json、core/core_encounter.json、dwl/*.json；517 唯一 ID，764 原发行实体张数合计 | 未发现上游内容的明确开放授权；仅留 ID、名称、数值等事实元数据，剔除 text、back_text、flavor、illustrator、图片和叙事 |
| [ArkhamDB 罗兰](https://arkhamdb.com/card/01001) | 属性与构筑限制 | 交叉核对罗兰专属卡、弱点与能力 | 网页讨论不作为官方裁定 |
| [FFG 官方教学视频](https://www.youtube.com/watch?v=zzliu_-xNNQ) | 第一章教程 | 已找到，未完整观看 / 转录 | 不下载、不重用视频或音频 |
| [官方数字版公告](https://www.arkhamhorror.com/news/announcing-arkham-horror-the-card-game-digital-edition/) | 官方数字版、四人合作与教学目标 | 已找到，未将其作为可用素材库 | 不复制界面、游戏资产或宣传素材 |

## 元数据完整性限制

517 是上述文件的条目数，不是所有修订版组件数量。764 是各条目 quantity 相加，包括基础弱点占位记录等，不能当作此游戏实际已收录的可玩实体牌数。没有把原始基础版、修订版、重返和第二章混合计数。

`docs/card-progress.csv` 保留每个来源 ID 的实现状态。`src/data/cards.js` 的 26 个定义只表示效果已编写，所有卡仍标为部分实现；场景、遭遇牌按脚本另外映射，未通过逐卡验收。

## 视觉资产

| 文件 / 资产 | 来源 | 权限 |
|---|---|---|
| public/seal.svg | 本项目独立绘制几何图案 | 原创代码，不使用原版长老印记图样 |
| src/ui/app.js 中 roomArt | 本项目独立绘制书房、阁楼、地窖等几何线稿 | 原创 SVG；不是原版卡图的描摹 |
| src/ui/style.css | 本项目布局、卡面、按钮、地图与纹理 | 原创 CSS；无外链纹理或图像 |
| 字体 | 浏览器系统衬线字体回退 | 未打包第三方字体文件 |
| 卡牌图片 / 音效 | 未使用 | 用户合法素材导入尚未实现 |

未声称 Fantasy Flight Games、Asmodee、ArkhamDB 或任一素材作者为本项目提供了授权。公开上线前仍需审查整个再现范围与品牌呈现。
