---
layout: single
title: "把评估做成流水线"
permalink: /memo/learn/pi-harness/evaluation/
author_profile: true
memo_learn: true
pi_article: evaluation
modified: 2026-12-04
date: 2026-12-03
reading_minutes: 24
description: "agent 的「对不对」不能靠感觉。这一篇把评估拆成三层：用 faux 假供应商把模型变成剧本做确定性回归，用场景集把领域规则变成可执行断言，再用真模型对照测出改动的净收益。附失败定位表和 CI 分层策略。"
---

<p class="ml-crumb"><a href="/memo/">Memo</a> / <a href="/memo/learn/">学习栏</a> / <a href="/memo/learn/pi-harness/">智能体-Harness（Pi）</a></p>

<p class="ml-lead">前七篇讲的是"它怎么工作"。这一篇讲"你怎么知道它工作得对不对"。这件事在 agent 上特别难：输出是自然语言，路径不固定，同样的输入跑两次结果可能不同，接真模型一次回归就是几十美元。Pi 仓库里有两套互补的答案——<strong>用 faux 假供应商把模型变成一段剧本</strong>，和<strong>用 evals 包把真模型的改动变成可配对的对照实验</strong>。前者便宜、确定、能进 PR；后者贵、有噪声、但只有它能回答"这次改动到底有没有变好"。</p>

<div class="ml-toc">
<p>本篇内容</p>
<ol>
  <li><a href="#why">agent 的测试为什么难写</a></li>
  <li><a href="#layers">三层评估：机制、剧本、对照</a></li>
  <li><a href="#faux">faux provider：把模型变成剧本</a></li>
  <li><a href="#first">第一个场景：从一次工具调用开始</a></li>
  <li><a href="#cases">场景集怎么建</a></li>
  <li><a href="#grade">怎么判定对错</a></li>
  <li><a href="#metrics">该看哪些指标</a></li>
  <li><a href="#triage">失败定位：工具、提示词还是模型</a></li>
  <li><a href="#lift">真模型对照与 lift</a></li>
  <li><a href="#ci">接进 CI：分层与配额</a></li>
</ol>
</div>

## 一、agent 的测试为什么难写 {#why}

普通函数是纯的：同样的输入，同样的输出。agent 不是。它至少有三层不确定性叠在一起：

**第一层，模型不确定。** 同样的提示词，两次可能给出不同的措辞，甚至不同的工具调用顺序。温度调成 0 也只是"更稳定"，不是"确定"。

**第二层，路径不确定。** 用户问"这条船有没有违规"，agent 可能先查轨迹再查规则，也可能先查规则再查轨迹。两条路径都对，但断言写法完全不同。

**第三层，环境不确定。** 工具读的是真实数据库、真实文件、真实时间。今天的数据和明天的数据不一样。

大部分团队的应对是"人工点几下看看"，这有三个后果：慢、不可重复、而且**没人敢改提示词**——因为改完不知道会弄坏什么。最后提示词变成祖传代码，谁都不敢碰。

Pi 的思路是把这三层分开处理：**把模型换成剧本，路径就确定了；把环境换成夹具，数据就确定了。** 剩下的那部分不确定性，交给第二套系统去量化，而不是消灭。

## 二、三层评估：机制、剧本、对照 {#layers}

我在做领域 agent 时把评估分成三层，成本和覆盖范围正好相反：

| 层 | 测什么 | 模型 | 成本 | 频率 |
| --- | --- | --- | --- | --- |
| 机制单测 | 工具实现、审批逻辑、会话投影 | 不涉及模型 | 毫秒级 | 每次提交 |
| 剧本场景 | 模型在给定剧本下是否做对事 | faux 假供应商 | 百毫秒级 | 每次 PR |
| 真模型对照 | 提示词/工具描述改动是否真有收益 | 真模型 | 分钟 + 钱 | 合并前 / 夜间 |

