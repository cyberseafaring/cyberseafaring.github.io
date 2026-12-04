---
layout: single
title: "完整领域扩展：快照校验、CPA 与回归测试"
permalink: /memo/learn/pi-harness/extension-workshop/
author_profile: true
memo_learn: true
pi_article: extension-workshop
date: 2026-12-04
reading_minutes: 25
description: "从可执行的纯计算内核出发，构建带快照校验、取消语义、明确错误和回归测试的 Pi 领域工具。"
---

<p class="ml-crumb"><a href="/memo/learn/pi-harness/">Pi Harness</a> / 完整领域扩展</p>
<p class="ml-lead">领域工具开发可以拆成两层：业务内核接收确定的数据并返回确定的结果，Pi 适配层负责参数、工具说明、取消和错误表达。下面给出一套可下载的教学示例，使用冻结场景计算平面匀速 CPA。内核已通过本页列出的回归测试，Pi 适配层仍需在你安装的 Pi 版本和实际模型上验证完整工具往返。</p>

<div class="ml-toc"><p>本文目录</p><ol><li><a href="#files">示例与运行方式</a></li><li><a href="#contract">数据契约和快照校验</a></li><li><a href="#kernel">相对运动计算内核</a></li><li><a href="#adapter">Pi 适配层</a></li><li><a href="#test">回归与不变量</a></li><li><a href="#evolve">迁移到真实项目</a></li></ol></div>

## 一、文件与运行方式 {#files}

| 文件 | 内容 |
|---|---|
| [encounter.mjs](/assets/examples/pi-harness/encounter.mjs) | 冻结快照、输入校验、CPA 与有限时域计算 |
| [encounter.test.mjs](/assets/examples/pi-harness/encounter.test.mjs) | 12 项 Node 内置测试，无第三方运行依赖 |
| [index.ts](/assets/examples/pi-harness/index.ts) | 两个 Pi 工具的注册与错误适配 |

将前两个文件保存到同一个目录，在支持这些 Node API 的环境中运行：

```bash
node --test encounter.test.mjs
```

然后把 `index.ts` 与 `encounter.mjs` 放到学习项目的 `.pi/extensions/encounter-demo/` 下，在该项目启动 Pi 并信任自己检查过的资源。全局已安装 Pi 的情况下，进入交互界面运行 `/reload`，再提出：读取演示快照，计算 t1 的 CPA 和 TCPA，说明运动假设与预测范围。

适配层从 `typebox` 引用 Schema 构造器，与本专题核对的扩展文档一致。示例内核直接使用 ESM JavaScript，便于离开模型和框架独立测试。

<figure class="ml-figure"><img src="/images/pi-harness/extension-workshop.svg" alt="固定场景进入纯计算内核，Node 测试验证内核，Pi 适配层将其暴露给模型，最终进行业务验收" loading="lazy" width="660" height="590"><figcaption>纯计算正确、适配正确与模型使用正确分别验证。</figcaption></figure>

## 二、先规定数据契约 {#contract}

演示使用局部 ENU 平面：x 向东、y 向北，位置单位米，航速单位节，COG 从北向顺时针，时间单位秒。快照包含 episodeId、snapshotId 和 simTimeSec。查询参数引用快照 ID，并提供当前观测到的仿真时刻。

真实宿主里的当前时刻应由可信状态服务注入，避免让模型自行声明数据新鲜。本示例使用固定快照与固定时间，目的是把这项契约展示清楚。

执行前依次检查取消信号、坐标框架、身份字段、快照版本、时间差、船舶唯一 ID、位置和速度等字段。示例采用 5 秒仿真时间窗口作为练习约束，该值需根据实际场景与采样策略重新确定。

| 错误代码 | 含义 | 宿主或模型可采取的下一步 |
|---|---|---|
| `snapshot_mismatch` | 请求引用的版本与提供的数据不符 | 重新获取快照 |
| `stale_snapshot` | 快照过期或来自未来时刻 | 同步时钟并重取 |
| `target_not_found` | 目标不属于该快照 | 查询可用目标 |
| `invalid_input` | 单位契约、数值或范围不合法 | 修正数据来源或参数 |

错误类型能恢复哪些情况，要由工具说明明确给出。无目标时不应返回虚构的零距离；相对速度为零时不应给出无穷大的 TCPA 再交给模型猜测。

## 三、相对运动与有限时域 {#kernel}

将航速 s 和 COG θ 转为平面速度，其中节转米每秒系数为 1852/3600：

\[
v_x=s\frac{1852}{3600}\sin\theta,\qquad
v_y=s\frac{1852}{3600}\cos\theta.
\]

设目标相对位置为 r，相对速度为 v。当相对速度非零时：

