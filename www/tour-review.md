# 新增 12 款游戏的试玩和验收说明

原 8 款入口与存档键保留，新增 12 款英文 H5 游戏，每款五章，每章十关。这里的 1,000 关包括程序生成的赛道、对手、关卡配置和谜题。各关有独立的成绩和星级。所有下方本机链接按本次预览端口 8125 编写。

## 实际试玩范围和新玩法

本轮用访客浏览器打开全部 12 个参考链接，体验了下表所列的开局、教程或部分回合。没有逐关通关参考游戏，也没有测量它们的内部物理参数、商业数据或后期平衡。新游戏使用自己的场景、图标、角色、音效、规则和关卡代码，未导入参考游戏的代码和素材。

| 参考游戏 | 试玩时实际做过的操作 | 本地游戏及差异 |
| --- | --- | --- |
| [Animal Warfare](https://www.crazygames.com/game/animal-warfare) | 启动两队各两只动物的对局，观察自动接近和交战 | [Wildheart Valley](http://127.0.0.1:8125/wildheart-valley.html) 用果实招募，合并同类同级成员，搭配前排熊、快速狐狸与治疗鹿。点对手可集火。 |
| [Hoard Sweeper](https://www.crazygames.com/game/hoard-sweeper) | 移动收集器，看到容量从空变为 8/30 | [Vault Vortex](http://127.0.0.1:8125/vault-vortex.html) 按颜色回仓，区分已吸入、在途、背包和已入库数量。可买吸力、容量和自动助手。 |
| [Table Tennis World Tour](https://www.crazygames.com/game/table-tennis-world-tour) | 选队并开始首场比赛，在透视球台拖动球拍 | [Spin Harbor](http://127.0.0.1:8125/spin-harbor.html) 拍速和擦球方向改变速度及旋转，发球两侧落台，11 分并领先两分获胜。 |
| [London Padel Club](https://www.crazygames.com/game/london-padel-club) | 在移动教程中按 A 走向左侧目标 | [Riviera Tennis](http://127.0.0.1:8125/riviera-padel.html) 默认红土单打抢七，开球前可选 [Padel](http://127.0.0.1:8125/riviera-padel.html?sport=padel)，仅该模式允许落地后借玻璃反弹救球。 |
| [Blade Clicker](https://www.crazygames.com/game/blade-clicker) | 连击九次，观察目标从 20 降到 11 和碎块反馈 | [Sugar Shatter](http://127.0.0.1:8125/sugar-shatter.html) 敲碎糖雕，蓄满后滑切，升级自动敲击、单次力量和暴击率。 |
| [Stunt Race](https://www.crazygames.com/game/stunt-race-rec) | 起跑后按 D 转向，观察对手位置与车辆状态 | [Nitro Skyline](http://127.0.0.1:8125/nitro-skyline.html) 三车道立交竞速，判断坡道、落点与氮气时机，兼顾完赛、对手和空翻。 |
| [Salt & Sulfur](https://www.crazygames.com/game/salt-sulfur) | 教程中按 W 驾船向前，调整接近方向 | [Tempest Tails](http://127.0.0.1:8125/tempest-tails.html) 两舷自动发射炮弹，点 Volley 可以齐射。绕开礁石，收集幽灵船掉落的星星后返港。航行中的星数与船体耐久单独结算。 |
| [Stamp & Peel](https://www.crazygames.com/game/stamp-peel) | 连续按两种印章，观察方形与圆形的前后覆盖 | [Petal Press](http://127.0.0.1:8125/petal-press.html) 用几何图层印制明信片。先后顺序和贴纸遮挡会改变最终可见颜色，支持等价解和回溯。 |
| [Fishing Empire](https://www.crazygames.com/game/fishing-empire-ino) | 开始抛钩并拖动鱼钩 | [Finfolk Bay](http://127.0.0.1:8125/finfolk-bay.html) 下潜、横移选鱼、满钩或手动返船，鱼获返船才售出。深度、鱼钩和鱼饵可升级。 |
| [RALLYX Badminton](https://www.crazygames.com/game/rallyx-badminton) | 用空格开球并观察羽球轨迹和站位 | [Feather Flight](http://127.0.0.1:8125/feather-flight.html) 羽球飞行时水平减速，落地即结束回合。高远、吊球和跳杀需要不同站位，可选 7 分短局或 21 分单局，须领先两分，21 分模式在 29 平时由下一分决定胜负。 |
| [K-pop Idol: Dress Up](https://www.crazygames.com/game/k-pop-idol-dress-up) | 试换头发并改成紫色 | [Nova Encore](http://127.0.0.1:8125/nova-encore.html) 给原创虚构歌手换装，完成粉丝的服装、配饰和色彩请求，带着整套造型进入三轨演出。 |
| [Full Send Moto!](https://www.crazygames.com/game/full-send-moto-adw) | 按 W 加速接近坡道，观察起步与坡道节奏 | [Mesa Moto](http://127.0.0.1:8125/mesa-moto.html) 沙漠越野，油门、制动、前后倾和氮气分开控制。分轮接地判定，翻车回旗点。 |

## 两款追加游戏的手感和数值

- **Nova Encore**　五款发型、五套服装、五件配饰、六色面料和六种发色可组合成 4,500 种穿搭。头发自由选，服装、配饰和面料颜色各提供一项造型加成。音符总数乘以 0.78 减去每项加成 0.09 后的系数，再向上取整，得到过关命中数。第一关有 11 个音符，零项命中需打中 9 个，三项命中需打中 6 个。每关的节奏和音序确定，速度从每分钟 91 拍升至 152 拍，单侧判定窗口从 208 毫秒收窄到 152 毫秒。演出时暂停大厅配乐，节拍和按键反馈跟随游戏时钟。三星要求匹配三项、命中至少 85%，误按不超过音符数的四分之一。
- **Mesa Moto**　赛道和车轮接触共享同一份每 8 个逻辑单位的地形采样。五章从 6 组坡增加到 10 组坡，坡高、助跑区、低洼和检查点按关卡生成。屏幕按键独立追踪触点，松开倾斜键时可继续加油。空中转体补充氮气，落地检查坡度和车身姿态。三星需在金牌时间内无摔车到达。摩托采用二维刚体近似，悬挂和轮胎经过休闲玩法调校。
- **Petal Press**　十种构图按章节改变颜色、层数、镜像和遮挡时机。前两关从两色开始，第 21 关引入可揭胶带。求解器将纸面划分为具有相同覆盖关系的区域，对余下盖印顺序做深度优先搜索。错误顺序可以免费重置，遇到无解前缀时提示和自动盖印不耗库存。

## 复查方法

在工程目录运行 `node build.mjs` 后运行 `node serve.mjs`。默认地址为 http://127.0.0.1:8124/ 。可设置 `PORT=8125` 切换端口，浏览器存档按源隔离。每款游戏的键盘和触控说明见 [README](README.md)。工程级验收和已知边界见 [40 项记录](acceptance.md)。

| 检查内容 | 用例与观察 |
| --- | --- |
| 关卡可达性 | `node --test tests/*.test.mjs`，新增关卡用定时输入、状态读取或求解器验证。按程序完成的 600 关不等同真人通关测试。 |
| 浏览器实玩 | `tests/valley-browser.mjs`、`coast-browser.mjs`、`racquet-browser.mjs`、`moto-browser.mjs`、`studio-browser.mjs`。设置 `GAME_URL` 为预览根地址，`PLAYWRIGHT_MODULE` 为可用的 Playwright 模块路径，逐个用 Node 运行。 |
| 两款追加游戏 | 第一关 Nova Encore 的换装与节奏实测三星并进入第二关。Mesa Moto 录屏中完成一次空翻、零摔车，三种道具各消耗一次。 |
| 激励视频 | Petal Press 首通三星获得 30 金币，完整播放 5 秒本地演示片后再获得 100 和三类道具各 1。钱包 150 → 180 → 280，三个库存 3 → 4。刷新后保留第二关、余额和库存。中断、失败重试、已领、去重及广告回调用其他用例验证。 |
| 布局和独立包 | 20 款各 3 个道具，胜负弹窗和宝箱预览在 6 种窗口大小下检查。布局测试注入预设结果。WebKit 在 375×667 下逐个加载独立包、打开帮助并检查错误，另对部分游戏做交互。 |
| 发行前验证 | 目标市场、设备帧时、音频延迟、广告填充、结算邀请打开率、视频完播率和次日留存仍需真实用户数据。演示模式无广告收益。上线前核准发布域名和账号配置，接入获授权的广告位，完成同意流程及实机联调。 |

录屏是本机浏览器模拟触控和键盘操作，音轨来自游戏本身。摩托等部分录制时主机负载偏高，存在个别掉帧，不能用作帧率基准。