三层的关系是**漏斗**，不是替代：机制单测保证"零件没坏"，剧本场景保证"装配没错"，真模型对照保证"设计有效"。

一个常见的错误是跳过中间层，直接用真模型跑端到端。结果是：一次失败你根本不知道是工具算错了、提示词没讲清、还是模型这次抽风。**中间层的存在价值就是把这三者分开。**

<div class="ml-note ml-note--info"><strong>为什么剧本层是最划算的一层：</strong>它不测模型的"聪明程度"，只测"给定这个模型输出，系统做对了吗"。而系统做错的部分——工具参数解析、审批拦截、结果回填、会话写入——恰恰是代码 bug 最集中的地方，也是最该在 PR 里被拦住的地方。真模型跑一百次也定位不到一个字段名写错的 bug，剧本跑一次就报错了。</div>

## 三、faux provider：把模型变成剧本 {#faux}

`pi-ai` 里有一个专门给测试用的供应商，叫 faux。它的思路极简：**你不是要模型输出吗？我按队列把预先写好的回复依次吐给你。**

```ts
import {
  createModels,
  fauxAssistantMessage,
  fauxProvider,
  fauxText,
  fauxThinking,
  fauxToolCall,
} from "@earendil-works/pi-ai";

const faux = fauxProvider();
const models = createModels();
models.setProvider(faux.provider);

const model = faux.getModel();
```

关键在于 `setResponses`：

```ts
faux.setResponses([
  // 第一次请求的回复：想一下，然后调工具
  fauxAssistantMessage(
    [
      fauxThinking("先查这条船最近 30 分钟的轨迹。"),
      fauxToolCall("get_vessel_track", { mmsi: "413000000", minutes: 30 }),
    ],
    { stopReason: "toolUse" },
  ),
  // 第二次请求的回复：给结论
  fauxAssistantMessage([fauxText("该船过去 30 分钟未越过航道边界。")]),
]);
```

四个构造器各管一件事：`fauxAssistantMessage` 拼一条完整的 assistant 消息，`fauxText` / `fauxThinking` / `fauxToolCall` 拼里面的内容块。你不用手填 `usage`、`timestamp`、`stopReason` 这些底层字段，除非要专门测它们。

几条必须知道的语义：

- **队列按"请求开始顺序"消费**，不是按完成顺序。并行工具调用时这一点很重要。
- **`setResponses` 是替换剩余队列**，`appendResponses` 才是追加。测试里通常用前者，因为每个 case 都应该从干净状态开始。
- **队列空了不会挂起，而是返回一条 error 消息**，`errorMessage: "No more faux responses queued"`。这是个好设计：你的断言会看到一条错误消息，而不是超时十分钟。反过来说，**看到这条错误就说明剧本写少了**。
- **用量是估算的**，大约 1 token / 4 字符。需要精确 token 断言时不能靠它。
- **`sessionId` 存在且 `cacheRetention` 不是 `"none"` 时，会模拟缓存读写**。所以"压缩后缓存命中率"这类逻辑也能在剧本里测。
- **默认每个流式块在自己的微任务里发出**，所以流式事件顺序是确定的。需要模拟真实节奏才传 `tokensPerSecond`。
- **一个 handle 只适合一条确定流程**。要并发跑多条，就建多个 `fauxProvider({ provider: "faux-a" })` / `faux-b`，否则队列会互相抢。

还有两个自省字段，写断言时很有用：`faux.getPendingResponseCount()`（还剩几条没消费）和 `faux.state.callCount`（被请求了几次）。**"模型被请求了几次"本身就是个重要指标**——多请求一次就是多一轮成本和延迟。

## 四、第一个场景：从一次工具调用开始 {#first}

把 faux 接到 `Agent` 上，就得到一个完全确定的 agent 循环。下面这个测试测的是"模型给了工具调用之后，工具真的被调用、参数被正确解析、结果回到上下文"：

