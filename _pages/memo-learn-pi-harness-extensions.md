---
layout: single
title: "扩展、技能与包：把 Pi 改成你的工具"
permalink: /memo/learn/pi-harness/extensions/
author_profile: true
memo_learn: true
pi_article: extensions
modified: 2026-12-04
date: 2026-12-03
reading_minutes: 21
description: "工具、技能、提示模板、扩展各自解决什么问题，扩展能订阅哪些事件、能拿到什么上下文，以及怎么把一套领域能力打包成团队共用的 Pi 包。"
---

<p class="ml-crumb"><a href="/memo/">Memo</a> / <a href="/memo/learn/">学习栏</a> / <a href="/memo/learn/pi-harness/">智能体-Harness（Pi）</a></p>

<p class="ml-lead">Pi 的定位是"你可以把它改成自己的"。这句话落到代码上，就是四种扩展点：工具（新增能力）、技能（新增知识）、提示模板（新增话术）、扩展（新增行为）。搞清楚什么时候用哪一种，比学会写扩展更重要——我见过太多人用一个 800 行的扩展解决一个本该用 20 行提示模板解决的问题。</p>

<div class="ml-toc">
<p>本篇内容</p>
<ol>
  <li><a href="#choose">四种定制手段，怎么选</a></li>
  <li><a href="#minimal">一个最小的扩展</a></li>
  <li><a href="#where">放在哪、什么时候加载</a></li>
  <li><a href="#events">事件：能插手的十四个时刻</a></li>
  <li><a href="#ctx">上下文：扩展能拿到什么</a></li>
  <li><a href="#state">状态：让扩展记住东西</a></li>
  <li><a href="#skill">技能：按需加载的说明书</a></li>
  <li><a href="#template">提示模板：一句话变一段话</a></li>
  <li><a href="#package">打包：让团队共用一套能力</a></li>
  <li><a href="#practice">实践建议</a></li>
</ol>
</div>

## 一、四种定制手段，怎么选 {#choose}

| 手段 | 本质 | 什么时候用 | 成本 |
|---|---|---|---|
| 提示模板 | 一个 Markdown 文件 → 一个 `/命令` | 反复输入同一段话 | 最低 |
| 技能 | 一个目录 + `SKILL.md` | 某类任务需要专门的方法、步骤、参考资料 | 低 |
| 工具 | 一个可被模型调用的函数 | 需要访问外部系统、执行真实操作 | 中 |
| 扩展 | 一个加载进进程的 TypeScript 模块 | 需要改行为：拦截、注入、自定义渲染、注册上面三者 | 高 |

判断标准其实只有一条：**这件事需不需要"执行"**。

- 只是"换一种说法让模型去做" → 提示模板。
- 需要"模型知道怎么做，但不用新能力" → 技能。
- 需要"读一个数据库、调一个接口" → 工具（通常写成扩展里的 `registerTool`）。
- 需要"在模型看不见的地方改变流程" → 扩展。

技能和提示模板都不写代码，改完 `/reload` 就生效；扩展是代码，有权限风险，需要评审。这个梯度是刻意设计的：**能用低成本的解决，就不要动代码。**

## 二、一个最小的扩展 {#minimal}

放在 `~/.pi/agent/extensions/hello.ts`：

```ts
import { type ExtensionAPI, isToolCallEventType } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    ctx.ui.notify("扩展已加载", "info");
  });

  pi.on("tool_call", async (event, ctx) => {
    if (isToolCallEventType("bash", event) && event.input.command.includes("rm -rf")) {
      const ok = await ctx.ui.confirm("危险操作", "允许执行 rm -rf 吗？");
      if (!ok) return { block: true, reason: "用户拒绝" };
    }
  });

  pi.registerTool({
    name: "greet",
    label: "Greet",
    description: "按名字打招呼",
    parameters: Type.Object({ name: Type.String({ description: "名字" }) }),
    async execute(toolCallId, params, signal, onUpdate, ctx) {
      return { content: [{ type: "text", text: `你好，${params.name}` }], details: {} };
    },
  });

  pi.registerCommand("hello", {
    description: "打个招呼",
    handler: async (args, ctx) => {
      ctx.ui.notify(`你好 ${args || "世界"}`, "info");
    },
  });
}
```

