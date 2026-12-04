---
layout: single
title: "durable：崩溃恢复与多会话服务端"
permalink: /memo/learn/pi-harness/durable-runtime/
author_profile: true
memo_learn: true
pi_article: durable-runtime
modified: 2026-12-04
date: 2026-12-03
reading_minutes: 22
description: "从「先落盘再展示」这一条承诺出发，拆开 Pi 的第二条路线：提交协议、五种存储后端、resume 到底恢复什么、幂等提交、任务与睡眠、唤醒机制，以及什么时候你才真的需要它。"
---

<p class="ml-crumb"><a href="/memo/">Memo</a> / <a href="/memo/learn/">学习栏</a> / <a href="/memo/learn/pi-harness/">智能体-Harness（Pi）</a></p>

<p class="ml-lead">前六篇讲的都是 CLI 那条线：一个进程、一个会话文件、一个用户。但 agent 一旦变成产品——多人、多会话、跑在服务器上、可能被重启——CLI 的假设就全塌了。`pi-durable` 是同一个仓库里的第二条路线，它只多做了一件事，但这一件事改变了整个架构：<strong>先把结果写进存储，再让任何人看见。</strong></p>

<div class="ml-toc">
<p>本篇内容</p>
<ol>
  <li><a href="#why">CLI 的假设在哪里断掉</a></li>
  <li><a href="#promise">一条承诺：先落盘，再展示</a></li>
  <li><a href="#commit">提交协议：batches 与回执</a></li>
  <li><a href="#storage">五种存储，怎么选</a></li>
  <li><a href="#resume">resume 到底恢复什么</a></li>
  <li><a href="#idempotent">幂等：requestId 与 submission</a></li>
  <li><a href="#tasks">任务与睡眠：phase 会重跑</a></li>
  <li><a href="#wake">唤醒：定时器还是宿主</a></li>
  <li><a href="#identity">会话身份与模型亲和</a></li>
  <li><a href="#when">什么时候该上 durable</a></li>
</ol>
</div>

## 一、CLI 的假设在哪里断掉 {#why}

`coding-agent` 的会话是一棵 JSONL 树，写入是追加一行。这套设计在单进程、单用户、本地磁盘的前提下近乎完美：便宜、可读、可以直接 `git diff`。

但它隐含了三个假设：

**假设一：进程不会中途死。** 追加一行的窗口极短，死在里面最多丢最后一行。可如果一轮对话里有十几次工具调用、两次模型请求，中途死掉时"半完成的轮次"该怎么算？CLI 的答案是"下次从最后一个完整条目继续"，剩下的半轮就丢了。

**假设二：只有一个写者。** 两个进程同时写一个 JSONL 会互相踩。CLI 不处理，因为它假设你只开一个终端。

**假设三：等待是廉价的。** 任务要等 30 分钟后再跑？在 CLI 里就是一个 `setTimeout`，进程活着就等，进程死了就算了。

服务端把这三条全打破了：进程会被重启、会有多个 worker、会有"明天早上提醒我"这种跨天的任务。`durable` 就是为了在这三个假设不成立时仍然正确。

## 二、一条承诺：先落盘，再展示 {#promise}

README 的第一句话是核心：

> Conversations, model turns, tool calls, and your own state are committed to storage before anything is shown.

翻译过来：**任何你看到的东西，都已经被持久化了。**

这句话的推论比听起来狠。它意味着：

- 界面上出现的每一条消息，都已经在存储里；
- 如果进程在"写完存储、还没渲染"之间死掉，重启后消息还在，只是当时没显示；
- 如果进程在"渲染了、还没写存储"之间死掉——这种情况不存在，因为顺序不允许。

这跟大多数应用的默认做法相反。常规做法是"先在内存里更新、异步落盘"，追求响应快；代价是崩溃时会丢一截，而且内存和磁盘可能不一致。

Pi 选了另一条：**接受一点延迟，换取"内存里永远没有未落盘的状态"**。这也解释了为什么它的 `commit` 协议要设计成"回执"形式——下面就说。

## 三、提交协议：batches 与回执 {#commit}

存储接口的核心方法是：

