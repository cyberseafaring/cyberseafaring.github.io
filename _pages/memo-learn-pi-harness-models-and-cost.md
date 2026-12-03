---
layout: single
title: "模型接入、成本与可靠性"
permalink: /memo/learn/pi-harness/models-and-cost/
author_profile: true
memo_learn: true
date: 2026-12-03
reading_minutes: 15
description: "pi-ai 怎么把四十多家供应商收进一个接口：厂牌与协议的双维度、认证的四种来源、思考等级、提示缓存的读写与预热、用量记账，以及失败重试和上下文溢出的恢复顺序。"
---

<p class="ml-crumb"><a href="/memo/">Memo</a> / <a href="/memo/learn/">学习栏</a> / <a href="/memo/learn/pi-harness/">智能体-Harness（Pi）</a></p>

<p class="ml-lead">同一个模型，有的接口按 token 计费，有的按次；有的支持提示缓存，有的不支持；有的思考等级是开关，有的是预算。这些差异如果散落在业务代码里，换一次供应商就是一次重构。Pi 把它们收进了一个包——`pi-ai`。这一篇讲它的抽象边界，以及怎么把成本真正管住。</p>

<div class="ml-toc">
<p>本篇内容</p>
<ol>
  <li><a href="#two-axes">两个维度：厂牌与协议</a></li>
  <li><a href="#auth">认证的四种来源</a></li>
  <li><a href="#catalog">模型目录与虚拟模型</a></li>
  <li><a href="#thinking">思考等级：七档与预算</a></li>
  <li><a href="#cache">提示缓存：读、写、预热</a></li>
  <li><a href="#usage">用量与成本怎么算</a></li>
  <li><a href="#recover">失败、重试与溢出恢复</a></li>
  <li><a href="#strategy">多模型策略</a></li>
  <li><a href="#cost">成本控制的五条经验</a></li>
</ol>
</div>

## 一、两个维度：厂牌与协议 {#two-axes}

很多人以为"接入一个大模型"就是写一个适配器，其实里面有两件不同的事：

- **厂牌**（provider）：这家公司叫什么、有哪些模型、怎么认证、限流规则、计价方式；
- **协议**（api）：请求长什么样、消息怎么序列化、工具调用怎么表达、流式事件怎么分片。

Pi 把它们拆成两个目录：`providers/` 里是几十个厂牌描述（OpenAI、Anthropic、Google、Bedrock、Mistral、Groq、xAI、DeepSeek、Moonshot、通义、智谱、小米、OpenRouter、Cloudflare 网关等），`api/` 里是三十多个协议实现（Anthropic Messages、OpenAI Completions、OpenAI Responses、Google Generative AI、Google Vertex、Bedrock Converse、Mistral Conversations、OpenRouter 等）。

拆开的好处是**组合**：新接一个厂牌，如果它兼容 OpenAI 协议，你只需要写一个 provider 文件，指向已有的 `openai-completions` 适配器，不用碰协议代码。反过来，某个厂牌出了新协议（比如 Responses API），你写一个新适配器，所有用这个协议的厂牌一起受益。

代价是多了一层间接。所以 `api/` 下每个适配器都有一个 `.lazy.ts` 版本——真正用到时才加载，避免启动时把所有供应商 SDK 都拉起来。这个细节对 CLI 的启动速度影响很大。

## 二、认证的四种来源 {#auth}

按优先级大致是：

1. **运行时覆盖**：`--api-key`，或者 SDK 里 `setRuntimeApiKey()`。只对本次进程有效。
2. **凭证存储**：`~/.pi/agent/` 下的凭据文件，`/login` 之后写进去的 OAuth token 或 API key。
3. **环境变量**：`OPENAI_API_KEY`、`ANTHROPIC_API_KEY` 这类约定名。
4. **订阅登录**：OAuth 流程，比如 ChatGPT Plus/Pro 通过 Codex 接口、Vertex 通过服务账号。

命令行侧有一套独立的认证子命令，适合脚本和 CI：

```bash
pi auth check --provider anthropic          # 是否可用
pi auth check --model claude-sonnet-4-6 --json
pi auth login anthropic                     # 交互式登录
pi auth logout anthropic
```

`check` 的退出码是有意义的：0 表示就绪，1 表示未就绪（缺凭据），2 表示无效（凭据过期或错误）。CI 里直接用它做前置检查，比解析文本可靠。