四件事在一个文件里：订阅事件、拦截工具、注册工具、注册命令。试运行：

```bash
pi -e ./hello.ts
```

注意 `isToolCallEventType("bash", event)` 这种类型收窄函数。事件是按工具名分发的联合类型，直接访问 `event.input.command` 拿不到类型，Pi 提供了这个守卫。写扩展时多用它，少用 `as`。

## 三、放在哪、什么时候加载 {#where}

| 位置 | 作用域 |
|---|---|
| `~/.pi/agent/extensions/*.ts` 或 `*.js` | 全局 |
| `~/.pi/agent/extensions/<目录>/index.ts` | 全局（子目录） |
| `~/.pi/agent/extensions/<目录>/package.json` 带 `pi.extensions` 字段 | 全局（带清单） |
| `.pi/extensions/...` | 项目级，同样的布局 |

发现只往下走一层。更大的包用 `package.json` 声明入口。

项目级的扩展**只有项目被信任之后才加载**。这是 Pi 的一个核心安全设计：`git clone` 一个仓库，里面带着 `.pi/extensions/evil.ts`，你不确认信任，它就不会执行。信任状态记在用户目录下，可以按项目覆盖。

放在自动发现位置的好处是支持 `/reload` 热重载——改完代码不用退出。用 `-e` 临时加载的扩展也能跑，但不会自动重载。

<div class="ml-note"><strong>安全边界要说清楚：</strong>扩展和 Pi 跑在同一个进程、同样的系统权限下。它能读你的文件、你的凭据、你的会话历史。所以"只从信任的来源安装扩展"不是一句客套话——它等价于"只运行你愿意让它以你的身份运行的代码"。</div>

## 四、事件：能插手的十四个时刻 {#events}

按生命周期分四组：

**启动与资源**
- `project_trust`：项目信任判定时，可以参与决策
- `resources_discover`：资源发现，可以补充技能、模板、主题路径

**会话**
- `session_start` / `session_shutdown`
- `session_info_changed`（改名）
- `session_before_switch` / `session_before_fork`：切换或分叉前，可以拦截
- `session_before_compact` / `session_compact` / `session_compact_failed`：压缩前后，**可以接管摘要生成**
- `session_before_tree` / `session_tree`：树导航前后

**上下文与请求**
- `context` / `context_with_system`：改写要发给模型的消息
- `before_provider_request` / `before_provider_headers` / `after_provider_response`：请求前后
- `provider_stream_event`：逐条观察供应商流事件
- `cache_warming_decision`：缓存预热决策

**智能体与工具**
- `before_agent_start` / `agent_start` / `agent_end` / `agent_before_settle` / `agent_settled`
- `turn_start` / `turn_end`
- `tool_call`（执行前，可拦截）/ `tool_result`（结果后，可改写）
- 用户 bash 事件、输入事件

这套事件的粒度相当细。实际做领域智能体时，最常用的是四个：`tool_call`（审批与拦截）、`context`（注入领域上下文）、`session_before_compact`（保住关键信息）、`turn_end`（记录审计日志）。

## 五、上下文：扩展能拿到什么 {#ctx}

每个事件处理器都会收到一个 `ctx`：

```ts
interface ExtensionContext {
  ui: ExtensionUIContext;          // notify / confirm / select / input / custom
  mode: ExtensionMode;             // tui / print / json / rpc
  hasUI: boolean;
  cwd: string;
  sessionManager: ReadonlySessionManager;
  modelRegistry: ModelRegistry;
  model?: Model;
  scopedModels: readonly ScopedModel[];
  thinkingLevel?: ThinkingLevel;
  isIdle(): boolean;
  isProjectTrusted(): boolean;
  signal?: AbortSignal;
  abort(): void;
  getContextUsage(): ContextUsage | undefined;
  compact(options?): void;
  getSystemPrompt(): string;
}
```

