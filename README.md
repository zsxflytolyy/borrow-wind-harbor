[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zsxflytolyy/borrow-wind-harbor/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zsxflytolyy/borrow-wind-harbor/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

# 借风回港 · 第六轮候选版

从 game/index.html 离线启动。桌面浏览器需支持 WebGL。WASD 行走，Q 朝向目标，E 操作。风车供电后沿金石路上望潮岭，观察旱獭，沿西径下山进入潮汐洞。保持约六米距离，停步按住 O 观察动物，按 I 查看手记。找到洞内航图后，从西口出来向岸台发报，再去点亮灯塔。观察与查图可以换序。

启动顺序为本地 Three.js、海岛世界、野生动物、岸台巡护和主循环。Three.js 的许可声明保留在原库中。vendor 是赛事提供的构建库。使用 Node 运行 main.ts，指定 MAKEFUN_OUTPUT_DIR 为独立空目录。入口检查脚本依赖、四张截图的尺寸与重复情况，逐文件核对复制前后的摘要，再生成 dossier.json。

截图由无窗口 Edge 运行此候选版采集，使用测试定位和固定时间步。画面为风格化三维，尚未完成人工实机验收。
按 P 查看巡护图，用左右方括号翻页，U 切换全图与近景。白线显示本局足迹，紫点标出观察位置。西径剖面按地表采样，洞内导览按中心线估算到两端的路程。K 返回的洞口以当前所在半区为准。