OAuth 的 token 会过期，所以 Pi 的取 key 是**每次请求动态解析**的，不是一个启动时读一次就固定的字符串。这也是 `getApiKey` 作为回调存在的原因：刷新逻辑藏在里面，调用方不用管。

## 三、模型目录与虚拟模型 {#catalog}

模型清单不是硬编码在代码里的，而是从一份目录定义生成的：

```text
packages/ai/catalog/        → 定义（人改这里）
packages/ai/src/models.generated.ts  → 生成物（禁止手改）
```

每个模型条目包含：上下文窗口、最大输出、支持的输入类型（文本/图像）、是否支持工具调用、思考等级映射、计价（输入/输出/缓存读/缓存写）。

运行时还会从 pi.dev 拉一份更新的目录覆盖本地——这样新模型上线不用等发版。Nix 构建是离线的，所以它固定一个目录版本，运行时再叠加。

**虚拟模型**是这层的一个实用特性：你可以在某个真实模型上固定一组参数，起个名字，当成一个新模型用。

```ts
pi.registerVirtualModel({
  provider: "anthropic",
  id: "claude-fast-review",
  base: "claude-haiku-4-5",
  options: { thinkingLevel: "low", maxTokens: 2048 },
});
```

这样"审查用的小模型"和"重构用的大模型"就是两个明确的名字，切换模型不用记参数组合，评测时也有稳定的对象。

## 四、思考等级：七档与预算 {#thinking}

Pi 把推理强度抽象成七档：

```text
off · minimal · low · medium · high · xhigh · max
```

不同供应商的表达方式差别很大：有的是一个 `reasoning_effort` 枚举，有的是 `budget_tokens` 数字，有的干脆没有。`pi-ai` 负责映射：

- 枚举型供应商，直接映射到对应档位；
- 预算型供应商，用 `thinkingBudgets` 把档位换算成 token 预算（默认 minimal 128、low 512、medium 1024、high 2048，可覆盖）；
- 不支持的档位会被 `clampThinkingLevel` 收敛到最近的可用值，而不是报错。

这个"收敛而不是报错"的选择很实际：你写了一份配置，换了个模型，不应该因为不支持 `xhigh` 就整个跑不起来。

实践上，思考等级是最容易被忽视的成本杠杆。一个"读文件、改一行"的任务用 `high`，等于花钱让模型反复推演一件显然的事。反过来，架构决策用 `low`，你会得到看起来很确定、实际没想清楚的方案。

## 五、提示缓存：读、写、预热 {#cache}

长会话里，上下文的前半段几乎不变。供应商的提示缓存能把这段的重复计算省掉，价格通常是正常输入的十分之一到二十分之一。

Pi 在用量里把缓存拆成两项：`cacheRead` 和 `cacheWrite`。这很重要——缓存**写**通常比普通输入贵，缓存**读**才便宜。所以"缓存命中率高"不等于"省钱"，要看读写比例。

针对这一点，Pi 有一个不太常见的功能：**缓存预热**（cache warming）。它的逻辑是：一轮对话结束后，如果你预计很快还会继续（比如用户在读输出），就提前发一个只读请求把缓存"续上"，避免它过期后下一次请求要重新写缓存。

是否值得预热，是有判断的：

- 缓存有 TTL，过期就白费；
- 预热本身要花一次请求的钱；
- 只有当"预计节省 > 最小收益阈值"时才做。

代码里对应的常量就是这几个：`CACHE_WARMING_MAX_AGE_MS`、`CACHE_WARMING_MAX_IDLE_AGE_MS`、`CACHE_WARMING_MINIMUM_EXPECTED_SAVINGS`。而且这个决策是**可插拔**的：扩展能订阅 `cache_warming_decision`，按自己的业务规则否决或调整。比如夜间批处理场景，用户不会马上回来，就该关掉预热。

预热产生的用量单独记成 `kind: "cache_warm"` 的条目，不会混进正常对话的成本里——这样你复盘时能分清"用户花的"和"系统花的"。

## 六、用量与成本怎么算 {#usage}

每次模型调用返回的用量包含四项：输入、输出、缓存读、缓存写。会话里每次调用都会写一条 `usage` 条目（或挂在助手消息上），可以累加成会话总量。

成本按模型目录里的四档单价乘出来：

```text
cost = input × price.input
     + output × price.output
     + cacheRead × price.cacheRead
     + cacheWrite × price.cacheWrite
```

看起来简单，但有两个坑：

