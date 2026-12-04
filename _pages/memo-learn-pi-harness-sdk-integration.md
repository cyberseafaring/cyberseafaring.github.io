---
layout: single
title: "SDK 与 RPC：把 Pi 嵌入自己的应用"
permalink: /memo/learn/pi-harness/sdk-integration/
author_profile: true
memo_learn: true
pi_article: sdk-integration
date: 2026-12-04
reading_minutes: 18
description: "从接入方式、事件归约、会话隔离、并发和取消出发，设计一个可嵌入网页与 Godot 的 Pi 宿主。"
---

<p class="ml-crumb"><a href="/memo/learn/pi-harness/">Pi Harness</a> / SDK 与 RPC</p>
<p class="ml-lead">开发自己的智能体应用，需要接管输入、运行状态和结果展示。Pi 提供的模型循环可以复用，应用仍要负责会话归属、请求关联、并发策略和业务工具。本篇沿一次用户请求说明这些边界，并给出可以逐步实现的宿主结构。</p>

<div class="ml-toc"><p>本文目录</p><ol><li><a href="#transport">选择接入方式</a></li><li><a href="#sdk">最小 SDK 宿主</a></li><li><a href="#events">流式事件与完成判定</a></li><li><a href="#lifecycle">并发、取消与资源生命周期</a></li><li><a href="#gateway">把宿主接到应用网关</a></li><li><a href="#resources">资源与工具的显式配置</a></li><li><a href="#practice">练习与自测</a></li></ol></div>

## 一、先决定进程边界 {#transport}

Pi 的四种 CLI 模式共用运行机制，但输入输出和进程寿命不同。SDK 则直接创建进程内对象。选型先看谁拥有服务进程，以及需要多强的双向控制。

| 方式 | 输入输出 | 生命周期 | 适合的任务 |
|---|---|---|---|
| Print | 一次输入、最终文本 | 调用后退出 | 脚本生成一份说明 |
| JSON | 一次输入、JSONL 事件 | 本轮结束后退出 | 批处理时保留工具与模型事件 |
| RPC | JSONL 命令、响应、事件 | 长驻子进程 | Python、Rust 等宿主控制 Pi |
| TypeScript SDK | 对象调用与事件订阅 | 宿主管理 | Node.js 服务、自定义网页后端 |

JSON 模式负责输出结构化事件，模型最后回答仍可能是普通文本。RPC 的命令响应用于确认接收；最终完成要根据运行事件另行判断。用子进程时，stdout 只承载协议记录，诊断信息写到 stderr，解析器须保留跨读取块的半行缓冲。

<figure class="ml-figure"><img src="/images/pi-harness/sdk-integration.svg" alt="客户端通过会话网关进入 AgentSession，工具服务负责业务能力，事件转换器更新客户端状态" loading="lazy" width="660" height="590"><figcaption>应用网关拥有用户身份与请求，Pi 会话拥有模型交互过程。</figcaption></figure>

## 二、最小 SDK 宿主 {#sdk}

下面的例子参照本专题核对的 SDK 文档，使用内存会话并关闭工具，先单独验证模型请求和流式文本。它使用当前已经配置的模型与凭证；运行前先在 Pi 中完成模型配置。SDK 包需安装在脚本所在项目中，TypeScript 执行方式由项目自己的构建工具决定。

```ts
import { createAgentSession, SessionManager } from "@earendil-works/pi-coding-agent";

const { session } = await createAgentSession({
  cwd: process.cwd(),
  sessionManager: SessionManager.inMemory(),
  noTools: true,
});

const unsubscribe = session.subscribe((event) => {
  if (
    event.type === "message_update" &&
    event.assistantMessageEvent.type === "text_delta"
  ) {
    process.stdout.write(event.assistantMessageEvent.delta);
  }
});

try {
  await session.prompt("用三句话解释工具调用的完整过程。");
  console.log("\n最终答案：", session.getLastAssistantText());
} finally {
  unsubscribe();
  session.dispose();
}
```

这个最小例子解决了四件事：明确工作目录、明确历史是否落盘、在开始请求前订阅事件、在退出时释放会话。它仍会使用标准资源发现机制。若业务需要完全自主管理上下文与扩展，应通过 `resourceLoader` 提供明确资源，不能把 `noTools` 当作资源隔离开关。

内存会话适合一次性实验。需要跨天继续学习时，应配置持久化的 SessionManager，并在应用数据库中保存用户、学习任务与会话标识的映射。修改 `session.agent.state.messages` 无法替代会话管理器中的权威历史。

## 三、把事件当成一个有状态的输入流 {#events}

流式界面通常有临时文本与完成消息两个版本。临时版本适合快速展示；完成消息用于校正、保存与恢复。客户端可以维护下面四类状态：

| 状态 | 来源 | 处理方式 |
|---|---|---|
| 当前消息草稿 | `message_update` 中的 delta | 按消息身份追加片段 |
| 已完成消息 | `message_end` | 用完整消息替换草稿 |
| 工具执行状态 | 工具开始、更新与结束事件 | 按工具调用 ID 更新 |
| 本次运行状态 | `agent_settled` 等会话事件 | 结束忙碌态并记录最终结果 |