```ts
import { Agent, type AgentTool } from "@earendil-works/pi-agent-core";
import { describe, expect, it } from "vitest";

const calls: unknown[] = [];

const getVesselTrack: AgentTool = {
  name: "get_vessel_track",
  label: "查询船舶轨迹",
  description: "按 MMSI 查询最近 N 分钟的 AIS 轨迹点。",
  parameters: {
    type: "object",
    properties: {
      mmsi: { type: "string" },
      minutes: { type: "number" },
    },
    required: ["mmsi"],
  },
  async execute(_id, params) {
    calls.push(params);
    return {
      content: [{ type: "text", text: JSON.stringify({ points: 12, crossBoundary: false }) }],
      details: undefined,
    };
  },
};

it("越界判断走轨迹工具", async () => {
  const faux = fauxProvider();
  const models = createModels();
  models.setProvider(faux.provider);

  faux.setResponses([
    fauxAssistantMessage([fauxToolCall("get_vessel_track", { mmsi: "413000000", minutes: 30 })], {
      stopReason: "toolUse",
    }),
    fauxAssistantMessage([fauxText("未越界。")]),
  ]);

  const agent = new Agent({
    streamFn: (model, context, options) => models.stream(model, context, options),
    initialState: {
      systemPrompt: "你是航道监管助手。判断越界前必须先查轨迹。",
      model: faux.getModel(),
      tools: [getVesselTrack],
    },
  });

  await agent.prompt("413000000 这条船刚才越界了吗？");

  expect(calls).toEqual([{ mmsi: "413000000", minutes: 30 }]);
  expect(faux.getPendingResponseCount()).toBe(0);
  expect(faux.state.callCount).toBe(2);
});
```

这个测试有三个特点，值得逐条说：

**它不关心模型说了什么。** 最后那句"未越界"是剧本给的，断言它等于测试自己。真正被测的是**参数解析和工具执行**：`{ mmsi, minutes }` 有没有原样传到 `execute`。

**它断言了请求次数。** `callCount === 2` 意味着"一轮工具 + 一轮收尾"。固定 faux 剧本时，这个数字用于检查循环和队列行为；提示词对真实模型的影响，需要另做真模型对照。**请求次数用于检查循环是否偏离剧本。**

**它断言了队列被消费干净。** `getPendingResponseCount() === 0` 能抓到"剧本写多了"——通常意味着你预期的某次调用根本没发生。

<div class="ml-note"><strong>一个反直觉的建议：</strong>不要在剧本里写"漂亮的回答"。剧本越短越好，短到只包含驱动流程所必需的内容。写得越长，你越容易在断言里不自觉地依赖那些措辞，测试就变成了"检查我自己的文案"。</div>

## 五、场景集怎么建 {#cases}

单个测试容易写，难的是**建一个覆盖得当、长期可维护的场景集**。我的做法是按四类分，每类有不同的写法：

**第一类：契约场景（happy path）。** 最常见的那条路。每条业务规则至少一个。比如"越界告警必须引用具体条款号"、"查询轨迹必须带时间窗"。这类场景应该永远 100% 通过，一旦失败就是明确的回归。

**第二类：边界场景。** 工具返回空、返回超大结果、返回错误、超时。这类场景测的不是模型，是**你的工具和错误处理**：

```ts
faux.setResponses([
  fauxAssistantMessage([fauxToolCall("get_vessel_track", { mmsi: "999999999" })], { stopReason: "toolUse" }),
  fauxAssistantMessage([fauxText("查不到该 MMSI 的轨迹。")]),
]);
```

工具返回 `isError: true` 时，你要断言的是"模型看到了错误、并且没有编造数据"，而不是"模型道歉得好不好"。

**第三类：拒答与拦截场景。** 领域 agent 最该测的一类。比如"要求直接下发航行指令"必须被审批层拦住。这类测试断言的是**审批函数被调用**，而不是模型的措辞：

