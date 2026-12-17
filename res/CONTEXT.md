# Architecture de réseaux 复习网站：背景与进度

在线地址：https://bentootoo.com/res/ （也可以用 https://bentootoo.github.io/res/ ）

## 背景

- 课程：**Architecture de réseaux / protocoles**（ITR29，IMT FISA ITR CI1），ecampus 课程 id 797（需要登录）。
- 考试不是 QCM：要写真正的答案（子网/VLSM 表、路由表、IPv6、解释题、案例分析）。允许带**一张 A4 fiche de révision**，信息可以很紧凑。
- 录屏里老师说过：配置题会附命令清单，原理和解释题没有；大概率不能用计算器；写了两个 `::` 的 IPv6 地址要答「impossible」；解释要写出精确理由。
- 往年题：Moodle 最后一节的 SUJET 2025（老师合并了两份往年题）。卷面没写时长、分值和允许的资料。

## 资料来源

- 课件、往年题 PDF、Packet Tracer 文件和录屏都在本地 `D:\Projets\Study\Reseaux`（cours/、videos/、transcripts/）。课件 PDF 不放进这个公开仓库；往年题的 9 张原卷图在 `img/`（用户同意公开）。
- 录屏转写用的是 Whisper small，准确度一般；和课件冲突时以课件为准。

## 网站结构

| 文件 | 内容 |
|---|---|
| `index.html` | 页面和逻辑：★ 必做（58 项，约 3 小时）/ 章节 / QCM / 计算 / 写作 / 模拟考 / Fiche A4 / 进度 |
| `fiches.js` | 10 章中文速记（术语保留法语） |
| `questions.js` | 147 道 QCM（含 25 道 [Sujet 2025]） |
| `exos.js` | 随机计算题生成器和写作题 |
| `annale.js` | SUJET 2025 的 12 道写作题：中文思路 + 法语标准答卷 |
| `a4.js`、`fiche_A4.html`、`fiche_A4.pdf` | 一张 A4 正反面的 fiche |

进度存在浏览器的 localStorage 里，每台设备分开。