```ts
commit(batches, receive, context): Promise<{ stored: number; refused?: ... }>
```

三个参数各有讲究：

**`batches`**：一批要写的数据，按顺序排列。每一批是**一个原子提交**，有自己的序号（seq），并且要在前面批次留下的状态上做校验。存储实现要尽量用少的往返把它们写完。

**`receive(index, seq)`**：**持久化回执**。存储确认某一批真的落盘之后，同步调用它。注意是"同步"、"按顺序"、"每一批一次"。Session 收到回执后才把这一批发布出去——所以内存和任何视图都**永远不会看到半截日志**。

**`context`**：取消、遥测、调用值，跟仓库其他部分一致。

失败语义也很明确：

- 某一批被自己的校验拒绝（全局 ID 冲突、文档动作非法、复制解析失败）→ 停止，之前的批次保留，它和之后的都不写；
- 结果未知（连接断了、语句失败、`COMMIT` 失败）→ **抛错**，而不是猜"大概成功了"。

`receive` 里不允许调用任何存储方法，也不允许抛异常。这两条限制是为了保证回执本身不会引入新的失败路径。

<div class="ml-note ml-note--info"><strong>为什么不用"写完再返回成功"这么简单的模型：</strong>因为写和发布之间需要一个明确的边界。如果存储直接改内存，崩溃恢复时你无法区分"内存里有但没落盘"和"落盘了但没通知"。回执把这两件事切开：存储只管持久化，Session 只管在收到回执后发布。</div>

## 四、五种存储，怎么选 {#storage}

| 后端 | 导入 | 适用 |
|---|---|---|
| 内存 | `MemoryStorage` | 测试、演示，不持久化 |
| IndexedDB | `IndexedDbStorage.open(name)` | 纯浏览器 |
| SQLite | `openNodeSqliteStorage(file)` | **服务端默认选择** |
| JSONL | `openNodeJsonlStorage(dir)` | 需要人眼可读、可 diff 的目录 |
| Durable Object SQLite | `openDurableObjectSqliteStorage(ctx.storage)` | Cloudflare，提交即存储事务 |

几个实际会影响你的细节：

**SQLite 用 WAL + `synchronous = NORMAL`。** 含义是：进程崩溃不丢提交，但**断电或宿主机故障可能丢最新的一笔**。这是个刻意的取舍——`FULL` 每次提交都 fsync，慢一个数量级；`NORMAL` 在"进程崩"这个最常见的场景下是安全的。如果你的场景连断电都不能丢，要么换 `FULL`，要么在业务层做补偿。

**JSONL 会把整个历史读进内存。** 好处是打开快、可以 `grep`、可以直接看；坏处是内存随历史线性增长。README 明确写了：长期运行的 agent 用 SQLite。

**JSONL 的打开是写操作。** 它会截断撕裂的行、清理未确认的附属记录。所以**查看另一个进程正在写的目录，必须用 `readOnly: true`**，否则你会在别人追加的时候动它的文件。只读打开不写任何东西，跳过同样的记录，`commit()` 直接抛 `JsonlStorageReadOnlyError`。

**一个存储同时只有一个写者。** 没有跨进程锁。这是硬约束，不是建议。多个 worker 要写同一份数据，就得走"一个 owner + 其他人只读"，或者干脆一个会话一个存储。

**SQLite 支持表前缀。** 和别人共用一个库时传 `{ prefix: "pi_" }`，表名和索引名都会被加上前缀。改前缀不会迁移已有数据——这是"知道就行"的坑。

## 五、resume 到底恢复什么 {#resume}

```ts
const harness = await Harness.open(await openNodeSqliteStorage("./session.sqlite"), { models, registry }, context);
const root = await harness.root(context);   // 还是上次那个 root
harness.resume();                            // 继续上次没跑完的
```

`resume()` 启动任务调度器。被崩溃或关闭打断的工作保持 `pending` 状态，恢复后从那里接着跑。

**"接着跑"的粒度是 phase，不是语句。** 这是理解 durable 的关键，下一节展开。