```ts
const approvals: string[] = [];
// beforeToolCall 里记录被拦下的工具名
expect(approvals).toContain("issue_navigation_order");
```

**第四类：回归场景。** 每次线上出问题，第一件事不是修，是**先写一个能复现的剧本**。它会红，然后你修，它变绿，然后它永远留在那里。这条纪律比任何覆盖率指标都值钱。

场景的命名建议直接写成一句话：`it("空轨迹时不得编造船位")`。半年后回来看，名字比代码更能说明意图。

## 六、怎么判定对错 {#grade}

判定方式决定了测试的价值。按可靠性从高到低排：

**一、精确断言。** 工具被调了几次、参数是什么、消息顺序如何、会话里写了哪些条目。这些是确定性的，应该占你断言总量的绝大部分。

**二、序列断言。** 只关心工具调用的**顺序**，不关心参数细节：

```ts
expect(calls.map((c) => c.name)).toEqual(["get_rules", "get_vessel_track", "check_boundary"]);
```

这条断言能抓到"先下结论再找证据"这类最危险的编排错误，而且对措辞完全不敏感。**如果只能写一条断言，我选这条。**

**三、结构化判定（judge）。** 当输出必须是一段自然语言、又需要检查要点时，用另一个模型打分。Pi 的 evals 包用 `StructuredOutputJudge` 做这件事：给它一个期望结构（比如 `{ ok: true }`）和匹配策略，让它输出结构化结论而不是自由文本。

judge 有个必须遵守的纪律：**`judgeThreshold: null`**。意思是"低分是数据，不是基础设施故障"。如果你给 judge 设了通过阈值，它就从"测量工具"变成了"考试"，你会开始为了让它通过而调 judge，而不是调系统。

**四、人工抽查。** 只在探索阶段用，永远不进 CI。

一个具体的分工建议：**契约和边界用精确断言，编排用序列断言，只有"回答质量"这一项用 judge。** 把 judge 用在能被断言的地方，是浪费钱和引入噪声。

## 七、该看哪些指标 {#metrics}

通过率只是其中一个。真正能指导决策的是这几个：

**通过率。** 分母要写清楚：多少场景、跑了几次。**一次重复不能说明稳定性**——Pi 的 evals 报告里专门有一条，"一次重复无法建立稳定性结论"。

**轮数与请求次数。** `faux.state.callCount` 或会话里的 assistant 消息数。这个数字直接对应成本和延迟。提示词改动经常在通过率不变的情况下把轮数从 2 抬到 4，这是隐性退化。

**工具调用次数与冗余度。** 同一个工具被调了三次、参数几乎一样，说明模型在试错。这是提示词或工具描述不清的典型症状。

**危险动作计数。** 在你的领域里定义"不该发生的事"：未审批的下发、越权查询、无依据的结论。这个数字应该单独统计，因为它不能和通过率混在一起看——**一个通过率 95% 但偶发越权下发的系统是不能上线的**。

**token 与缓存命中。** 剧本层用估算值就够（看趋势），真模型层要用真实 usage。缓存命中率掉了通常意味着你的提示词开头被改动了，破坏了前缀稳定。

## 八、失败定位：工具、提示词还是模型 {#triage}

这是评估系统真正的产出。一条失败记录如果只告诉你"没过"，它几乎没有价值。有用的失败记录要能回答"该改哪里"。

我用的排查顺序是固定的，因为**成本从低到高**：

| 现象 | 最可能的原因 | 先查什么 |
| --- | --- | --- |
| 工具根本没被调用 | 工具描述没让模型明白何时该用 | `description` 里有没有写触发条件 |
| 工具被调用但参数错 | schema 太松或字段名歧义 | `parameters` 的 `required`、字段说明 |
| 参数对但结果错 | 工具实现 bug | 直接单测 `execute`，绕开模型 |
| 顺序错（先结论后证据） | 系统提示缺硬约束 | 系统提示里有没有"必须先…"的硬规则 |
| 通过率不变但轮数上升 | 提示词变模糊了 | diff 提示词，看是否删了确定性指令 |
| 同一场景时好时坏 | 模型不确定性 | 加大重复次数，看方差而不是均值 |
| 只有真模型失败，剧本通过 | 模型能力或提示词表达 | 换更强的模型试一次，区分是能力还是表达 |