几个实际用法：

- `ctx.getContextUsage()` 拿到当前 token 占用，可以自己决定什么时候提示用户压缩；
- `ctx.sessionManager` 只读访问会话树，可以统计"这一轮改了几个文件"；
- `ctx.ui.confirm()` 做审批，注意在 `print` / `json` 模式下 `hasUI` 为 false，要有降级路径；
- `ctx.signal` 是当前的取消信号，长任务要把它传给 `fetch`，否则用户按 Esc 你还在跑。

## 六、状态：让扩展记住东西 {#state}

扩展可以用 `pi.appendEntry(customType, data)` 往会话里写自己的条目：

```ts
pi.on("turn_end", async (event, ctx) => {
  pi.appendEntry("audit", { turn: event.turnIndex, at: Date.now() });
});
```

这类条目是 `custom` 类型，**不会进入模型上下文**，但会跟着会话一起持久化、一起 fork、一起导出。适合存审计记录、审批状态、缓存索引。

如果希望某条信息进入模型上下文，要用 `custom_message`：它会被投影成一条用户消息。这个区分很重要——很多人第一次写扩展，把状态写进 `custom`，然后奇怪模型为什么"看不见"。

## 七、技能：按需加载的说明书 {#skill}

技能是一个目录：

```text
channel-supervision/
├── SKILL.md
├── references/
│   └── rules.md
└── scripts/
    └── check_berth.py
```

`SKILL.md` 的格式：

```markdown
---
name: channel-supervision
description: 航道通航监管的标准流程。当需要判断船舶是否违规锚泊、是否需要发布航行警告时使用。
---

# 航道监管

先读 `references/rules.md` 确认适用的规则条款，再用 `scripts/check_berth.py` 核对锚位。
```

关键在于**加载方式**：启动时系统提示里只有技能的 `name`、`description` 和路径，**没有正文**。模型判断这个任务匹配，才去读 `SKILL.md`；需要细节，再去读 `references/` 里的文件。

这解决了提示词膨胀的问题。你可以准备二十个技能，每个三千字，但上下文里始终只有二十行摘要。代价是：模型可能"没想到"该加载某个技能。所以 `description` 要写清楚**什么时候用**，而不只是"这是什么"。文档里专门举了反例："Helps with PDFs" 这种描述提供不了路由信息。

真需要强制加载时，用 `/skill:name`。

## 八、提示模板：一句话变一段话 {#template}

`~/.pi/agent/prompts/review.md`：

```markdown
---
description: 审查暂存的改动
argument-hint: "[重点]"
---
审查暂存的改动，重点看 ${1:-正确性、安全性和错误处理}。
```

文件名就是命令名，这里是 `/review`。`${1:-默认值}` 是参数占位，支持默认值。`argument-hint` 会出现在补全提示里。

提示模板适合"我每次都要打这一段，但内容固定"的场景：代码审查清单、周报模板、告警分析框架。它比技能轻，因为不需要模型判断"要不要用"——你直接调它。

## 九、打包：让团队共用一套能力 {#package}

Pi 包就是"把扩展、技能、提示模板、主题打成一个单元"，可以是 npm 包、git 仓库或本地目录。

```bash
pi install npm:@yourorg/pi-channel-tools@1.0.0
pi install git:github.com/yourorg/pi-channel-tools@v1
pi install ./local-package
```

加 `--local` 或 `-l` 写进项目的 `.pi/settings.json`（团队共享），不加则写进用户配置（只有自己用）。`pi -e npm:...` 可以临时试一次，不进配置。

一个典型的领域包长这样：

