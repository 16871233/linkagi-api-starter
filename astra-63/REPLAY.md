# 2026-12-12 · 充值查询复现

在本目录执行 `node verify.cjs`，本次环境是 Node.js 24.14.0。无需依赖、账号或网络。脚本仅在本地运行七份已保存的 JavaScript 答案；不会再次请求模型。运行陌生代码前请先阅读源码。

`base/task.txt` 是共同题目，`base/check.cjs` 包含最初的 14 项检查，`base/extra.cjs` 是读完首轮答案后追加的微秒排序用例。`results/62.cjs`、`62-b.cjs`、`62-c.cjs` 是 6.2 三次返回，6.3 同理。`base/repair.txt` 把 `63.cjs` 和具体反例一起交给 6.3，得到 `63-repair.cjs`。没有给 6.2 做反馈轮。

每次都用独立 Codex CLI 临时会话和 medium 推理，要求只返回源码。通过本机配置的第三方接口调用，版本按请求参数记录。每轮重新生成可能得到不同输出。只复核这七份答案时，预期全部通过原先 14 项，三份 6.3 初答在追加题输出 `[102,101]`，另四份输出 `[101,102]`。

可在此目录用 `node base/check.cjs ../results/63.cjs` 或 `node base/extra.cjs ../results/63.cjs` 单独检查一份答案。参数相对于检查脚本所在的 `base` 目录解析。
