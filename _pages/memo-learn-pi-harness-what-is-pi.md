---
layout: single
title: "深入浅出认识 Pi"
permalink: /memo/learn/pi-harness/what-is-pi/
author_profile: true
date: 2026-12-03
reading_minutes: 18
description: "从一个 agent harness 真正要解决的四个问题出发，拆开 Pi 的分层结构、对话循环、会话树和扩展体系，最后给出一条读源码的路线。"
---

<style>
  .pi-crumb { font-size: .82rem; color: #6b7c85; margin: 0 0 1.4rem; }
  .pi-crumb a { color: #2f6f7e; text-decoration: none; }
  .pi-crumb a:hover { text-decoration: underline; }
  .pi-lead { font-size: 1.02rem; line-height: 1.9; color: #3d4b53; border-left: 3px solid #277c78; padding-left: 1rem; margin: 0 0 1.8rem; }
  .pi-toc { border: 1px solid #dce4e8; border-radius: 6px; padding: 1rem 1.3rem; margin: 0 0 2rem; background: #f7fafb; }
  .pi-toc p { margin: 0 0 .5rem; font-weight: 600; color: #275e6d; font-size: .9rem; letter-spacing: .02em; }
  .pi-toc ol { margin: 0; padding-left: 1.2rem; font-size: .9rem; line-height: 1.9; }
  .pi-toc a { color: #35545f; text-decoration: none; }
  .pi-toc a:hover { color: #277c78; text-decoration: underline; }
  .pi-note { border-left: 3px solid #b98a2f; background: #fdf8ee; padding: .85rem 1.1rem; margin: 1.5rem 0; font-size: .92rem; line-height: 1.85; color: #4a4232; }
  .pi-figure { margin: 2rem 0; }
  .pi-figure figcaption { font-size: .82rem; color: #6b7c85; text-align: center; margin-top: .6rem; }
  .pi-figure svg { display: block; width: 100%; height: auto; border: 1px solid #dce4e8; border-radius: 6px; background: #fff; }
  .page__content table { font-size: .9rem; }
  .page__content table th { background: #f0f5f7; }
  .pi-end { margin-top: 2.5rem; padding-top: 1.2rem; border-top: 1px solid #dce4e8; font-size: .85rem; color: #6b7c85; }
</style>

<p class="pi-crumb"><a href="/memo/">Memo</a> / <a href="/memo/learn/">学习栏</a> / <a href="/memo/learn/pi-harness/">智能体-Harness（Pi）</a></p>

<p class="pi-lead">第一次打开 Pi 的仓库，很容易被吓到：十几个包、二十多万行代码、几百个测试文件。但把它的结构摊开看，核心其实只有一个循环和一棵树——循环负责"问模型、跑工具"，树负责"记住发生过什么"。其余的一切，都是在给这两件事加可替换的零件。</p>

<div class="pi-toc">
<p>本文目录</p>
<ol>
  <li><a href="#problem">先把问题拆开</a></li>
  <li><a href="#layers">四层结构：谁依赖谁</a></li>
  <li><a href="#loop">一次对话的完整旅程</a></li>
  <li><a href="#tree">会话不是聊天记录，是一棵树</a></li>
  <li><a href="#extend">工具、技能与扩展</a></li>
  <li><a href="#lines">两条产品线</a></li>
  <li><a href="#start">上手：十分钟跑起来</a></li>
  <li><a href="#read">读源码的路线</a></li>
  <li><a href="#who">它适合谁</a></li>
</ol>
</div>

## 一、先把问题拆开 {#problem}

不管界面上叫什么名字，一个编码 agent 在后台反复做的只有四件事：

1. **拼上下文**：把系统提示、历史消息、工具定义、技能说明组织成一次模型请求；
2. **要回复**：向某个模型发请求，流式接收文本和工具调用；
3. **跑工具**：读文件、改代码、执行命令，把结果写回对话；
4. **存过程**：记录刚才发生了什么，以便下一轮、下一次会话、甚至崩溃恢复后还能接上。

绝大多数产品把这四件事焊死在一个进程里，彼此之间靠内部对象直接调用。这样做短期最快，代价是任何一处想换——换个模型厂商、换个存储、换个界面——都要动全身。

Pi 的选择是把它们拆成互相不认识的包，只留两个公共底座。这就是理解整个项目的起点。

<div class="pi-note"><strong>一句话定义：</strong>Pi 是一个"最小、可扩展的 agent harness"（智能体骨架）。它不预设你的工作流，而是提供零件和装配方式，让你按自己的习惯拼。</div>

## 二、四层结构：谁依赖谁 {#layers}

仓库是一个 npm workspaces 单仓库，根目录 `package.json` 里写死了构建顺序，这个顺序本身就是依赖图：

<figure class="pi-figure">
<svg viewBox="0 0 680 470" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">
<title>Pi 的四层结构</title>
<desc>应用层、运行时层、能力接入层、基础设施层，上层依赖下层。</desc>
<defs>
<marker id="ar1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
<path d="M2 1L8 5L2 9" fill="none" stroke="#7d8f98" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</marker>
</defs>
<rect x="40" y="24" width="600" height="88" rx="14" fill="#eef4f6" stroke="#8fb3bd" stroke-width="0.5"/>
<text x="56" y="44" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#4a6b76">应用层</text>
<rect x="56" y="54" width="274" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="193" y="70" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi（coding-agent）</text>
<text x="193" y="87" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">命令行产品，四种运行模式</text>
<rect x="350" y="54" width="274" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="487" y="70" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">p2 / p3 / p4</text>
<text x="487" y="87" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">自托管服务端，实验性质</text>
<line x1="340" y1="112" x2="340" y2="134" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar1)"/>
<rect x="40" y="140" width="600" height="88" rx="14" fill="#eef4f6" stroke="#8fb3bd" stroke-width="0.5"/>
<text x="56" y="160" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#4a6b76">运行时层</text>
<rect x="56" y="170" width="274" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="193" y="186" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-agent-core</text>
<text x="193" y="203" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">循环、工具、事件流</text>
<rect x="350" y="170" width="274" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="487" y="186" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-durable</text>
<text x="487" y="203" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">先落盘再输出，可续跑</text>
<line x1="340" y1="228" x2="340" y2="250" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar1)"/>
<rect x="40" y="256" width="600" height="88" rx="14" fill="#eef4f6" stroke="#8fb3bd" stroke-width="0.5"/>
<text x="56" y="276" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#4a6b76">能力接入层</text>
<rect x="56" y="286" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="122" y="302" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-ai</text>
<text x="122" y="319" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">模型统一接口</text>
<rect x="201" y="286" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="267" y="302" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-mcp</text>
<text x="267" y="319" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">外部工具协议</text>
<rect x="346" y="286" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="412" y="302" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-codemode</text>
<text x="412" y="319" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">脚本沙箱</text>
<rect x="491" y="286" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="557" y="302" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-env</text>
<text x="557" y="319" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">远程执行</text>
<line x1="340" y1="344" x2="340" y2="366" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar1)"/>
<rect x="40" y="372" width="600" height="88" rx="14" fill="#eef4f6" stroke="#8fb3bd" stroke-width="0.5"/>
<text x="56" y="392" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#4a6b76">基础设施层（无内部依赖）</text>
<rect x="56" y="402" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="122" y="418" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-schema</text>
<text x="122" y="435" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">参数校验</text>
<rect x="201" y="402" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="267" y="418" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-telemetry</text>
<text x="267" y="435" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">遥测契约</text>
<rect x="346" y="402" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="412" y="418" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">pi-tui</text>
<text x="412" y="435" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">终端渲染</text>
<rect x="491" y="402" width="133" height="44" rx="7" fill="#d3e5e9" stroke="#37738a" stroke-width="0.5"/>
<text x="557" y="418" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">chord</text>
<text x="557" y="435" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">跨进程对象</text>
</svg>
<figcaption>图 1　Pi 的四层结构。箭头指向被依赖方，同层之间互不依赖。</figcaption>
</figure>

**基础设施层**是整个仓库里唯一"什么都不知道"的部分。`pi-schema` 是一个自己实现的 JSON Schema 构建器与校验器：不用 `eval`，把 schema 编译成普通闭包，所以在严格的内容安全策略下也能跑，体积压缩后只有 8.5 KB。`pi-telemetry` 只定义契约和内存实现，不带任何导出器、不依赖某个后端。`pi-tui` 是终端框架，靠差分渲染只重绘变化的行。`chord` 最重，是一个跨进程对象运行时，支持插件热重载，服务端应用都建在它上面。

**能力接入层**解决"外面世界怎么接进来"。`pi-ai` 把模型接入拆成两个正交的维度：`providers/` 负责厂牌、模型目录和认证，`api/` 负责协议适配（Anthropic Messages、OpenAI Completions/Responses、Google、Bedrock、Mistral 等）。所以接一个新厂牌，通常只需要写一个 provider 描述文件，复用已有的协议实现。`pi-mcp` 是一个不依赖官方 SDK 的 MCP 客户端，支持 stdio、Streamable HTTP 和测试用内存传输。`pi-codemode` 在 QuickJS（编译成 WebAssembly）里跑模型写的 JavaScript，脚本里唯一的能力是调用注入的工具——关键是**嵌套的工具调用不会进入模型上下文**，只有脚本的返回值会返回，这是省 token 的核心技巧。`pi-env` 让工具跑在另一台机器上：远端放一个 Rust daemon，本地通过 SSH 驱动。

**运行时层**回答"一次对话怎么推进"，这是下一节的主题。

**应用层**是你真正会碰到的两个东西：`pi` 命令，以及一套自托管的服务端（p2 是明确标注将废弃的原型，p3 是无界面的重写，p4 是目标 API 的干净实现）。

## 三、一次对话的完整旅程 {#loop}

`pi-agent-core` 只有十几个文件，核心是两个：`agent-loop.ts` 里的循环，和 `agent.ts` 里的状态机。循环做的事可以用一张图说完：

<figure class="pi-figure">
<svg viewBox="0 0 680 210" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">
<title>一次对话的四个阶段</title>
<desc>组装请求、模型响应、执行工具、写入会话，再由工具结果触发下一轮。</desc>
<defs>
<marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
<path d="M2 1L8 5L2 9" fill="none" stroke="#7d8f98" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</marker>
</defs>
<rect x="40" y="46" width="132" height="58" rx="7" fill="#e3eef1" stroke="#37738a" stroke-width="0.5"/>
<text x="106" y="67" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">组装请求</text>
<text x="106" y="86" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">提示＋分支历史</text>
<line x1="172" y1="75" x2="196" y2="75" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar2)"/>
<rect x="196" y="46" width="132" height="58" rx="7" fill="#e3eef1" stroke="#37738a" stroke-width="0.5"/>
<text x="262" y="67" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">模型响应</text>
<text x="262" y="86" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">文本＋工具调用</text>
<line x1="328" y1="75" x2="352" y2="75" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar2)"/>
<rect x="352" y="46" width="132" height="58" rx="7" fill="#e3eef1" stroke="#37738a" stroke-width="0.5"/>
<text x="418" y="67" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">执行工具</text>
<text x="418" y="86" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">默认并行</text>
<line x1="484" y1="75" x2="508" y2="75" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar2)"/>
<rect x="508" y="46" width="132" height="58" rx="7" fill="#e3eef1" stroke="#37738a" stroke-width="0.5"/>
<text x="574" y="67" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="13" font-weight="500" fill="#1d4551" text-anchor="middle" dominant-baseline="central">写入会话</text>
<text x="574" y="86" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#37738a" text-anchor="middle" dominant-baseline="central">树上一个节点</text>
<path d="M574 104 V146 H106 V110" fill="none" stroke="#7d8f98" stroke-width="1.5" marker-end="url(#ar2)"/>
<text x="340" y="166" font-family="-apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif" font-size="12" fill="#5a6b73" text-anchor="middle" dominant-baseline="central">有工具结果、插话或排队消息时进入下一轮，否则结束</text>
</svg>
<figcaption>图 2　一个 turn 的四个阶段。循环的退出条件只有两种：模型不再调工具，且没有新消息进来。</figcaption>
</figure>

一次 `prompt()` 调用产生的事件序列大致是这样（省略了流式增量）：

```text
agent_start
└─ turn_start
   ├─ message_start / message_end        用户消息
   ├─ message_start                      助手消息开始
   ├─ message_update × N                 流式文本增量
   ├─ message_end                        助手消息完成
   ├─ tool_execution_start               工具开始
   ├─ tool_execution_end                 工具结束
   ├─ message_start / message_end        工具结果消息
   └─ turn_end
└─ turn_start                             下一轮
...
agent_end
```

这套事件流是整个项目的接口契约：终端界面靠它渲染，JSON 模式靠它输出 JSONL，RPC 模式靠它转发给外部进程，扩展靠它插入自己的逻辑。**界面和内核之间只有事件，没有别的东西。**

有几个细节值得单独说，因为它们体现了设计取舍：

**工具默认并行执行。** 模型一次返回多个工具调用时，Pi 先顺序做参数校验和拦截检查，然后并发执行允许的工具，谁先完成就先发谁的完成事件。但写回会话的工具结果消息仍按模型输出的原顺序排列——这样模型看到的顺序是稳定的，不会因为执行快慢而错乱。如果某个工具声明了 `executionMode: "sequential"`，整批都会退化成串行。

**"插话"和"排队"是两件事。** `steer()` 是在工具还在跑的时候插进去，让模型改变方向；`followUp()` 是等这一轮彻底干完再补一句。两者的检查时机不同，前者在每轮结束前检查，后者只在没有工具调用、也没有插话时才检查。

**消息类型和模型消息是分开的。** 内核里流转的是 `AgentMessage`，可以包含界面专用的消息（通知、分割线、自定义卡片）；真正发给模型前，由 `convertToLlm` 过滤并转换成模型只认的三种角色。这个"翻译层"是扩展能往对话里塞自定义内容的前提。

**四个钩子可以改变一切。** `beforeToolCall` 能拦截工具（比如禁掉 bash）、`afterToolCall` 能改写结果、`prepareRequest` 能在每次请求前重建上下文、`finishTurn` 能决定这一轮之后是继续还是结束。这些钩子不是给内核用的，是给你用的。

## 四、会话不是聊天记录，是一棵树 {#tree}

大多数工具的会话是一条线：消息一条接一条，想改前面某句话，只能重开一个会话。Pi 的做法不一样——会话存成 JSONL，每条记录带 `id` 和 `parentId`，整体是一棵**树**。

```jsonl
{"type":"session","version":3,"id":"...","timestamp":"2026-12-03T02:10:00Z"}
{"type":"message","id":"a1b2c3d4","parentId":null,"role":"user","content":"..."}
{"type":"message","id":"e5f6a7b8","parentId":"a1b2c3d4","role":"assistant","content":"..."}
{"type":"message","id":"c9d0e1f2","parentId":"e5f6a7b8","role":"user","content":"换个思路"}
{"type":"message","id":"a3b4c5d6","parentId":"e5f6a7b8","role":"user","content":"先解释一下"}
```

上面这段里，`c9d0e1f2` 和 `a3b4c5d6` 是同一个父节点的两个孩子——也就是两条分支。当前停在哪个节点，哪条路径就是"活动分支"，模型下一次请求只看到这条路径上的历史。

这个设计带来几个直接的好处：

- **分支是免费的。** 想回到三轮之前换个问法，不需要撤销、不需要重放，从那个节点继续就是一条新分支，原分支原样保留。
- **压缩不破坏历史。** 上下文快满时，Pi 不是删消息，而是插入一条摘要记录，后续请求用它替换掉更早的消息。原文还在树里，随时可以回看。
- **fork 和 clone 只是复制。** 把一个会话的某段历史复制进新文件，就成了独立的新会话。

代价是：会话文件不能像日志一样简单地"追加一行"，必须维护父子关系；而且读会话的人（包括你自己）得理解这是一棵树，不是一份流水账。这是我在 Pi 里觉得最值得抄的一个设计。

## 五、工具、技能与扩展 {#extend}

Pi 自带八个工具：读文件、写文件、改文件、bash、PowerShell、grep、find、ls。不多，够用。真正决定它能力边界的是扩展体系。

**扩展是加载进同一个进程的 TypeScript 模块。** 一个工厂函数拿到 `pi` 对象，可以注册工具、命令、快捷键、命令行参数、模型供应商、MCP 服务器，也可以订阅事件。事件覆盖面很宽，从会话生命周期（`session_start`、`session_before_compact`、`session_tree`）到上下文改写（`context`）、供应商请求前后（`before_provider_request`、`after_provider_response`）、每一轮的开始结束（`turn_start`、`turn_end`）。

**技能是"按需加载的说明书"。** 系统提示里只放技能的名字和一句话描述，模型觉得需要时才去读完整内容。这样既省上下文，又不会让提示词膨胀成一本手册。

**提示模板是编辑器的快捷键。** 输入一段模板名，展开成一段预先写好的话。

这三样加上主题，可以打包成"Pi 包"，通过 npm 或 git 分发——相当于给 agent 装应用。

<div class="pi-note"><strong>必须知道的一点：</strong>Pi 没有内置的权限系统。它不限制文件系统、进程、网络和凭据访问，扩展也在同一个进程里以同样的权限运行。项目文档写得很直白：需要边界就上容器。官方给了三种方案——把工具调用路由进本地 Linux 微虚拟机、整进程跑进 Docker、或者跑进策略控制的沙箱。这不是遗漏，是有意的取舍：权限系统会拖慢每一次工具调用，而 Pi 假设你清楚自己在什么环境里跑它。</div>

## 六、两条产品线 {#lines}

仓库里其实有两条并行的实现，共用 `pi-ai`，但目标完全不同。

| | CLI 路线 | 服务端路线 |
|---|---|---|
| 核心包 | `pi-agent-core` + `coding-agent` | `chord` + `durable` |
| 会话存储 | JSONL 文件，一会话一文件 | 存储层（SQLite / IndexedDB / 内存），先提交再展示 |
| 进程模型 | 单进程 | 服务端 + 每会话一个 worker |
| 崩溃恢复 | 从最后一个完整条目继续 | 按事务恢复，未完成的模型请求算一次失败尝试并重试 |
| 界面 | 终端 / stdout / stdin | 浏览器页面 + 终端 surface |
| 成熟度 | 稳定发布 | 实验性质，API 随时变 |

CLI 路线追求"打开就能用、改起来简单"；服务端路线追求"多人、多会话、可热重载、崩了能续"。后者建立在 `chord` 之上：对象有契约、有 facet、有引用，插件可以在运行时替换而不重启进程。

如果你只是想用，忽略服务端那条线；如果你想理解"agent 怎么变成产品"，那条线更有意思。

## 七、上手：十分钟跑起来 {#start}

需要 Node.js 22.19 或更高版本。

```bash
curl -fsSL https://pi.dev/install.sh | sh
cd /path/to/your/project
pi
```

进去以后先 `/login`，接一个订阅或 API key，然后直接说你要做什么。第一次用建议先让它读一个文件、改一处小地方，观察它怎么调工具、怎么解释自己的判断。

除了交互模式，还有三种用法值得知道：

```bash
pi -p "总结这个仓库的构建流程"        # 打印模式，跑完输出结果
pi --mode json "..."                  # 事件以 JSONL 输出，方便接管道
pi --mode rpc                         # stdin/stdout 上的 JSONL 命令协议
```

再进一步是 SDK，在自己的 TypeScript 程序里创建会话：

```ts
import { createAgentSession } from "@earendil-works/pi-coding-agent";

const { session } = await createAgentSession({ /* cwd, model, tools... */ });
await session.prompt("把 tests 目录下失败的用例修好");
```

## 八、读源码的路线 {#read}

如果你只想读一部分，按这个顺序最省力：

1. `packages/agent/src/agent-loop.ts`（约 950 行）——先看循环怎么跑，事件怎么发；
2. `packages/agent/src/agent.ts`（约 620 行）——再看状态、队列、钩子怎么包在循环外面；
3. `packages/coding-agent/src/main.ts`——命令行入口，看参数怎么变成运行时；
4. `packages/coding-agent/src/core/agent-session.ts`（约 4600 行，别一次读完）——四个界面共用的核心，挑 `prompt`、`compact`、`setModel` 几个方法看；
5. `packages/coding-agent/src/core/session-manager.ts`——树结构怎么落盘；
6. `packages/coding-agent/src/core/extensions/types.ts`——扩展能干什么，看接口签名最快。

另外强烈建议读根目录的 `AGENTS.md`。它不是给用户看的文档，是这个仓库的开发规约：禁止用 `in` 区分联合类型、禁止用序列化结果做比较、禁止内联 `import`、依赖变更按代码变更评审……读它能明白作者在意什么，也解释了为什么代码长这样。

## 九、它适合谁 {#who}

**适合**：想搞清楚 agent 内部到底怎么运转的人；需要把 agent 嵌进自己系统、又不愿被某个厂商绑死的人；想把工作流改成自己习惯的样子、并且愿意写一点 TypeScript 的人。

**不太适合**：想要开箱即用的完整产品的人（Pi 故意不做子智能体、不做计划模式，这些留给你自己装）；需要开箱即用的权限隔离的人（要自己上容器）；完全不想碰代码的人。

<div class="pi-end">本文基于 Pi 仓库 v1.7.0 的源码整理。文中提到的包名、目录和行数以该版本为准；项目迭代较快，读之前建议先看一眼当前版本的 `README.md` 和 `AGENTS.md`。</div>