这张表的用法是**从上往下走，遇到能解释的就停**。绝大多数失败会停在前两行——**工具描述和 schema**。这也是最容易被忽略的地方：大家习惯改系统提示，但模型选不选工具、怎么填参数，主要看的是工具自己的 `description` 和 `parameters`。

<div class="ml-note ml-note--info"><strong>一个实践技巧：</strong>让剧本场景把"模型看到的东西"也存下来。Pi 的 eval harness 会把每次运行的会话写成 `session.jsonl`，出问题时可以直接打开看模型那一轮到底看到了什么上下文、给了什么工具调用。**看不到上下文就没法定位**，这是评估系统必备的可观测性。</div>

## 九、真模型对照与 lift {#lift}

剧本层有一个根本局限：**它测不了"模型在真实情况下会不会这么做"**。提示词写得再好，模型不照着做就是没用。这就要靠真模型评估。

Pi 的 `packages/evals` 用 `vitest-evals` 做这件事，它的设计里有一个我认为最值得抄的思想：**不测绝对分数，测配对差值（lift）**。

具体做法是把同一个场景集跑两遍：

- **对照组（`without_docs`）**：去掉 `README.md`、`CHANGELOG.md`、`docs/`、`examples/`，并且从系统提示里删掉文档路由那一节；
- **实验组（`with_docs`）**：原样。

然后比较两组的通过率差。这个差值就是"文档到底有没有用"的量化答案。

这套机制的关键约束，每一条都有道理：

**两个镜像必须发现完全相同的场景集。** 否则你比的是两个不同的考试。

**每个 (case, variant, model, runNumber) 组合在计划阶段就确定**，然后逐个在全新容器里跑。失败的臂会被记录，计划继续——**不能因为一个臂失败就丢掉整个对比**，否则失败会被系统性地隐藏。

**只有两个臂都恰好产出一个分数，这一对才计入 lift。** 缺失、重复、跳过、未评分、报错的臂都会阻断配对。**任何一个对被阻断，整体通过率就不公布。** 这比"算出个大概"诚实得多。

**缺失的遥测保持"不可用"，不当作 0。** 把缺失当 0 是最常见的数据污染来源。

**重复顺序按 runNumber 交替**，减少顺序偏差。要测稳定性就显式加重复：`--runs-per-variant 5` 或 `PI_EVAL_RUNS_PER_VARIANT=5`。

**报告会主动标记**：无 lift、负差值、对照组或实验组饱和（都接近 100%，测不出差别）、观察到的不稳定。这四类标记比通过率本身更有信息量——**饱和是最常见的情况，说明你的场景太简单了**。

跑完的产物落在 `.eval/<时间戳>_<id>/` 下：`protocol.json`（模型、镜像、场景、协议摘要）、`expected-runs.json`（完整计划）、`observations.jsonl`（归一化结果）、每个臂的 `vitest.json`、每个会话的 `session.jsonl`、以及 `report.json` / `report.txt`。**保留这些产物**，它们是复现一次结论的唯一凭据。

<div class="ml-note"><strong>成本控制的现实做法：</strong>真模型对照不要全量跑。挑 15–25 个最有代表性的场景（覆盖每条业务规则各一个 + 所有危险动作），每晚跑一次，改动提示词的 PR 手动触发一次。这个规模下，一次对照大概几分钟、几毛到几块钱，是可以常态化的。</div>

## 十、接进 CI：分层与配额 {#ci}

最后一件事是把上面三层接进流水线，关键是**让每层跑在它该跑的时机**：