`agent_end` 是一次低层运行结束。会话层可能继续自动重试、压缩恢复或处理排队消息。因此宿主在等待本轮自动工作全部结束时，应关注 `agent_settled`。状态结束与任务成功也要分别保存：一次失败的请求同样可以到达稳定的结束状态。

如果服务端使用 SDK，普通调用可等待 `session.prompt()` 返回，再读取最终文本。订阅事件用于展示和审计。若使用 RPC，则继续消费事件直到协议定义的完成状态；不能把收到 `prompt` 命令响应视为答案已经生成。

事件转发到浏览器时，建议加入自己的信封字段：

```json
{
  "requestId": "req-001",
  "sessionId": "study-001",
  "sequence": 18,
  "type": "tool_finished",
  "payload": {
    "toolCallId": "call-003",
    "status": "ok"
  }
}
```

这是应用层协议示例。`sequence` 由网关统一递增，方便客户端检测缺口和去重。重连时先取服务端快照，再从已确认序号继续读事件。业务请求 ID 与工具调用 ID 的范围不同，两者同时保留更容易排查问题。

## 四、并发、取消和清理是宿主的责任 {#lifecycle}

同一会话存在可变上下文。两个请求同时写入同一会话，必须规定顺序和语义。初期实现一个会话一条队列：第二个请求等待第一个结束；需要交互干预时，再区分 steering 与 follow-up。

Steering 在当前 assistant 回合及其工具调用之后进入；follow-up 等当前运行处理完待办后进入。它们适合不同交互，不能共用一个含糊的追加按钮。当前 SDK 对运行中的 `prompt()` 要求明确队列行为；同时发起的请求也可能在前置处理期间发生竞争。

| 情况 | 建议处理 |
|---|---|
| 学生补充一句背景 | 进入当前会话的明确队列策略 |
| 学生要求停止 | 调用 `abort()`，等待会话空闲 |
| 浏览器暂时断线 | 根据业务策略决定继续运行或取消，避免自动等同于用户放弃 |
| 工具正在访问服务 | 将 signal 传入请求，设置真实 IO 超时 |
| 切换会话或工作目录 | 解除旧订阅，绑定新会话的事件 |

取消会话不会自动撤销已经完成的业务操作。对于修改仿真或提交任务的工具，须在业务端记录动作 ID、执行状态与结果。用户再次点击时，应查询已有动作，而不是简单重跑。

关闭时先停止接收新输入，再终止或等待在途任务，随后关闭工具连接与事件订阅，最后释放会话。SDK 文档中 `dispose()` 会中止活动工作、移除监听等；宿主自建的连接池和队列仍由宿主关闭。

## 五、网关怎样组织数据 {#gateway}

对于已有 FastAPI 后端与 Godot 前端的项目，可以让 FastAPI 管理用户、课程与仿真任务，另起一个 Node.js 进程托管 SDK。两者通过本机受控接口通信。也可以先由 Python 启动 Pi RPC 子进程，减少一层服务。选哪一种，主要看是否需要直接复用 TypeScript 扩展与 SDK 类型。

至少保存四种身份：用户 ID、学习任务 ID、Pi 会话 ID、单次请求 ID。一个任务可能产生多轮问答，也可能产生重试；这些记录需要能够回溯到同一个场景与状态快照。

网关每次输入都应先检查：用户能否访问该任务、目标会话是否属于该用户、当前是否允许新请求、快照版本是否仍然有效。把这些检查放在调用模型之前，既便于定位错误，也避免模型替宿主猜测身份和权限。

## 六、工具和资源都要显式装配 {#resources}

CLI 的资源环境与 SDK 宿主并不完全相同。核对的 SDK 文档明确指出，SDK 会话不会像 CLI 一样自动加载 codemode、tool_search 与 MCP 的内置扩展；需要时通过资源加载器的扩展工厂接入，并按文档启用相关工具。MCP 连接依赖扩展绑定的生命周期。

建议在宿主启动日志中记录工具名称、扩展版本、模型 ID 和配置摘要。领域助教先接入状态快照、规则检索与轨迹读取等窄接口。等输入输出契约稳定后，再增加代码编排工具，避免过早扩大调试范围。

## 七、练习与自测 {#practice}

在自己的宿主里连续完成三次实验：一次正常文本回答，一次用户中止，一次模型或工具失败。为每次保存请求 ID、事件序列和最后状态，然后检查前端是否出现持续转圈、重复文本或已结束后再次追加结果。

<details class="ml-practice"><summary>自测：收到 agent_end 后，可以立即解锁输入框吗？</summary><p>需要按宿主的输入策略决定。若界面要求等待本轮自动恢复和排队工作全部结束，应使用会话层的 settled 语义。若允许用户在忙碌时继续输入，输入框可以保持可用，但必须明确新输入是排队、steering 还是 follow-up。无论哪种策略，都要分别显示运行是否结束和任务是否成功。</p></details>

可检查的交付物是一份事件轨迹与一张客户端状态转换表。随后阅读本地模型篇验证端点，再将状态快照和教学工具装入宿主。