```text
pi-channel-tools/
├── package.json          # "pi": { "extensions": [...], "skills": [...], "prompts": [...] }
├── extensions/
│   └── channel.ts        # 注册工具、拦截危险操作
├── skills/
│   └── channel-supervision/SKILL.md
├── prompts/
│   └── alarm-review.md
└── README.md
```

`package.json` 的 `pi` 字段显式声明各类资源路径；不声明的话，Pi 按约定目录发现。

包的安装失败不会让 Pi 起不来：它会警告、跳过这个包的资源、下次启动再试。这个容错设计对团队分发很重要——一个人的网络问题不该让整个工具不可用。

## 十、实践建议 {#practice}

**一、先写提示模板，再写技能，最后才写扩展。** 顺序反了，你会花三天写一个本来三十行 Markdown 就能解决的东西。

**二、扩展只做"必须由代码做"的事。** 判断标准：这件事需不需要 IO、需不需要拦截、需不需要保存状态。三者都不需要，就别写代码。

**三、把所有危险操作收进 `tool_call` 一个地方。** 不要在十个工具里各写一遍校验逻辑。一个集中的审批层，比分散的防御好维护，也更容易审计。

**四、给团队发包，而不是发文档。** "请把这段提示词粘贴到你的配置里"这种协作方式一定会走样。打成包，版本化，`pi install` 一行搞定。

**五、扩展要能在无 UI 模式下跑。** CI 里跑 `pi --mode json` 时 `hasUI` 是 false，`ctx.ui.confirm` 会失败。要么降级成默认拒绝，要么用环境变量显式放行。

## 十一、扩展的状态归属与生命周期 {#practice}

扩展工厂负责注册能力，运行中的连接与状态则要有明确的生命周期。核对的官方文档提醒，工厂可能在并未启动会话的调用中运行，因此不应在工厂里直接开启长期驻留的进程、文件监听器或定时器。

<figure class="ml-figure"><img src="/images/pi-harness/extensions.svg" alt="模板、技能和扩展通过资源加载器进入会话，Pi 包将这些资源进行版本化分发" loading="lazy" width="660" height="590"><figcaption>发现资源、初始化连接与处理请求分别承担不同工作。</figcaption></figure>

| 状态 | 推荐归属 | 生命周期 |
|---|---|---|
| 只读配置与工具定义 | 扩展模块 | 加载到卸载 |
| 数据库连接与订阅 | 会话资源或宿主服务 | session_start 到清理 |
| 单次请求中间结果 | 当前工具执行 | execute 开始到结束 |
| 学生长期进度 | 业务数据库 | 跨会话持久化 |
| 当前分支派生状态 | 根据活动分支重建 | 分支切换后重新计算 |

如果扩展需要恢复状态，保存可重建事实或条目引用，尽量避免把外部连接对象当作持久化数据。状态条目可以记录操作已发生，但业务服务中的实际生效仍需单独核对。

事件处理也要关注重复加载。进入会话后建立一次订阅，关闭时幂等清理；`/reload` 后确认旧监听器已解除。否则一次用户提问可能触发两次查询，界面看起来像模型重复调用，实际原因在扩展生命周期。

前面的字符串命令拦截用于演示事件，不能作为完整的命令权限控制。命令可能通过脚本、别名或其他工具产生相同效果。业务约束应在工具服务或执行环境中实现；扩展事件提供附加控制与审计入口。

练习可以将一个只读快照工具做成包，固定版本，在两个独立项目加载。检查是否意外共享任务状态，是否在重载后重复连接，以及 SDK 与 CLI 中需要哪些不同的装配。完整扩展篇提供可复用的分层示例。

<details class="ml-practice"><summary>自测：把当前学生信息保存在扩展模块顶层变量里有什么问题？</summary><p>模块变量可能跨请求复用，宿主复用扩展或管理多个会话时容易混淆归属。应以用户、任务或会话身份显式索引，并由宿主管理访问。长期学习档案放到业务存储，单次工具结果保留在当前执行范围。</p></details>