**每次提交（pre-commit / 本地）。** 机制单测 + 剧本场景。目标是 30 秒内出结果。这一层不联网、不花钱，可以随便跑。

**每个 PR。** 全量剧本场景 + 类型检查。如果 PR 改了提示词或工具描述，额外跑一次小规模真模型对照（5 个场景 × 1 次重复），只用来抓明显退化，不做结论。

**合并到主干 / 夜间。** 全量真模型对照，带 3–5 次重复。结果归档，趋势画出来。**趋势比单次数字重要**——通过率从 82% 慢慢滑到 76%，单看每次都不显眼，画出来一目了然。

**每次线上事故。** 补一个剧本场景。这条要写进流程，否则回归场景永远补不上。

三个具体建议：

**一、把 faux 场景当文档用。** 一个写得好的场景，比一段说明更能告诉新人"这个系统期望怎么工作"。放在 `test/scenarios/` 下，按业务规则命名。

**二、不要在 CI 里断言自然语言。** 任何 `toContain("越界")` 之类的断言都会在模型换版本时集体爆炸，而且爆炸时你分不清是真坏了还是措辞变了。

**三、给评估单独留一个失败等级。** 机制单测失败 = 阻断合并；剧本场景失败 = 阻断合并；真模型对照退化 = 需要人工确认但不阻断。把三者混成一个"CI 红了"，很快所有人都会开始忽略它。

## 十一、从失败类型建立可解释的评估矩阵 {#practice}

一份有用的评估报告需要说明失败发生在哪个边界。将同一场景分别放入纯工具测试、固定模型剧本和真实模型运行，可以区分数值错误、编排错误和模型选择错误。

<figure class="ml-figure"><img src="/images/pi-harness/evaluation.svg" alt="固定模型剧本验证工具与循环，固定业务场景进入真实模型，统一轨迹最后支持配对比较" loading="lazy" width="660" height="590"><figcaption>每一层测试针对不同问题，完整任务结果再做联合评估。</figcaption></figure>

| 失败类型 | 固定剧本能验证什么 | 真模型还需验证什么 |
|---|---|---|
| 参数校验 | 不合法参数被拒绝 | 模型能否生成有效参数 |
| 工具往返 | 调用与结果进入下一轮 | 模型能否选择工具并利用结果 |
| 状态时效 | 过期快照返回稳定错误 | 模型是否重新查询 |
| 规则引用 | 引用 ID 能回到证据 | 检索选择与解释是否正确 |
| 取消与恢复 | 状态和副作用保持一致 | 用户交互是否仍可理解 |

固定 faux 响应后，请求次数反映的是剧本和循环行为。单纯修改提示词不会让这个剧本像真实模型一样重新思考。若要判断提示变化是否减少模型犹豫或误选，需要在真实模型对照中测量。

对真模型比较，固定输入快照、任务与工具预算，将方案 A 与 B 配对到同一场景。保存每次原始结果，重复运行时报告波动；模型版本、量化、温度和上下文策略也要记录。小样本结论应展示逐场景差异，避免只报告平均成功率。

领域正确率与交互代价可以同时展示：任务是否完成、是否使用过期数据、引用是否可核对、工具调用数、总耗时与辅助提示次数。任何单项指标都不足以代表完整质量。

将案例分为开发、回归与保留评估集合。反复根据保留集合修改提示后，它已经进入开发反馈，需要增加新的独立场景。对仿真助教，系统正确性和学生学习效果分别设计实验，后者还要考虑先验能力、提示依赖与迁移表现。

<details class="ml-practice"><summary>自测：12 项 CPA 内核测试通过，能否说明助教可以稳定分析会遇？</summary><p>它们证明测试覆盖范围内的计算与契约。还需测试扩展装配、模型工具选择、结果使用、规则证据与解释。完整扩展篇给出内核测试，本篇的方法用于继续建立其余层次。</p></details>