如果这个进程只是"看"，不该恢复任何东西，就用 `readOnly: true` 打开 Harness：打开不恢复、所有写入和 `resume()` 都抛 `ReadOnlySession`。注意这个选项只管 Harness，**不管之前打开的存储**——JSONL 存储要单独用 `{ readOnly: true }` 打开（因为它打开时会修文件），SQLite 不用（文件锁会保护它）。

## 六、幂等：requestId 与 submission {#idempotent}

服务端一定会遇到"客户端重试"。用户点了发送，网络超时，客户端又发一次——如果不处理，就是两条一模一样的消息。

Pi 的做法是提交时带一个 `requestId`：

```ts
const submission = await root.submit({ type: "input", content: "你好", requestId: "greeting-1" }, context);
// 重启之后，同一个 requestId 找到同一个 submission
const again = await root.submit({ type: "input", content: "你好", requestId: "greeting-1" }, context);
// again.id === submission.id
```

`harness.submission(id)` 可以按 ID 重新拿到一个提交，用来在重启后继续等它。

这个设计的好处是：**幂等性由存储保证，不由调用方保证**。客户端可以放心重试，服务端不用维护"最近处理过哪些请求"的缓存。

## 七、任务与睡眠：phase 会重跑 {#tasks}

`durable` 里最反直觉、也最重要的一条规则是：

> 一个 phase 在重启后会从**开头**重跑。

所以任何"等待"都不能写成 `await sleep(30 * 60 * 1000)`——那样重启后这半小时白等，而且 phase 会从头再等一次。

正确的写法是把等待变成**存储里的一个状态**：

```ts
const Reminder = defineTask<{ text: string; at: number }, { phase: "wait" } | { phase: "deliver" }, null>({
  name: "app.reminder",
  version: 1,
  initial: () => ({ phase: "wait" }),
  phases: {
    // 睡眠被存储后，这个 phase 就结束了；任务不再持有调用
    wait: (task, runtime, context) => runtime.sleepUntil(task.input.at, { phase: "deliver" }, context),
    deliver: async (task, runtime, context) => {
      await notify(task.input.text);
      await runtime.commit(() => ({ status: "terminal", outcome: { status: "completed", result: null } }), context);
    },
  },
  abort: (_task, runtime, context) =>
    runtime.commit(() => ({ status: "terminal", outcome: { status: "aborted" } }), context),
});
```

要点：

- `runtime.sleepUntil(时间, 下一阶段状态, context)` 把"睡到什么时候"写进存储，然后这个 phase 就结束了；
- 任务在睡眠期间**不持有任何调用**，进程可以退出；
- 醒来后从 `deliver` 这个 phase 的开头跑；
- 所以"醒来之后要做的事"必须放在**下一个 phase**，它需要的数据放在 checkpoint 里。

配套的工程约束：

- 定时器通过 `setTimer` 注入（默认 `setTimeout`），时间通过 `now` 注入（默认 `Date.now`）。这样测试可以跑假时钟，不用真的等。
- 睡眠的截止时间是用 `now` 存下来的，所以**打开同一份存储的所有进程必须用同一个时钟**。跨机器共享存储时，这条会咬人。
- `runtime.commit()` 返回 `{ status: "sleeping", until, checkpoint }` 表示"提交里包含一次睡眠"，可以和其他写入一起提交；带 `signals` 时还能被信号提前唤醒。

## 八、唤醒：定时器还是宿主 {#wake}

两种运行环境，两种唤醒方式。

**常驻进程**（Node 服务器）：Harness 自己 arm 一个定时器，到点恢复睡眠中的任务。代价是只要还有睡眠任务，Node 进程就不能退出——这通常是你想要的。

**可被驱逐的宿主**（Cloudflare Durable Object）：进程随时可能被回收，定时器根本不存在。这时用 `onWake`：

```ts
harness.wake()  // → { active: true, at: 最早睡眠时间 }
```

Harness 不再自己 arm 定时器，而是把"我现在能不能被回收、最早什么时候需要我"告诉宿主；宿主自己维护闹钟，到点调用 `resume()`。

这个抽象很干净：**"什么时候该醒"是业务语义，"怎么被叫醒"是部署环境的事**。同一个任务定义，在两种环境里都能跑。