**一、压缩也算钱。** 摘要是一次完整的模型调用，输入是被摘要的那段对话。一次压缩可能顶得上十轮正常对话。所以"上下文快满了才压"比"提前压"贵——因为要摘要的内容更多。

**二、思考 token 算输出。** 推理型模型的思考过程按输出计费，而它往往比正文长好几倍。这也是为什么思考等级直接决定账单。

Pi 的界面会把当前会话的用量和成本显示出来，`/cost` 之类的统计脚本也在仓库里（`scripts/cost.ts`）。做领域应用时，我建议把用量条目单独导出来做看板，按"任务类型 × 模型 × 思考等级"切片——你会发现成本几乎总是集中在少数几类任务上。

## 七、失败、重试与溢出恢复 {#recover}

网络抖动、限流、供应商 5xx，这些是常态。Pi 的重试是有策略的：

- 只对**可重试**的错误重试（`isRetryableAssistantError`）；
- 退避延迟由 `retryDelayMs` 计算，有上限；
- 重试次数和延迟可在设置里配置（`ProviderRetrySettings` / `RetrySettings`）。

更麻烦的是**上下文溢出**。它不是一个"错误"，而是请求被拒绝或者被截断。Pi 的处理顺序值得记住：

```text
1. 保存这一轮助手回复（哪怕它是失败的）
2. 发 turn_end / agent_end 事件（让界面和扩展知道发生了什么）
3. 追加 context_edit，把失败的那次尝试标记为省略
4. 跑 session_before_compact，成功后追加一条 compaction
5. 以一次全新的运行重试
```

注意第 1 步和第 3 步的组合：**先记录，再省略**。失败的那次尝试在文件里还在，导出、账单、审计都看得到，只是模型下次看不到它。如果压缩失败或被取消，省略标记保留，但不追加压缩，也不自动重试——不会陷入"压缩失败→重试→又溢出"的死循环。

还有一条：如果模型返回 `stopReason: "length"` 但带着工具调用，那些工具调用会被补成失败结果，然后走正常的调度，而不是硬结束。这个处理避免了"半个工具调用"造成的状态不一致。

## 八、多模型策略 {#strategy}

Pi 支持"作用域模型"：用 `--models` 或设置里的 `enabledModels` 限定这次会话能用哪些模型，`/scoped-models` 可以看当前集合，`Ctrl+P` 之类可以循环切换。

实际工作中我常用的组合是三个：

| 角色 | 选型思路 | 思考等级 |
|---|---|---|
| 主力 | 综合能力最强、工具调用稳 | medium |
| 快审 | 便宜、延迟低，用来做第一轮筛选 | low |
| 攻坚 | 上下文最长、推理最强，只在卡住时用 | high |

关键不是"用最好的模型"，而是**让便宜模型承担大部分 token**。一个典型的分工：快审模型读代码、定位相关文件、给出候选方案；主力模型做实际修改；攻坚模型只处理主力也搞不定的部分。

Pi 在恢复会话时如果找不到原来的模型，会提示"Could not restore model x/y. Using a/b."并回退到可用模型。这个提示不要忽略——它意味着你的历史上下文是用另一个模型的窗口和计价跑的，成本估算会偏。

## 九、成本控制的五条经验 {#cost}

**一、先量再省。** 把用量条目导出来，按任务分类。多数人以为成本在"长对话"，实际往往在"反复读同一个大文件"和"高思考等级跑简单任务"。

**二、把大文件读成摘要。** 让模型读一个 5000 行的文件，比让它 grep 出 20 行相关代码贵两个数量级。工具设计上就该支持"先搜后读"。

**三、压缩要主动。** 别等自动压缩，那时代价最高。任务告一段落就 `/compact`，并告诉它保留什么。

**四、思考等级按任务分级。** 在扩展里根据工具名或任务类型动态调整，比全局设一个值合理得多。

**五、缓存要养。** 稳定的系统提示、稳定的工具集、稳定的技能描述，都是缓存友好的。频繁改动提示词前缀，等于每次都在付缓存写的钱。

<p class="ml-end">下一篇是应用篇：把前面所有机制拼成一个能用的领域智能体——以航道监管和船舶辅助航行为例，讲工具面怎么划、知识怎么放、控制层怎么设、怎么评估，以及一条可执行的落地路线。</p>

<p class="ml-back"><a href="/memo/learn/pi-harness/">← 返回专题</a></p>
