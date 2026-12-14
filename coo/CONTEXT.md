# COO 复习网站：背景与进度

在线地址：https://bentootoo.com/coo/ （也可以用 https://bentootoo.github.io/coo/ ）

## 背景

- 课程：**COO = Conception et programmation orientée objet**（FA.TI.CI1.BDD.COPROG），IMT FISA ITR CI1，Java + Python。
- 课程页：https://ecampus.imt.fr/mls/course/view.php?id=780（需要登录）。
- 考试：2026-12-14（周一）。
- 考试形式：老师在 10 月 9 日测试课录屏（0:56–0:58）里亲口说，考试是 **QCM（选择题）**，**不用写代码**，考**概念和原理**，例子可能用 Java 也可能用 Python。老师的 *Exemple QCM*：5 道单选题，每题 4 个选项。课程页没有写是否开卷、能否带 fiche de révision。
- 老师在设计模式那节录屏里说会出「两三道」相关题，并花了约 15 分钟讲 Singleton 的线程安全（推荐 enum 写法）。

## 资料来源

- 课件 PDF（全部 28 个文件）放在本地 `D:\Projets\Study\COO\cours`。课件有版权，**不放进这个公开仓库**。
- 4 节课的录屏放在 `D:\Projets\Study\COO\videos`：01 持久化（JPA/SQLAlchemy）、02 单元测试、03 多线程、04 设计模式。前几节（Fondamentaux、Lambda/Streams、Maven/Gradle、Python vs Java）没有录屏。
- 录屏转写可能有错，和课件冲突时以课件和标准 Java/Python 知识为准。

## 网站结构

| 文件 | 内容 |
|---|---|
| `index.html` | 页面和逻辑：首页 / 章节 / 刷题 / 模拟考 / 进度 |
| `fiches.js` | 10 章中文速记（术语保留法语），含「录屏要点」 |
| `questions.js` | v1：270 题（课件 + Exemple QCM） |
| `questions2.js` | v2：+136 题（读代码题、TP、录屏细节） |
| `questions3.js` | v3：+50 题（JPA 和设计模式两节录屏里老师口头强调的点） |
| `questions4.js` | v4：+49 题（测试和多线程两节录屏里老师口头强调的点） |

题目格式：`{id, c: 章节id, q: 题干, code?: 代码, o: [4 个选项], e: 中文解析}`，**正确答案永远是 `o[0]`**，显示时会打乱顺序。题干和选项用法语（和真实考试一致），关键术语后面用括号加中文注释，例如 « redéfinition (重写 override) »。`id` 是加注释之前题干文字的 hash，已经固定写进题目里，所以之后改题干不会丢失进度；新题可以不写 `id`，会自动用题干 hash。

章节 id：`fond` `inter` `coll` `lambda` `build` `py` `jpa` `test` `thread` `dp`。

## 学习方式

- **章节**：每章先看速记，再刷本章题目，掌握度满格就进入下一章。手机和电脑都能用。
- **智能模式**：答错的题会在 3–4 题后再出现，连续答对后间隔越来越长。连续答对 2 次算「掌握」。
- **Examen blanc**：20 / 30 / 50 题计时，交卷后给出分数和逐题解析。
- **进度**保存在当前浏览器（localStorage）。换设备时，在「Progrès」页点「复制进度码」，再到新设备粘贴并点「导入」。

## 进度

- [x] v1：课件 + Exemple QCM（270 题）
- [x] v2：融合 4 节录屏的总结（406 题）
- [x] v3：JPA 和设计模式两节录屏里老师口头强调的内容（456 题）
- [x] 按章节学习，适配手机和电脑，支持导出/导入进度
- [x] 题干和选项的关键术语加中文括号注释（id 固定，进度保留）
- 错题本按设备分开保存（用户确认不需要跨设备同步）
- [x] v4：测试、多线程两节录屏里老师口头强调的内容（505 题）
