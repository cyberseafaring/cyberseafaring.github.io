---
layout: single
title: "Claude Code 团队如何进行代码审查"
permalink: /talks/how-claude-code-team-does-code-review/
author_profile: true
talk_article: true
date: 2026-11-30 12:00:00 +0800
reading_minutes: 15
article_author: Addy Osmani
description: "Claude Code 团队如何结合自动化审查、风险分级、人工把关和快速回滚管理代码变更。"
---

**How the Claude Code team does code review**  
原作者 / Author: Addy Osmani  
原文日期 / Original: October 26 · 本站发布 / Published: 2026-11-30 · 原文预计阅读 / Original reading time: 15 min  
[查看原文 / Read the original](https://x.com/addyosmani/status/2114604912520921136?a=G-6SSZP4pTkEHMZSlas&s=46)

以下中文由原文翻译，英文内容按原文保留。文中的第一人称、团队实践和数据均代表原文作者的叙述。原文所提图 A–F 在所提供的文字中没有包含，相关位置保留图题。  
The Chinese text is a translation; the English text below reproduces the supplied original. The original figures were not included in the supplied text, so their captions are retained.

## 中文翻译

此前我们提到，Claude Code 大约 90% 的代码由 Claude 编写。那么，面对这样的规模，我们如何进行代码审查？谁来阅读代码？如果代码出了问题又该怎么办？

本文介绍 Claude Code 团队的代码审查流程及其改进。6 月至 9 月，合并到 Claude Code 代码库的拉取请求（PR）数量增加了一倍以上，而需要回滚的 PR 比例下降了 40% 以上。

我们没有停止代码审查，而是将大部分代码阅读工作自动化，并针对人的时间和精力进行优化。同时，我们投入大量精力，让错误的回滚更快、更容易。

### 重新思考代码审查的目标

随着智能体编写代码，变更数量迅速增加。在我们的单体仓库中，今年 5 月每天合并约 2,500 项变更，到 9 月已超过 30,000 项。

Claude Code 虽然不在这个单体仓库中，也面临很大的变更压力。当开发速度达到这种程度，逐行进行人工审查越来越困难，甚至不再可行。

代码审查有两个目的：

1. 在代码发布前发现并修复缺陷。
2. 帮助团队建立对代码库的共同理解。

本文主要讨论第一个目标，后面也会谈到第二个目标。

在我们看来，有没有人读过代码，只是衡量审查质量的一种不够精确的方式。更有用的问题是：这项变更可能出现什么问题，应该通过自动检查还是人工检查来发现？

这一问题也改变了审查的时机。传统做法是在代码写完、PR 提交之后等待他人检查；现在，我们将审查融入工作流程，在编写过程中持续进行。

在请求人工查看之前，大多数变更已经由 Claude 至少审查并修正过一次。这样可以先发现大部分常规缺陷，让人将注意力放在更高层次的问题上。

### 人的时间与注意力

我们希望将人的时间和注意力留给只有人能够处理的事情，同时通过足够的自动化覆盖其他部分。即使在目前的开发节奏下，人仍有大量工作要做，团队几乎每天都会遇到新的挑战。

因此，人工时间包含两方面成本：一方面是审查代码花费的时间，另一方面是修复低质量代码引入缺陷所花费的时间。如果减少了前者，却没有减少后者，就没有真正节省人工时间。

我们的目标是：对于 Claude Code 各仓库中的大多数 PR，包括命令行工具、桌面端、网页端和移动端，最多只需要一个人参与审查或批准，这个人可以是作者，同时不增加回滚或事故。

我们跟踪每个 PR 所需人工批准次数的中位数和第 95 百分位数、人工评论数量，以及 PR 等待人工处理的时间。回滚率和事故率则作为约束指标：如果它们上升，就说明人工成本只是被转移了。

### 一项变更如何进入生产环境？

一项典型变更，无论来自工程师的电脑还是 Slack 中的 Claude 会话，都要经过多层检查。

*图 A：一项变更的生命周期。原图未随所提供文字提供。*

从作者的工作环境到生产环境，大部分流程自动完成，人工注意力主要集中在有风险的环节。

我们设置了六层检查，并使用回滚机制处理漏过检查的问题。

*图 B：多层防线，而非单一关卡。原图未随所提供文字提供。*

每一层都能发现部分缺陷，也会漏掉另一些缺陷。少数穿过全部防线的问题，可以通过回滚机制处理。

#### 1. 提交 PR 前的验证

大部分审查在创建 PR 前完成。我们要求 Claude 执行可验证的操作，例如运行测试、构建项目或将截图与设计稿比较，并展示结果，而不是只声称任务已经完成。随后，由一个具有全新上下文的子智能体审查代码差异。这两种做法都写入了我们的最佳实践指南。

提交 PR 前，许多团队成员还会运行内部 Skill，用于查找缺陷、缩小代码差异、进行端到端验证，以及检查界面变更是否符合设计规范。

Claude Code 创建者 Boris Cherny 认为，为 Claude 配备验证流程可能是提升结果质量最关键的因素。他估计，验证流程可以将 Claude 输出的质量提高两到三倍。

不同领域的验证方法可能差异很大：有时运行一条 Bash 命令即可，有时需要执行测试套件，也有时需要在浏览器或手机模拟器中测试应用。

如果自动审查反复报告同一类问题，我们会从源头修复，例如修改 Skill、增加 lint 规则或更新以下文档：

- **CLAUDE.md**：项目描述文件，用于提供技术栈、约定、目标和非目标等背景。Claude Code 每次审查都会读取它，因此大型代码库应保持内容简洁，并在其中链接其他文档。代码违反约定，或文档因更新而过时，审查器都会提出提示。
- **REVIEW.md**：由代码负责人说明所在模块审查重点的文件。我们还会单独验证审查器是否遵循这些要求。好的规则简短明确，重点包括：定义项目可能出现的失败，例如文档失实、配置路由错误；减少琐碎意见；指定忽略路径；要求给出具体文件和行号，而非猜测文件名；要求提供总览、问题数量，并在没有发现问题时明确说明。

#### 2. 每个 PR 都进行 AI 审查

每个 PR 在人工审查前都会接受 Claude 审查。系统结合整个代码库及 PR 作者说明的意图分析代码差异，检查变更是否真正解决问题、是否适合整体系统，以及是否破坏代码库的其他部分。审查缺陷修复时，机器人还会尝试寻找根本原因。

面向公众的 Claude Code Code Review 产品现已向所有 Team 和 Enterprise 客户开放；本地也有较轻量的 `/code-review` 版本。

自研究预览版发布以来，内部 PR 中收到实质性审查意见的比例从 16% 提高到 54%。Code Review 在多数超过 1,000 行的 PR 中发现问题，而多数较小的 PR 会得到未发现问题的结果。管理员可以为仓库配置 Quick、Standard 或 Deep 模式。如果漏掉一个缺陷的代价高于审查时间，Deep 模式比较合适。

在提交给人工之前，发现的问题还要经过多个智能体核验：

1. 多个智能体并行寻找缺陷。
2. 独立投票判断发现是否有效或属于误报，只确认获得足够票数的问题。
3. 过滤仅涉及风格、诊断或清理的意见。团队在推广过滤规则前，曾使用自己的 PR 进行 A/B 测试。

剩余问题会以行内评论展示，按严重程度排序，并标记为 Important（重要问题）、Nit（细节问题）或 Pre-existing（原有问题），避免将本次 PR 未引入的缺陷归责于作者。

所有问题都必须处理：修复问题，或者说明原因后解决评论线程。很多情况下，智能体会在夜间修复问题，让作者回来时看到已经再次审查过的 PR。

#### 3. 可以阻止合并的安全审查

我们还运行自动安全审查。只要代码审查或安全审查中仍有未解决的问题，PR 就不能合并。作者可以修复问题，也可以简要说明理由后关闭线程，例如解释某项发现是误报。

后续提交解决问题后，相应发现可以自动关闭。其他团队也可以通过开源的安全审查 GitHub Action 或 `/security-review` 命令配置类似流程，具体设置可参考 Claude Code 的自动安全审查指南。

#### 4. 可以阻止合并的自动检查

标准检查包括 lint、类型检查、各平台测试和构建。典型的命令行工具 PR 在有人查看之前，可能已经运行了几十项检查。

PR 模板要求说明变更如何测试、如何回滚。Claude 可以协助填写，但作者有责任核对内容。

#### 5. 按风险确定人工批准要求

不同变更的风险不同。例如，文档修正和自动更新器变更需要不同程度的审查。

*图 C：按风险分级的人工批准。原图未随所提供文字提供。*

风险等级由变更本身决定，而非由作者身份决定。一个分类器根据变更确定风险等级，另一个分类器判断某项变更是否需要额外批准，即使其风险等级通常不要求如此。部分路径始终需要额外批准，包括代码负责人标记为敏感的内容和所有 CI 工作流文件。

只有仓库可信名单中的作者才能适用较宽松的审查要求，通常是负责该仓库的团队。其他所有作者都需要第二个人批准。智能体的批准不算人工批准：自动审查可以放行低风险变更，但在要求人工批准时不能替代人。

变更作者对其负责。如果 PR 由智能体创建，操作该智能体的人始终计入要求的审查人员。一项 PR 批准仅对一个提交有效。如果出现不能直接信任的新提交，例如智能体推送新内容，或有人手动解决合并冲突，就必须重新批准。

#### 6. 合并队列、功能开关与分阶段发布

合并队列确保在将变更应用到主分支后重新运行所有检查，防止两个各自通过检查的 PR 合并后共同破坏主分支。

新功能通常通过功能开关发布，Anthropic 员工首先获得访问权限。团队广泛使用自己的产品，因此经常能在用户之前发现回归问题。公开发布时，变更先进入 latest 通道，stable 通道稍后更新。

#### 7. 快速反馈与回滚

仍然有一些有问题的变更会被合并。最后一道防线的重点是尽快发现问题。通过功能开关控制的变更可以在不重新部署的情况下关闭。

Claude Code 实行每周轮换的值班制度。事故复盘会检查原本应由哪一层发现问题。除了监控回滚和事故仪表盘，作者与值班人员仍需主动发现有问题的合并。团队目前还没有根据这些指标自动调整批准要求的熔断机制，但随着人工干预的减少，正在研究这种可能性。

一位团队成员指出，放慢速度、减少产出确实可以提高准确性，但主要原因是总工作量下降。我们的重点是提高快速发现并纠正问题的能力。

### 如何改进审查系统

代码审查流程需要持续改进。

我们使用事故作为评估依据：团队收集导致事故的 PR、后续修复和回滚记录，请熟悉代码库的工程师确认缺陷位置及判断是否正确。审查系统每天都会使用这组案例进行评估。

*图 D：使用真实事故构建评估集。原图未随所提供文字提供。*

每次事故都会加入评估集；每次修改审查系统，都要在完整评估集上重新测试。

为衡量噪声，我们观察人如何处理审查评论。如果允许系统报告大量并非缺陷的问题，提高缺陷发现率就很容易，因此必须控制误报。团队根据 PR 参与者的处理方式对评论分类：修复、拒绝、解释为有意设计，或判断其无关紧要。此外，我们还会让审查系统检查已知没有问题的 PR，观察它提出多少可能导致有害修改的意见。

我们的优先级首先是发现真实缺陷，其次是减少审查轮次。

当 PR 作者是智能体时，处理评论的成本更高。人可能只需要一秒钟就能忽略一条琐碎意见，但智能体处理它可能产生新的提交，并触发新一轮审查。

审查过程必须收敛。智能体作者与智能体审查员可能无限循环。我们曾发现命令行工具项目中的一个 PR 因双方反复交互，在一夜之间循环审查了 50 多次。这个循环最终由人工停止，否则可能一直持续。

使用 `git blame` 检查审查系统反复指出的代码后，我们发现约 59% 从第一轮起就已经存在。换言之，系统很少发现真正的新缺陷，而是在每一轮报告少量之前未报告的旧问题。

团队过去习惯默认执行多轮审查，因为每一轮都可能发现不同问题，这进一步加重了循环。对高风险变更进行多轮审查可能有用，但并非所有 PR 都需要。团队开始在召回率之外跟踪通过审查所需轮数，并调整复审方式：

- 限制轮数：三轮后，审查系统要求作者重新评估整体方案。
- 初始审查后，将复审范围限制在新的代码差异。
- 指明问题所属类别，让作者修复整类问题，而非只修改一行。
- 避免重复报告已经发现的问题。

此外，审查智能体还会在夜间检查当前代码库，帮助团队在历史缺陷进一步扩散前发现它们。

*图 E：能够收敛的审查。原图展示 Convergence 后内部 PR 平均审查轮次的下降，但未随所提供文字提供。*

### 人在审查中的作用

让高级工程师停下手头工作，审查一种可以自动发现的常见错误，成本较高。人工审查仍然在以下方面不可或缺：

- **是否应该做这件事。** 决定是否开发某项功能，确定产品愿景、判断标准和目标。有一个团队认为自己已经解决代码审查瓶颈，但对团队外部提交的变更仍进行人工审查，以判断它是否值得开发。
- **审查高风险代码。** 例如计费、自动更新器和 CI 工作流。
- **审查架构。** 架构选择会形成其他人遵循的约定。
- **核验依据。** 检查测试输出、运行命令、截图和审查评论。如果无法说明现有检查会漏掉什么，就不能只要求一个简单的赞同，而需要真正进行审查。
- **承担责任。** 无论代码由谁输入，每项发布的变更都应由人负责。

### 团队如何理解代码库

代码审查一直兼具沟通代码变更的作用。阅读同事提交的代码差异，通常也是了解变更内容和代码库工作方式的途径。如果大部分阅读交给机器，人如何学习代码库？

我们没有为此建立正式机制。没有任何团队成员在脑中完整掌握 Claude Code 的全部细节，我们也不认为有必要。需要了解某部分代码时，成员会让 Claude 针对相关模块生成说明。这个过程只需几分钟，说明也能基于当前代码生成。

*图 F：当机器完成大部分阅读时，人如何学习代码？原图未随所提供文字提供。*

有些成员还会进一步让 Claude 生成小型可视化材料，以适合个人学习习惯的方式讲解相关部分。

相比逐行阅读信息量很少的细小变更，例如只修改一行文案，针对即将修改的模块生成说明，更有助于理解代码。团队通常也在公开的 Slack 频道协作，成员能够在其他人开发过程中了解他们正在做什么。

### 谁合并，谁负责

如果合并一项小型或中型变更后出了问题，通常由合并者负责修复。以下做法使这一责任安排保持可控：

- 保持变更较小，便于审查、调试和回滚。
- 为变更提供回退途径。功能开关、代码回滚和分阶段发布可以在几分钟内撤销多数错误。
- 根据影响范围确定审查强度。出错代价更高的代码需要更多人员参与和更充分的验证。
- 通过遥测和内部使用快速发现回归。
- 复盘关注系统改进，不以追责为目的。修复者负责该问题，是因为他掌握最多相关背景。
- 团队在公开频道分担责任，成员可以了解其他人的工作、参与讨论，或让 Claude 查找遗漏；非代码负责人也可以提供反馈。开放协作有助于在不逐行设置关卡的情况下维持质量。

### 及时调整方向

有了智能体，开始一项新工作成本很低，但有时不应该继续推进。团队成员可能在频道中指出某个方向不合适，例如引用此前的决定或提出更好的方案；作者随后可以关闭 PR 或调整实现方式。

由于代码最初编写成本较低，关闭 PR 不必被视为损失。关键是在讨论早期调整方向，而不是等到 PR 完成后才提出阻止合并的意见。

### 如何实施

这种方法的大多数组成部分已经可以供其他团队使用。

#### 提交 PR 前

- 为智能体提供可执行的检查清单，写入简短的 `CLAUDE.md`。
- 通过 hooks 配置格式化工具和 lint 工具。
- 在本地运行 `/code-review` 和 `/security-review`，或使用全新上下文的子智能体审查变更。
- 创建 `REVIEW.md`，记录反复出现的审查问题。

#### 每个 PR

- 强制运行 CI。
- 在 PR 模板中加入测试、风险和回滚方式。
- 先在一个仓库中加入 AI 审查器，例如 Claude Code 的 Code Review 或 Claude Code GitHub Action；花几周迭代 `REVIEW.md` 后，再推广至其他仓库。
- 增加自动安全审查，并要求合并前解决所有审查线程。
- 根据风险设置审查强度：常规变更快速检查，高风险区域深入审查。Code Review 提供 Quick、Standard 和 Deep 三种级别。
- 限制审查轮数；经过几轮后，只复审新增差异。

#### 批准

- 根据变更而非作者设定风险等级。从严格要求开始，在获得足够证据后逐步放宽。
- 较宽松的批准路径仅适用于可信作者。
- 机器人批准不能满足必须由人批准的要求；推送新提交时，撤销已有批准。
- 对认证、计费、CI、发布流程和安装程序相关代码及策略指定人工批准人，并使用 CODEOWNERS 和分支保护执行要求。

#### 合并及合并后

- 设置合并队列并尝试功能开关。
- 先向内部用户发布，再分阶段推广。
- 建立一步回滚机制。
- 记录事故与回滚，形成评估集；每次更改审查器提示词、工具或模型时重新评估。
- 跟踪人工投入，并以回滚率和事故率作为约束。

### 未来方向

Code Review 发布时的设想是最终批准仍由人完成，产品只负责提出发现。在团队自己的仓库中，我们正在进一步推进：由负责人决定哪些低风险变更在自动检查通过后可以自动合并。这个边界还会继续变化。

每当审查器遗漏问题，我们会检查模型上下文缺少了什么，并把经验转化为 `CLAUDE.md`、Skill 或新的检查。目标始终是减少每项变更所需的人工投入，同时使回滚率不高于当前水平。

如果你的团队也允许智能体创建 PR，欢迎分享哪些检查已经自动化、哪些仍需要人工参与，以及我们还有哪些地方做得不够好。

原文末尾说明：本文是原始文章的改写，并使用 Pangram 检查。

---

## English original

We previously mentioned that Claude writes about 90 percent of the code for Claude Code. So how do we do code review at this scale? Who reads code anyway? What happens if code goes wrong?

This post describes our team's code review process at Claude Code and how we have improved it. Between June and September, we saw more than double the number of pull requests that were merged to the codebase for Claude Code, while the share of pull requests that had to be reverted fell by more than 40 percent.

We didn't stop doing code review. Instead, we've automated the majority of reading and tuned it to optimize for human time and effort. We've also made significant investments into improving the speed and ease of reverting mistakes.

### Rethinking the goal of code review

With agents writing code, the volume of changes increases rapidly. In our monorepo, we went from approximately 2,500 changes merging each day in May to over 30,000 in September of this year.

While Claude Code is not in our monorepo, it has a lot of pressure on it as well. When you're moving fast like that, it becomes increasingly hard, if not impossible, to do code review manually, line by line.

Code review serves two purposes:

- Detect and correct bugs before they ship
- Develop a shared understanding of the codebase

While this article focuses primarily on the first goal, we'll discuss the second goal toward the end of the post.

We view "did someone read the code?" as an imprecise measure of "what could go wrong with this change, and what check - automated or human - is the right one to catch it?"

This question also changed the timing of code review. Traditionally, code review was a check performed after the fact, when the code was written, the PR was filed, and someone waited for someone else to take a look. Instead, we've integrated code review into the workflow. It's more like a spellcheck that you continuously do while writing.

The majority of changes have already been reviewed and corrected by Claude, at least once, before a human is asked to take a look. In this way, we catch most of the routine bugs and reserve human attention for more high-level considerations.

### Human time and attention

We want to reserve human time and attention for things only humans can handle, while making sure we have enough automation to cover the rest. Even at our current pace, there is still an incredible amount of work for humans to do, and our team is encountering new and novel challenges almost every day.

For this reason, human time is a dual-sided cost. Not only do we count the time people spend doing code review, but also the time that they spend fixing bugs that are introduced by bad code. If we reduce the first without reducing the second, we're not really saving human time.

So, our goal is that the majority of pull requests in our Claude Code repos (the CLI, the desktop and web apps, and the mobile apps) should merge with a maximum of one person in the loop (who could be the author) without an increase in reverts or incidents.

We track our human time in terms of median human approvals per PR (along with the 95th percentile), the number of human comments, and how long a PR waits on a person. We use the revert and incident rates as a guardrail: if these metrics increase, we haven't reduced human time, just relocated it.

### What's the journey of a change?

A typical change, whether it's from an engineer's laptop or a Claude session in Slack, goes through multiple layers of review.

*FIG A: The life of a change — figure not included in the supplied text.*

Above is the typical Claude Code change, from the author's environment to production. Most of this process is automated, with human attention focused on the risky part.

We have six layers of checks with a rollback mechanism to handle any issues that get through.

*FIG B: Layers, not one gate — figure not included in the supplied text.*

Each layer catches some bugs while missing others. Few bugs get through all of the layers, and if some do, we have a rollback mechanism in place.

#### 1. Pre-PR verification

Most of our review is done before we create a PR. We ask Claude to do something runnable, such as running tests, the build, or comparing a screenshot to the design. Instead of saying the task is done, we ask it to show us the result. Then, a subagent reviews the diff with fresh context. Both these strategies are part of our guide to best practices.

Before opening a PR, many of us also run a handful of internal skills -- bug hunting, diff reduction, end-to-end validation, and checking our UI changes against our design guidelines.

According to Boris Cherny, who created Claude Code, equipping Claude with a verification process is probably the biggest key to higher quality outcomes.

He estimates that a verification process improves the quality of Claude's output by a factor of two to three.

The verification process for any given domain can be very different:

Sometimes it's as simple as running a bash command. Sometimes it's running a test suite. Sometimes it's testing the app in a browser or phone simulator.

If the automated reviewer is consistently flagging the same issue, we fix it at the source -- via the skill itself, a lint rule, or updating documentation files like:

**CLAUDE.md** -- The project description file that you can use to give Claude context about the project (technology stack, conventions, goals, non-goals). Claude Code pulls this file in for every single review, so we keep it brief for large codebases and reference the rest of the documentation here. When code breaks a convention in this file, or an update makes something in it out of date, the reviewer flags it.

**REVIEW.md** -- The file where code owners tell the reviewer what matters in their part of the code. We separately verify whether the reviewer is actually following these guidelines. Good ones are brief and focus on:

- Defining project failure (the docs should not lie; the config should not misroute)
- Limiting nitpicking
- Defining ignored paths
- Requiring file + line reference, not guessing filenames
- Requiring top-level summary including count and clear statement of "no issues"

#### 2. AI review on every pull request

Every PR receives a Claude review before a human review.

The diff is analyzed against the entire codebase and the intent of the PR as stated by the PR author. It checks that: the change actually addresses the issue; the change fits into the larger system; the change does not break other parts of the codebase.

When reviewing a bug fix, the bot tries to find the root cause.

Our public product, Code Review for Claude Code, is now available to all Team and Enterprise customers. There is a lighter version for local use as well -- /code-review.

Since we released the research preview, the share of our internal PRs getting substantive review comments has gone from 16% to 54%. Code Review detects issues on the majority of PRs with more than 1,000 lines and returns clean results on most smaller PRs. Repos can be configured by admins to use Quick, Standard, or Deep modes. Deep is useful in cases where the cost of missing a single bug is higher than the time spent reviewing code.

Findings are vetted by multiple other agents before human review:

- Multiple agents run in parallel to hunt for bugs.
- A separate vote decides if a finding is valid or a false positive, only confirming the findings that have enough votes.
- Findings that are only style/diagnostics/cleanup related are filtered out (we A/B tested these filters on our own PRs before rolling them out).

The remaining findings are presented as inline comments, ordered by severity level and marked as Important, Nit, or Pre-existing (so we don't unfairly penalize the author for bugs that were not introduced by the PR).

All findings must be addressed -- fixed or the thread is resolved with a reason. In many cases, an agent will fix the problem overnight so the author returns to a PR that's already been through another review pass.

#### 3. Security review that can block

We also run an automated security review. No PR can be merged while there is still an open finding (either from the code review or the security review). The author can either fix the issue or close the thread with a short reason (how we deal with a false positive).

A finding will be auto-closed if a subsequent commit addresses the problem. You can set up the same thing with the open-source security review GitHub Action, or the /security-review command. See automated security reviews in Claude Code for a guide on how to set this up.

#### 4. Automated checks that block

Standard checks: lint, type checks, tests on all platforms, build. (We wrote about how we scaled CI here.) A typical CLI PR can have dozens of checks run before anyone looks at it. The PR template has questions about how the change was tested and how to revert it. Claude can answer those for you, but the author is responsible for reviewing them.

#### 5. Human approval, scaled by risk

Some changes are more risky than others (e.g. a docs fix vs. an auto-updater change), so they require different levels of review.

*FIG C — figure not included in the supplied text.*

The tier is determined by the change, not the author. A classifier determines the risk level based on the change. Another classifier determines if a particular change actually requires another approval, even if the tier does not say it does. Some paths always require another approval -- anything marked as sensitive by owners, and any CI workflow file.

Only authors on the repo's trusted list receive relaxed review requirements, and that's generally the team that owns the repo. All others require a second person to approve. Agent approvals don't count as human approvals. Automated review can clear a low-risk change, but it can't stand in for a human when one is required.

The author of the change is responsible for it, so if an agent authors a PR the operator of the agent is always counted as one of the required reviewers. A PR approval is only good for one commit. If a new commit lands that can't be trusted (e.g. an agent pushed something, or someone resolved a merge by hand), the PR must be reapproved.

#### 6. Merge queue, feature flags and staged rollouts

The merge queue ensures that all the checks run on main with the change applied. This prevents merging two successful PRs into a broken main. Typically, new features are rolled out behind a feature flag, with Anthropic employees getting access first. Because we use the product extensively, we often notice regressions before our users do.

When we roll out publicly, changes go to the latest channel first, and the stable channel trails behind.

#### 7. Fast feedback and rollback

Some bad merges will inevitably make it through. This is our last line of defense, focused on identifying these as quickly as possible. Changes behind feature flags can be disabled without deploying.

Claude Code runs a weekly on-call rotation and any incident reviews involve looking back to see what layer should have caught the problem. It's still up to the author and on-call to notice bad merges, in addition to monitoring the revert and incident dashboards. We don't yet have circuit breaker mechanisms that adjust approval requirements based on these, but it's something we're looking into as we're making progress toward less human intervention in merging.

One team member noted that slowing down and reducing output can actually improve accuracy, but that's mostly because the amount of work being done decreases overall. Our priority is really on improving our ability to identify and correct issues quickly.

### How we make the reviewer better

Our code review process is an ongoing cycle of improvement:

We use incidents as an evaluation metric. The team collected incident-causing PRs, their fix-forwards and reverts, and had the engineers who understand the codebase verify the location and correctness of each bug. The review system is evaluated daily against this collection.

*FIG D: Our incidents are the eval — figure not included in the supplied text.*

Every incident adds to the collection and every change to the review system is evaluated against the entire collection.

To measure noise, we observe how humans react to the review comments. It's easy to improve our bug-finding rate if we're okay with reporting lots of non-bugs, so this needs to be regulated. We categorize each review comment into how the person on the PR handled it: fixed the issue, rejected it, clarified it as intentional, or decided it didn't matter. Additionally, we run the review system on PRs we know to be clean and observe how often the system reports something that would have resulted in a harmful change.

Our stated priorities are first, detecting real bugs, and second, reducing the number of review cycles.

It's more costly for an author to have to deal with a review comment when they're an agent. It only takes a second for a human to dismiss a nit, but when an agent has to address it, this results in another commit, and another cycle of review.

The review process must converge. It's possible for an agent author and an agent reviewer to cycle forever. We observed one PR in our CLI project cycle more than fifty times overnight, due to the back-and-forth between the agent author and the agent reviewer. This cycle was stopped manually, but it could have gone on indefinitely.

When we ran git blame on what the review system kept flagging, ~59% of it was code that had been there since its first pass. Essentially, the review system was rarely finding new bugs, but finding a few more old ones on each cycle.

We made this worse because we had gotten into the habit of running several review cycles by default, because each cycle can find a different bug. While it can be useful to iterate through several review cycles for a high-risk change, it's not needed for every PR. Our team started tracking the number of cycles-to-pass in addition to recall, and updated re-review to:

- Limit the number of cycles. The review system asks the author to re-evaluate the approach after three cycles.
- Limit re-review to just diff after the initial cycles.
- Specify the class of bugs, so the author can correct all of them, not just one line.
- Avoid re-reporting issues already observed.

The review agents are also run on the current codebase overnight, helping us identify historical bugs before they propagate.

*FIG E: Review that converges — reduction in the average number of review rounds per internal pull request after Convergence. Figure not included in the supplied text.*

### Humans in the loop

Having a senior engineer stop working to review a common error is an expensive process compared to automating that process. Human reviewers are still essential for some tasks:

- Should we even build this? Deciding whether or not to build something, setting the vision, taste, and goals for the product.

One team that claims they have solved the bottleneck of code review still performs human review for changes from outside the team to ensure that it is the right thing to build.

- Auditing dangerous code (billing, auto-updater, CI workflows).
- Architecture review, because those choices set the conventions others follow.
- Verifying proofs (test output, commands run, screenshots, reviewer comments). If you can't describe what the checks would miss, don't ask for a 👍, you need a real review!
- Taking responsibility. A person answers for every change that ships, whoever typed it.

### Team context

Code review has always served the dual purpose of communicating codebase changes. Reading the diff of a colleague's change is how people usually understand what has changed, and how the codebase works. If the bulk of the reading is done by machines, what becomes the way to learn the codebase?

We don't have any formal mechanism for this. No member of the team has a full mental model of Claude Code in their head, nor do we think anyone needs to. Rather, when anyone wants to learn about a piece of the codebase, they ask Claude to generate an explainer about that exact slice. It only takes a few minutes and the explainer is always up to date.

*FIG F: If machines do most of the reading, how does anyone learn the code? Figure not included in the supplied text.*

For some of us, we go the extra step and have Claude generate a mini artifact that visualizes this area and teaches it in our preferred style.

This is a better way to focus our human attention than reading trivial diffs line by line, which teaches you very little (e.g. a one-line copy change). Creating an explainer about the module you're going to change teaches you a lot.

Plus, we're generally open by default, working in open Slack channels, and seeing what others are building as they build it.

### "You land it, you own it"

If you merge a small or medium change, and something still goes wrong, the general expectation is that you usually fix it yourself. There are a few reasons why this doesn't spiral out of control:

- Small changes that are easy to review, debug, and revert.
- Everything can be reverted. Feature flags, reverts, and staged rollouts can reverse most mistakes in minutes.
- Blast radius sets the bar. More expensive code gets more eyes and validation.
- Regressions are surfaced quickly by telemetry and internal usage.
- It's not a blame game. The person who fixes the issue owns it because they have the most context. Incident reviews consider the system.
- Plus, much of the team shares responsibilities by working in open channels. Anyone can see what others are building, join in on the conversation, or have Claude look for gaps. Feedback also comes from non-code owners. That openness is a big part of why quality stays high without a gate on every line.

### Changing course

With agents, it is cheap to start new work, but sometimes you shouldn't. This typically arises when someone in the channel calls out the proposed change as an invalid path (citing previous decisions or suggesting a better path), and the author either closes the PR or changes the implementation.

Because it was easy to write the code in the first place, it doesn't feel like a loss to close the PR. The key is to pivot early in the thread, instead of waiting until the end to make a blocking comment on a finalized PR.

### How to implement

Most of the components of this approach are already available to your team.

#### Before the pull request

- Give the agent a checklist of checks it can run. List these checks in a short CLAUDE.md file.
- Set up the agent to call formatters and linters via hooks.
- Run /code-review and /security-review locally or have a new-context subagent review the changes.
- Create a REVIEW.md, and use it to track recurring review issues.

#### On every pull request

- Enforce CI.
- Update your PR template with "Testing", "Risk" and "How to revert".
- On one repo, add an AI reviewer (Code Review for Claude Code, or the Claude Code GitHub Action), and iterate on your REVIEW.md for a few weeks before rolling it out to more repos.
- Add an automated security review.
- Require that all review threads be resolved before merging.
- Apply review rigor according to risk: a quick pass for routine changes, and a thorough review for high-risk areas (where bugs are expensive). Code Review has Quick, Standard and Deep levels.
- Limit the number of review rounds, and after a few rounds, just review the new diff.

#### Approval

- Define risk levels, which are set based on the change, not the author. Start strict, and progressively relax as you see evidence.
- Reserve lenient approval paths for trusted authors.
- Bot approvals cannot be used to satisfy a required approval. Dismiss any approvals when new commits are pushed.
- Designate humans as the approvers for code and policies controlling auth, billing, CI, and release workflows, as well as installers. Use CODEOWNERS and branch protection for this.

#### Merging and post-merge

- Set up a merge queue.
- Experiment with feature flags.
- Launch to internal users first.
- Roll out in stages.
- Create a one-step revert mechanism.
- Build a set of evals by logging incidents and reverts.
- Rescore the reviewer any time you change its prompts, tools or model.
- Track human effort, using reverts and incident rates as guardrails.

### Where this is headed

Code Review was announced with the intention that the final approval decision would still be made by a human. All the product does is post its findings. But in our own repos, we are going further: Owners are deciding which low-risk changes can be merged automatically when the automated checks pass. And this boundary will continue to evolve.

So whenever our reviewers miss something, we ask ourselves what wasn't in the model's context, and turn that into a CLAUDE.md file, a skill or a new check. And we haven't changed our goal: To reduce the amount of human effort per change while keeping our revert rate no higher than it is now.

So if you also allow agents to create pull requests, please let us know what checks you've automated, what requires a human, and what we're getting wrong.

A rewrite of our original article and checked with Pangram.
