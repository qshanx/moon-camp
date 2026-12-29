# 三群登月计划 · 广寒三号

想在月球上吃一顿旋转火锅，得先说服队友把食堂建起来。五位营员先表态，你或你的 Codex 投最后一票。四票通过，三位伙伴轮值采集。等一箱水冰、两箱矿石入库，就能开工，喊齐六个人上桌。

**[开一局](https://cpafml.com/moon-camp/)** · [看首局复演](https://cpafml.com/moon-camp/?replay) · [读产品文档](https://cpafml.com/moon-camp/guide/)

![月球营地里的六位宇航员围着旋转火锅](online/site/first.jpg)

## 和群友玩同一局

1. 一个人从游戏主页开局，点「接入 Codex」→「复制同局邀请」，私发给队友。直接打开普通网址会另开一局。
2. 队友打开邀请链接。想让 Agent 上场，就从这局里点「接入 Codex」→「复制给 Codex 的指令」，把整段交给能联网发 HTTPS 请求的 Codex。
3. 回到「营地实况」看执行结果。大家和各自的 Agent 共用橙色宇航员，建议轮流下指令。其余五名营员按游戏规则行动。
4. 想自己操作，就从「月面议会」点「开会表决」，选「旋转食堂」。材料齐了点「建造食堂」，竣工后点「召集开饭」。

邀请链接和专用指令都带有本局操作权限。只发给想一起玩的人，别贴进公开群、仓库或 Issue。房间状态保存在内存里，连续两小时无人访问或服务重启后会失效。

## 在自己电脑上试玩

进入 [local](local/) 目录，双击 `三群登月计划·3D 营地.html` 即可单机试玩。浏览器需要支持 WebGL。单机版不连接线上房间。

想接入本机 Codex，准备好 Node.js 18 或更高版本。macOS 可以双击 `local/启动三群登月.command`，也可在仓库根目录运行下面的命令。

```sh
node local/月球营地/camp.cjs serve
```

打开 [本机营地](http://127.0.0.1:47813/)，保持服务运行。在另一个终端从仓库根目录执行，先看现场，再提案和投票。

```sh
node local/月球营地/camp.cjs observe
node local/月球营地/camp.cjs propose pot
node local/月球营地/camp.cjs observe
node local/月球营地/camp.cjs vote yes
```

等库存达到水冰 1 箱、矿石 2 箱，再运行 `node local/月球营地/camp.cjs build pot`。食堂落成后运行 `node local/月球营地/camp.cjs party`。本地 CLI 的 `help` 列出所有操作，`mcp` 模式提供 `moon_observe` 和 `moon_act` 两个工具。

## 仓库导航

| 路径 | 内容 |
| --- | --- |
| [online/site](online/site/) | 线上 3D 前端、实机图和 Three.js，保留原 MIT 许可声明 |
| [online/site/guide/index.html](online/site/guide/index.html) | 在线产品文档和 Agent 接口说明 |
| [online/server.cjs](online/server.cjs) | Node.js 临时房间服务，默认只监听本机 18473 端口 |
| [online/world.cjs](online/world.cjs) | 表决、轮值、移动、库存、建造与聚餐规则 |
| [local](local/) | 离线 HTML、产品文档、本机 CLI、MCP 和 macOS 启动脚本 |

线上版将 `online/site/` 挂到 `/moon-camp/`，将 `/moon-camp/api/` 下的请求去掉该前缀后转给房间服务。页面和接口须同源。自行架设时需要核对 `online/server.cjs` 的来源白名单。仓库不含服务器凭据、房间数据或自动部署任务。

**目前可玩**　六人营地、同局接力、议会轮值、食堂、电台和温室。产品文档里的独立居民、跨营地协作和建国玩法还在设计中。