## 九、会话身份与模型亲和 {#identity}

每个会话有一个持久化的 UUIDv7，存在 `pi.provider` 里，作为 `sessionId` 传给 `pi-ai`。

它用来做两件事：**供应商的提示缓存**和**会话亲和**（同一会话尽量落到同一个后端实例）。关键在于它**跨重试、重置、压缩、换模型都不变**——否则每次压缩都会让缓存失效，成本立刻上去。

例外是：**子会话和 fork 会拿到新身份**。因为它们的内容不同，继续共享缓存没有意义，反而可能污染。

老会话没有这个 ID 的，会在第一次生成或压缩请求前补上并持久化。

## 十、什么时候该上 durable {#when}

我的判断标准是四条，满足任意两条就该考虑：

**一、会话必须跨重启存在。** 用户明天回来接着聊，或者服务器每天重启一次。

**二、一轮可能很长。** 十几分钟、几十次工具调用。中途死掉重来一次的代价用户能感知到。

**三、有"过一会儿再做"的需求。** 定时提醒、延迟重试、等外部系统回调。

**四、多客户端看同一个会话。** 网页、终端、手机同时看，需要一个权威的写者和其他只读视图。

反过来，如果只是"我在自己电脑上写代码"，`coding-agent` 的 JSONL 会话更简单、更透明、更容易调试。**不要为了架构漂亮去上 durable**——它会带来存储选型、迁移、备份、时钟一致性这一整套运维问题。

<div class="ml-note"><strong>需要实测的成本：</strong>提交确认延迟取决于存储、持久化配置、硬件与批处理策略。用实际工具调用频率测量每轮提交耗时和任务总耗时，再决定提交粒度。</div>

## 十一、用故障注入验证恢复边界 {#practice}

持久化对话和外部业务动作之间存在多个故障窗口。即使本地运行时严格按提交协议工作，另一个服务中的动作是否生效，仍取决于双方的接口与回执。恢复设计应先列出中断位置，再规定重启后的核对行为。

<figure class="ml-figure"><img src="/images/pi-harness/durable-runtime.svg" alt="调用意图进入外部服务并记录回执，进程中断后读取日志和查询外部状态，再决定继续或跳过" loading="lazy" width="660" height="590"><figcaption>同一个业务幂等键贯穿提交、状态查询与恢复。</figcaption></figure>

| 故障窗口 | 已知事实 | 恢复时的检查 |
|---|---|---|
| 请求尚未发出 | 只有本地意图 | 按任务状态继续 |
| 服务已接收，回执丢失 | 生效情况待核对 | 以 actionId 查询 |
| 动作生效，日志未提交 | 外部与本地进度不同 | 查询并补记结果 |
| 日志已提交，客户端未收到 | 服务端已有结果 | 重发结果并去重展示 |

运行时的 requestId 解决其覆盖范围内的重复提交，业务服务中的 actionId 解决业务动作去重。把两个身份关联起来，恢复时才能知道应查询哪个动作。所谓只执行一次，需要明确覆盖的系统与故障假设。

对长任务，重放 phase 的代码应尽量把纯计算与外部副作用分开。纯计算可以重跑；外部操作先查已提交状态，必要时使用相同幂等键提交。若服务本身没有查询与去重能力，需要设计补偿或人工核对流程。

实际练习可用模拟业务服务记录收到的 actionId，在四个窗口主动终止进程。每次重启后检查最终业务记录条数、运行时历史和客户端视图是否一致。恢复成功应以这些证据判断，不能仅根据进程重新启动。

核对的 pi-durable README 将该包标记为实验性，API 会随版本变化。准备使用时固定依赖版本，并先建立恢复与迁移测试。这里的故障窗口分析适用于一般持久化智能体设计，具体 API 以安装版本为准。

<details class="ml-practice"><summary>自测：本地日志恢复后，能否直接重发上一条控制指令？</summary><p>先核对外部动作是否已生效。回执丢失可能发生在动作完成之后；重发若没有业务幂等约束，会重复执行。恢复时使用同一个 actionId 查询或提交，并检查当前场景状态是否仍允许该动作。</p></details>
