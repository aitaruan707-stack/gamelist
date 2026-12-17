# Zupilo · 20 款游戏实玩对照

[打开本地游戏大厅](http://127.0.0.1:8125/)　·　[验收记录](acceptance.md)　·　[运行与打包](README.md)

本次在原有 20 个游戏入口内迭代。每款五章，每章十关。关卡包括程序生成的路线、不同对手和谜题配置。保留每款独立存档与过关条件，重点检查手指动作怎样改变游戏状态，以及玩家如何看出结果。

参考范围包括公开玩法说明、前期访客操作和先前的[试玩记录](tour-review.md)。前期在切割参考首关取得 99% 均匀度，麻将消除一对后从 144 张变为 142 张，在塔防参考中试了移动和开局。桌球参考的练习模式加载后退回设置页，未能在该站实测开球。其余对照使用已记录的教程或部分回合。没有逐关通关参考作品，也没有测得其物理常数、关卡参数或商业指标。

| 本地试玩 | 参考游戏 | 试一试 | 这次的变化与范围 |
| --- | --- | --- | --- |
| [Jelly Orchard](http://127.0.0.1:8125/jelly-orchard.html) | [Slicely Done!](https://www.crazygames.com/game/slicely-done) | 划过果冻，停一下，再左右移动切线。 | 停稳约 0.36 秒后角度锁定，手指平移就能微调比例。沿原路退回可重新找角度，松手才落刀，触控中断不扣刀数。 |
| [Bamboo Mist Mahjong](http://127.0.0.1:8125/bamboo-mist-mahjong.html) | [Mahjongg Solitaire](https://www.crazygames.com/game/mahjongg-solitaire) | 把一张自由牌拖到同图案上，先别松手。 | 预览会标出移除后能打开哪些牌、还剩多少对可走。如果下一步无牌可配，会提前提示要重新排牌。 |
| [Corgi Crystal Guard](http://127.0.0.1:8125/corgi-crystal-guard.html) | [Final Barricade](https://www.crazygames.com/game/final-barricade) | 长按塔位看覆盖范围，开波后边走边切换冰霜。 | 预览按建塔后的路线标出能打到的路段和覆盖路线数。移动时用另一指建塔、标记敌人或切法术，脚下不会停。 |
| [Prism Parade](http://127.0.0.1:8125/prism-parade.html) | [Pixel Blast](https://www.crazygames.com/game/pixel-blast) | 派出一颗宝石，在它绕边时按住下一颗。 | 第一颗还在消除时就能预览接下来的路线。观察宝石从队列出发、剩余能量和回到暂存格的过程。 |
| [Velvet Eight](http://127.0.0.1:8125/velvet-eight.html) | [8 Ball Pool Billiards Multiplayer](https://www.crazygames.com/game/8-ball-pool-billiards-multiplayer) | 开球停稳后，直接把合法目标球拖到想进的袋口。 | 拖动只报袋，球仍留在原位。靠近袋口时高亮，取消会恢复原选择。后拉球杆出杆，仍按碰撞、袋口和犯规规则结算。 |
| [Puffin Rush](http://127.0.0.1:8125/puffin-rush.html) | [Real War: Not Fake](https://www.crazygames.com/game/real-war-not-fake-sno) | 点第一组绿环，再点前面第二组的环。 | 领队先穿过当前环，再按预选转向。鸟群按排压翼、转弯和补位，加减数量同步到队形。大群继续采用分组显示。 |
| [Glowcap Grove](http://127.0.0.1:8125/glowcap-grove.html) | [Lumen](https://www.crazygames.com/game/lumen-vne) | 点树桩另一侧的空地，再用第二指冲刺。 | 轻点自动绕障，拖动切回手动。菌盖和嫩芽会随步伐摆动，收集时跳起，冲刺和受击各有动作。加减提示让开角色。 |
| [Sunbay Express](http://127.0.0.1:8125/sunbay-express.html) | [Toll Road Empire](https://www.crazygames.com/game/toll-road-empire) | 点斜道上的收费亭，横扫多条车道。 | 车辆和价牌按各自的透视位置响应。每条队伍依次起步，批量放行也保留车距，手指滑到草地不会触发收费。 |
| [Wildheart Valley](http://127.0.0.1:8125/wildheart-valley.html) | [Animal Warfare](https://www.crazygames.com/game/animal-warfare) | 试着合并再撤回，开战后看准金色提示点 Guard。 | 扑击到达才扣血，治疗星抵达才回血。格挡持续 0.64 秒，减伤 80%，从按下起 3.2 秒后再次可用。点敌人可调整集火。 |
| [Vault Vortex](http://127.0.0.1:8125/vault-vortex.html) | [Hoard Sweeper](https://www.crazygames.com/game/hoard-sweeper) | 穿过宝石堆，装入不同颜色后点 Sort。 | 路线只标出当前段容量内可吸入的宝石，按接触顺序预留仓位。分拣选择匹配箱子的短路线，落箱时箱体回弹。点别处可随时接手。 |
| [Spin Harbor](http://127.0.0.1:8125/spin-harbor.html) | [Table Tennis World Tour](https://www.crazygames.com/game/table-tennis-world-tour) | 抛球后回拉试短发，观察擦网进台重发。跟随落点，向前推或侧擦回球。 | 击球窗口随来球深度和旋转移动。竖屏拍面放大，可观察球落台、到达拍面和出球方向的关系。 |
| [Riviera Tennis](http://127.0.0.1:8125/riviera-padel.html) | [London Padel Club](https://www.crazygames.com/game/london-padel-club) | 开球前选 Tennis 或 Padel。红土场上试一次发球出界，再发进金色发球区。 | 红土采用单打边线、二发和抢七轮换。板式网球保留落地后借玻璃回弹的救球方式。 |
| [Sugar Shatter](http://127.0.0.1:8125/sugar-shatter.html) | [Blade Clicker](https://www.crazygames.com/game/blade-clicker) | 长按蓄满六格，直接划开，碎裂时再点一下。 | 裂痕从接触点向外扩散。耳朵等凸起也可命中，轮廓外不算。碎裂过渡会保留下一次点击，也能按住继续。 |
| [Nitro Skyline](http://127.0.0.1:8125/nitro-skyline.html) | [Stunt Race](https://www.crazygames.com/game/stunt-race-rec) | 起跳前轻点翻滚，腾空时用另一指加速。 | 提前约 0.22 秒可预输入翻滚，空中过车不会因换道误判地面接触。对手遇障也会损失速度，落地保留胎迹。 |
| [Tempest Tails](http://127.0.0.1:8125/tempest-tails.html) | [Salt & Sulfur](https://www.crazygames.com/game/salt-sulfur) | 点左下角海图，选一颗星或点港口返航。 | 看海图时暂停航行，选定目的地后绕岛行驶。掌舵时另一指可以操作齐射，按键上轻微滑动不会改航向。 |
| [Petal Press](http://127.0.0.1:8125/petal-press.html) | [Stamp & Peel](https://www.crazygames.com/game/stamp-peel) | 把木章拖到纸上停稳，再横拖样张对比。 | 木章停稳后下压，预览逐渐吃墨。松手实印，移出纸面可取消。划过样张能对照两层图案，揭带从边角按方向拉开。 |
| [Finfolk Bay](http://127.0.0.1:8125/finfolk-bay.html) | [Fishing Empire](https://www.crazygames.com/game/fishing-empire-ino) | 抛竿入水，长按控深，另一指按 Reel 收线。 | 控深时仍能左右引鱼，收线时鱼的拖拽会传到竿尖。渔获离水后还要落入船筐，才计入收入。 |
| [Feather Flight](http://127.0.0.1:8125/feather-flight.html) | [RALLYX Badminton](https://www.crazygames.com/game/rallyx-badminton) | 先选 7 或 21 分，试高远发球和短发球，点对面半场选落点，金圈抢跳杀。 | 竖屏扩大球场、人物和可读的落点范围。深角接球时收肘，拍面跟随触球点。吊球、扣杀的击球反馈不同，保留自动跑位辅助。 |
| [Nova Encore](http://127.0.0.1:8125/nova-encore.html) | [K-pop Idol: Dress Up](https://www.crazygames.com/game/k-pop-idol-dress-up) | 在换装区开启 Music，按要求搭配，再跟着伴奏点三轨。 | 五章各有和声进行，伴奏和音符共用演出时钟，暂停不走拍。剩余音符不够时，保护和自动命中不会扣掉库存。 |
| [Mesa Moto](http://127.0.0.1:8125/mesa-moto.html) | [Full Send Moto!](https://www.crazygames.com/game/full-send-moto-adw) | 按住 Gas 越坡，在空中改变前后倾角。 | 预估按当前操作继续时，两轮何时碰到坡面。调整姿态会改变落地提示，红色代表风险。使用二维悬挂模型。 |

## 共用交互

- 首次按下时先创建音频上下文，再处理本次操作。切割、画线、划扫和配对取用浏览器保留的中间移动点。触屏与高刷新率屏幕在下一帧绘制输入反馈，游戏计时仍按模拟步长推进。

- 直接点章节圆点切换，星数决定圆环填充比例。通关时根据该章真实存档点亮十个节点，重复过关不多计。小屏优先保留结算操作区。
- 道具长按预览，成功使用才有激活动画。聚焦、环绕、浮升、疾速四类动效结合道具自身的三音动机和每款游戏的曲调。关闭音效时道具提示音也静音。支持振动的浏览器可在设置中自行开启触感，默认关闭。
- 在新档完成印章首关，三星后 150 金币变成 180。完整看完本地演示视频后变成 280，三个库存从 3、3、3 变成 4、4、4。中断视频不另发奖励。演示没有广告收入。
- 浏览器实测与程序回归分开统计。胜负结算多尺寸检查使用固定结果，真实游玩另有首关及部分回合。尚缺真机性能、外部用户可玩性、实际广告填充与留存数据。