\[
t^*=-\frac{r\cdot v}{v\cdot v},\qquad
DCPA=\left\|r+vt^*\right\|.
\]

这给出无限直线匀速运动上的最近点，t* 可以为负。若只关心未来 H 秒，应用：

\[
t_H=\min(H,\max(0,t^*)),\qquad
d_H=\left\|r+vt_H\right\|.
\]

示例同时返回带符号的 `tcpaMin`、直线最近距离 `dcpaNm` 和未来时域最小距离 `minDistanceWithinHorizonNm`。最近点已在过去时，未来时域最小距离发生在当前时刻。最近点超出预测范围时，返回 `beyond_horizon`，避免把远期推算混成短期结论。

冻结场景中，本船在原点向东 8 节，目标在东 1200 米、北 600 米处向西 6 节。因此沿东西方向的闭合速度为 14 节，TCPA 约 2.777 分钟，DCPA 为 600 米，即约 0.324 海里。它提供一组可手算的基准，便于检查方向、单位和实现。

模型不负责这一步数值计算。工具将计算结果与运动假设一起返回，模型负责依据结果组织解释。船舶操纵惯性、加速度、转向行为、船舶领域、岸线与规则适用性需要额外模型和证据，本例未将其纳入。

## 四、适配层控制输入输出边界 {#adapter}

两个工具分别提供冻结快照与会遇计算。拆开工具后，可以观察模型是否先取得状态，再使用同一 snapshotId 分析。参数 Schema 约束字段形状，执行内核继续检查业务关系。

适配层的主要结构是：

```ts
try {
  const result = analyzeSnapshot(demoSnapshot, params, signal);
  return {
    content: [{ type: "text", text: JSON.stringify(result) }],
    details: result,
  };
} catch (error) {
  if (!(error instanceof DomainError)) throw error;
  return {
    isError: true,
    content: [{
      type: "text",
      text: JSON.stringify({ status: "error", code: error.code, message: error.message }),
    }],
    details: { code: error.code },
  };
}
```

已知业务错误转成稳定代码与可操作说明；取消与未预期编程错误保留原有控制流，由上层运行时处理。演示内核只做很短的同步计算，在进入与返回前检查 signal。未来加入 HTTP、数据库或长计算后，需要把取消传到真实 IO，或在可中断的计算分段中主动检查。

工具 `description` 同时说明了前置步骤、数据来源、返回范围与限制。比如明确这是冻结场景，避免模型将其当作当前实船态势。更换真实服务后，也要同步更新说明，不能只替换函数体。

## 五、用不变量覆盖数值与边界 {#test}

示例测试在本次更新中使用 Node 测试运行器执行，12 项全部通过。它们验证计算内核与快照契约，未包含真实模型调用。

| 检查 | 预期不变量 |
|---|---|
| 手算场景 | DCPA 为 600 米，TCPA 符合闭合速度计算 |
| 交换两船 | DCPA 与 TCPA 保持不变 |
| 平移坐标 | 相对运动结果保持不变 |
| 相同速度向量 | 距离恒定，TCPA 用 null 明确表示 |
| 最近点已在过去 | TCPA 为负，未来最小距离从当前算起 |
| 缩短预测时域 | 有限时域时间被限制到边界 |
| 错误版本与过期数据 | 拒绝计算并返回可识别错误 |
| 缺失目标与异常输入 | 不产生有效数值结论 |
| 预先取消 | 保留 AbortError |

下一层可用 faux 剧本检验快照工具和分析工具是否按预期调用；再用真实模型检查调用选择、单位解释和错误恢复。三个层次共用同一个场景，但回答不同问题。纯内核测试通过，不能据此推断模型能稳定完成整个任务。

## 六、迁移时替换数据源，保留契约 {#evolve}

接入 Godot 时，将冻结快照替换为按 snapshotId 读取的不可变状态。服务端记录当前仿真时刻，注入年龄校验；按仿真区域选择合适坐标投影；为工具调用保留 episodeId、snapshotId、请求 ID 与执行耗时。

接入 AIS 与雷达时，增加观测时刻、来源、融合质量和运动不确定性。轨迹预测超出匀速假设后，应使用相应运动模型并重新验证。评估集保留同速、追越、近零相对速度、陈旧数据、目标消失与坐标异常等边界。

<details class="ml-practice"><summary>自测：CPA 数值很小，工具能否直接返回必须右转？</summary><p>这一计算只刻画指定运动假设下的相对运动，缺少操纵能力、交通环境、航道限制、适用规则和备选动作的验证。工具应返回计算事实与限制。需要给出动作建议时，再结合规则证据、场景条件和经过验证的决策方法。</p></details>
