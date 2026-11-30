---
layout: single
title: "当智能体代劳时，如何保持批判性思维"
permalink: /talks/critical-thinking-when-agents-do-the-work/
author_profile: true
talk_article: true
date: 2026-11-30
original_date: 2026-11-03
reading_minutes: 5
article_author: Addy Osmani
---

**Critical Thinking When Agents Do the Work**  
原作者 / Author: Addy Osmani  
原文日期 / Original: 2026-11-03 · 本站发布 / Published: 2026-11-30 · 预计阅读 / Reading time: 5 min  
[查看原文及讨论 / Original article and discussion](https://x.com/addyosmani/status/2117512471930167377)

## 核心要点 / Key takeaways

- **保留责任 / Retain accountability:** 可以委派任务和部分审查，但应对最终结果负责。Delegate tasks and audits while retaining responsibility for the outcome.
- **先形成假设 / Form a hypothesis:** 在询问之前写下自己的初步判断，并寻找反例。Write down an initial view before asking and look for evidence against it.
- **明确验证范围 / Define verification:** 事先制定完成标准，检查测试证明了什么、遗漏了什么。Define success in advance and identify what checks do and do not establish.
- **审查隐含决策 / Review decisions:** 了解智能体采用的假设、默认值、取舍和未验证事项。Examine the agent’s assumptions, defaults, trade-offs and unverified claims.
- **保持关键能力 / Maintain critical skills:** 定期独立练习，并为核查留出时间。Practice important skills independently and allocate time for verification.

以下按原文结构提供中英文内容整理。原作者的完整英文文章见上方链接。  
The following bilingual reading notes follow the original structure. The complete original is linked above.

## 批判性思维需要主动安排 / Critical thinking requires deliberate practice

智能体能迅速生成流畅且经常正确的答案，但多个并行任务最终仍需要人的注意力。随着明显错误减少，读者更容易放松警惕，因此需要主动将独立思考和核查纳入日常工作。

Agents can produce polished and often correct answers quickly, but parallel work still competes for limited human attention. As obvious errors become less frequent, people need to deliberately make room for independent thought and verification.

## 认知卸载、判断让渡与认知投降 / Offloading, deferral and surrender

认知卸载是把任务交给 AI，同时保留对结果的判断和责任。判断让渡发生在工具输出直接成为后续输入，不再被当作待检验的假设时。认知投降则表现为未经核查便把 AI 的结论当作自己的结论。

Cognitive offloading delegates a task while retaining ownership. Deferral treats the tool’s output as the next input rather than a hypothesis to test. Cognitive surrender occurs when an AI conclusion is adopted without scrutiny.

这一过程会积累认知债务：系统表面运行正常，团队却逐渐失去对其工作原理的理解。大型系统不必全部记在脑中，但应知道自己的知识边界，并能在需要时重建相关部分的理解。对于出错代价低的选择，可以充分委派；涉及他人利益、安全或重大决策时，应保留实质性判断。

This drift can accumulate cognitive debt: a system may appear healthy while its workings become poorly understood. A complete mental model of a large system is unnecessary, but people should know their limits and be able to reconstruct relevant understanding. Full delegation can suit low-stakes choices; consequential decisions require substantive judgment.

## 我会问自己的问题 / The questions I ask myself

- **提出假设了吗？ / Did I formulate a hypothesis?** 在重要任务开始前记录初步判断；缺乏方向时，可以请智能体帮助识别盲点。Record an initial view before a consequential task; if you lack direction, ask the agent to help identify blind spots.
- **我在寻求思考帮助，还是委派思考？ / Am I seeking help thinking or offloading thought?** 两种方式都可使用，但应清楚自己正在做什么。Either can be useful when chosen deliberately.
- **什么证据能推翻这个结论？ / What would make this wrong?** 寻找可实施的检验，而不是只依赖模型对自身信心的描述。Seek a concrete test instead of relying on the model’s confidence.
- **听过不同角度的反对意见吗？ / Have I heard a counterargument?** 可请不同模型从相反方向论证，再由自己综合判断。Ask different models to argue opposing positions, then form your own view.
- **我能向后续维护者解释并承担结果吗？ / Can I defend this to the person who must maintain it?** 审视交付物及其后果。Consider whether you can explain and stand behind the deliverable.
- **哪些能力正在停止练习？ / What am I no longer practicing?** 有意识地决定哪些技能可以放手，哪些必须保留。Decide deliberately which skills you can let go and which must remain.

## 将验证变成习惯 / Verification as a habit

智能体可以运行端到端测试、属性测试和实际界面操作，并根据结果迭代。人的任务包括设计验证闭环以及审阅证据。测试通过只说明特定检查通过；如果测试与实现犯了同样的错误，功能仍可能存在缺陷。

Agents can run end-to-end tests, property tests and application interactions, then iterate on the results. People must design the verification loop and inspect the evidence. A passing test proves only what it checks, and a test that repeats the implementation’s mistake can miss a defect.

在任务开始前定义完成标准，要求交付可检查的测试结果、截图、日志或轨迹。阅读摘要之前，先查看执行命令及输出。复杂任务可加入独立审查，并追问是否遗漏了问题。对客户访谈总结或竞品分析，也应抽查来源并核对关键数字。

Define completion criteria upfront and request inspectable evidence such as test results, screenshots, logs or traces. Inspect the commands and output before the summary. For complex work, add independent review and ask what might have been missed. Sample source documents and verify important figures in synthesized research as well.

## 真正关注生成的内容 / Paying attention to generated work

审查代码时，除了查看差异，还要检查智能体作出的默认选择、范围取舍以及对冲突需求的解释。可以要求它列出决策和假设，随机抽查代码；阅读文档后，则可以合上文档，尝试凭记忆复述核心论点。

When reviewing code, examine the agent’s defaults, scope choices and interpretation of conflicting requirements as well as the diff. Ask for a list of decisions and assumptions, inspect selected lines, or close a document and reconstruct its argument from memory.

智能体也可以帮助筛选需要重点关注的变更。若生成速度超过审查能力，应加强有效检查或放慢生产节奏，确保自己能够对交付物负责。

Agents can help prioritize changes that deserve attention. If output accumulates faster than it can be reviewed, improve the checks or slow production until the work can be responsibly assessed.

## 输入质量影响输出质量 / Quality in, quality out

任务描述应明确受众、目标、约束、不包含的内容以及完成标准。模糊需求容易被智能体自行补全，形成意图债务。多轮纠正仍未解决问题时，重新梳理并撰写需求通常更有效。

A task brief should specify its audience, objective, constraints, exclusions and definition of done. Agents may fill gaps in vague requests, creating intent debt. When repeated corrections do not resolve the problem, rewrite the brief.

可以请智能体采访自己，澄清尚不明确的地方；多智能体传递信息时，也要避免后续智能体只看到逐层摘要而无法接触原始资料。输出应符合自己的标准，并将反复出现的问题写入规则或测试。

Ask the agent to interview you about unclear requirements. In multi-agent workflows, ensure later agents can access original material instead of relying exclusively on successive summaries. Apply your own quality standards and turn recurring issues into guidance or checks.

## 模型更强后，为何仍需判断？ / Why judgment still matters as models improve

更强的模型能够承担更多检测和审查工作，但人仍要判断信任程度，并承担交付责任。监督本身依赖相关专业能力，过度依赖可能削弱这些能力。要做什么、为何值得做、影响谁以及接受哪些代价，仍需要人作出决定。

Stronger models can take on more detection and auditing, but people must calibrate trust and remain accountable for what ships. Supervision itself depends on skills that excessive reliance can erode. Humans still need to decide what to build, why it matters, whom it affects and which trade-offs are acceptable.

## 日常实践 / Practices for the everyday

- 每周独立完成一项重要技能练习，例如编写少量代码。Practice an important skill independently each week, such as writing some code.
- 每月盘点停止练习的事项，判断哪些能力需要保留。Review neglected skills monthly and decide which to maintain.
- 遇到不理解的内容，花时间学习其背景和适用范围。When encountering something unfamiliar, learn its context and limits.
- 将核查安排进工作计划，明确投入的时间。Allocate explicit time for verification.
- 提问前写下预期；任务完成后记录至少一项尚未检查的内容。Write down an expectation before asking, and identify at least one unchecked issue afterward.

## 相关讨论 / Discussion

原帖回复及点赞数据暂无法核实，请在[原帖](https://x.com/addyosmani/status/2117512471930167377)查看。  
Reply contents and like counts could not be verified; see the [original post](https://x.com/addyosmani/status/2117512471930167377).
