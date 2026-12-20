---
layout: single
title: "写作建议：从研究问题到论文表达"
permalink: /talks/paper-writing-guide/
author_profile: true
hide_site_footer: true
talk_article: true
pinned: true
date: 2026-11-30
last_modified_at: 2026-12-20
reading_minutes: 28
article_author: KiNavi
description: "论文写作、科研图表与投稿指南，包含航海及交叉领域期刊的分区、适合投稿的稿件类型和大连海事大学 CARSI 文献检索方法。"
---

作者：KiNavi · 发布：2026-11-30 · 更新：2026-12-20 · 预计阅读：28 分钟

这篇文章面向正在准备毕业论文、学位论文和期刊论文的本科生、研究生，整理论文写作和研究指导中的常见问题。正文中的六章结构主要适用于方法类期刊论文，学位论文可以据学校要求展开。投稿时，目标期刊的文章类型和作者指南优先。

## 先记住这几件事

- 先明确研究问题，再确定方法和实验。每个重要结论都要有可追溯的证据。
- 标题默认回答一个问题：用什么创新方法解决什么核心科学问题？
- 摘要按背景与问题、方法、实验结果、研究意义四部分组织。
- 引言每段围绕一个核心论点，通过相关研究逐步建立研究必要性。
- 方法、公式、架构图和实验应相互对应，不能各自描述一套内容。
- 写作 Skill 用于检查结构和改善表达，研究判断与事实核查仍由作者负责。
- 航海方向优先从[表 2 航海类](#maritime-journals)选刊。大连海事大学同学可通过[学校统一认证访问学术资源](#dmu-carsi)。

## 一、论文写作从研究问题开始

建议学生开始写论文前，先用一页纸回答五个问题：研究对象是什么，现有方法在哪里失效，失效的原因是什么，准备怎样解决，以及什么实验能够说明解决有效。

以船舶导航为例，多源数据融合是一个研究方向，尚不足以构成清晰的问题。进一步限定到 AIS 延迟和视觉遮挡条件下的船舶身份关联，问题才逐渐具体。还需要解释：误关联是由时间不同步、空间投影误差还是目标外观相似造成的？准备改进的机制究竟针对哪一种原因？

本科生首先应把问题范围、实现过程和评价结果做扎实。研究生还应进一步回答，方法带来了什么可推广的新认识，为什么有效，以及在什么条件下失效。不同阶段的要求可以有所区别，但证据真实、表述准确和工作可复现是共同要求。

建议按照以下顺序推进：

1. 阅读目标领域的代表性论文，整理问题、假设、方法、数据、评价指标及局限。
2. 建立研究问题和证据的对应表，明确每项主张由什么实验支撑。
3. 先完成方法设计、关键实验和核心图表，再组织正文。
4. 通常先写方法和结果，再写讨论、引言、摘要，最后校准标题。
5. 完稿后反向检查：标题承诺的问题，摘要中的结论，正文中的实验是否一致。

这里的先后顺序允许迭代。实验过程中发现假设不成立，应据此修改研究判断，并保留负结果。

## 二、标题体现方法创新和核心问题

除非另有明确要求，我建议所有论文都先按这个思路拟题。**用什么样的创新方法解决什么样的核心科学问题？**

先把问题写成一句问话。两艘船交会时，迟到的 AIS 位置可能离另一艘船的影像更近，怎样才能保持身份关联？再写出自己的解决办法。如果创新在于根据报告时延调整匹配范围，题目可以写成 **基于时延自适应门控的交会船舶 AIS 与视频身份关联方法**。

试着删掉题目中的时延自适应。删掉以后，读者还知道你的方法与固定门控有什么区别吗？如果保留这几个字，实验就要比较不同报告时延下两种门控的表现。这样，拟题时就能确定一组关键对照实验。

| 标题表达 | 需要进一步思考的地方 |
| --- | --- |
| 基于人工智能的船舶避碰研究 | 人工智能范围太宽，避碰中的具体困难也不清楚 |
| 基于深度强化学习的船舶避碰方法 | 指出了技术路线，但还需要体现研究问题和机制贡献 |
| 面向受限航道船舶避碰的剩余安全操纵能力约束决策方法 | 明确了应用情境、关键机制和决策问题，仍需正文证据支撑 |

以上是标题组织示例，不代表对应研究已经完成。把常见模型、注意力模块或数据源的名称堆在一起，通常不足以解释创新性。标题中保留的每个限定，都应在方法和实验中有对应内容。

创新可以来自新的问题形式化、可解释机制、理论性质、验证设计或可靠性改进。不要为了标题显得复杂，给已有操作重新命名。写综述、数据论文或政策研究时，也可以从分析框架、测量方法或识别策略入手，说明它能回答什么问题。

## 三、摘要统一按四部分组织

建议学生的摘要按照下面四部分写。它们是论证顺序，不一定要分成四个自然段，最终格式以目标期刊要求为准。

| 部分 | 应回答的问题 | 写作要求 |
| --- | --- | --- |
| 背景与问题 | 谁需要这项研究，困难出在哪里？ | 从应用需求切入，说明问题的后果和研究动机 |
| 方法 | 新方法如何解决上述困难？ | 交代关键步骤及其因果关系，尽量少放数值 |
| 实验结果 | 在什么条件下，比谁好多少？ | 优先给出两项最能说明贡献的量化比较 |
| 研究意义 | 结果能支持什么应用？ | 明确使用者、场景、可改善的环节和工程价值 |

**第一句可以比研究问题宽一层。** 例如，先说明港区值班人员需要把画面中的船舶与其身份信息对应起来，再解释交会时位置错位可能导致船名标错。读者理解了后果，自然会关心怎样处理迟到的 AIS 报告。

**方法部分要给读者足够的信息来理解创新。** 只说提出一种自适应关联方法，读者还不知道什么在变。可以写成：将最近一次 AIS 报告的位置外推到视频帧时刻，根据外推误差调整候选范围，再利用连续帧的运动方向排除不一致的候选船舶。采样频率、阈值和训练轮次留在正文交代。

**结果部分优先选能相互补充的两个指标。** 例如，缩小候选范围可能减少误配，也可能漏掉更多船舶。把误配率和召回率放在一起，读者才能判断代价。下面是一段写法示例，方括号内应填入同一测试集上的实测值。

> 在[测试航段及交会条件]下，与固定门控相比，自适应门控使误配率从[A]%降至[B]%，召回率从[C]%变为[D]%。

误配率从 10% 降至 8%，可以写成下降 2 个百分点或相对下降 20%。两种写法的分母不同。摘要中保留基线值和改进后的数值，读者可以直接判断变化大小。

**最后一句写明结果能用在哪里。** 如果只验证了身份关联，可写成：该方法可用于港区视频回放中交会船舶的身份标注，帮助值班人员核对船名与航迹。若要进一步声称缩短了核对时间，还需要测量人员完成同一任务所用的时间。

摘要写完后，逐句核对正文。没有做过的实验、没有检验的机制、没有实际比较的优势，都不能提前写成结论。

## 四、引言每段完成一个论证任务

引言需要让读者理解研究问题为何重要、已有工作解决到了哪里，以及本文为何采用当前方案。段落不宜过长，每段有一个核心论点，后面的句子围绕它提供依据、解释或推导。

建议按下面的逻辑组织，但不要机械地规定每个任务只能占一段。

| 论证任务 | 建议内容 |
| --- | --- |
| 建立研究情境 | 说明问题出现的场景、影响对象和实际后果 |
| 解释科学困难 | 说明哪些不确定性、约束或机制使问题难以解决 |
| 评价已有研究 | 从不同技术路线梳理已有能力和适用条件 |
| 确定尚未解决的问题 | 指出哪些条件仍未覆盖，以及为什么影响结论 |
| 引出本文方案 | 说明需要什么机制，以及它与前述困难的对应关系 |
| 贡献和文章布局 | 归纳可验证贡献，并简述后续章节安排 |

研究意义可以从多个角度论证。例如，安全角度关注误判的后果，方法角度关注现有假设是否成立，工程角度关注实时性和数据缺失，推广角度关注跨场景适用性。各个角度应共同支撑一个研究问题，避免分别引出互不关联的课题。

篇幅允许时，引言可以写十几段，必要时展开到二十段。先写出每段的首句，再看上一段留下的问题能否由下一段接住。例如，第一段解释船名错配的后果，第二段分析 AIS 报告时延如何放大位置偏差，第三段讨论固定匹配范围在交会时为何难以兼顾误配与漏配。下一段就可以引出动态调整匹配范围的依据。

**引用要跟着论断走。** 评述已有研究的段落，每段可安排约 5–6 篇文献。例如，介绍两项工作如何做时间对齐时，分别在相应方法后引用。接着比较另外两项工作的误差假设，再用一两项实测研究说明这些假设在什么条件下会失效。不要等到段末才把六篇文献放在一个括号里。陈述本文贡献时无需凑数。

选文献时，在相关性和证据质量相当的情况下，我优先推荐一区、二区高水平订阅制期刊的论文。按全文去重统计，同一期刊原则上最多选 5 篇。超过时检查是否遗漏了其他期刊中的不同观点，同时保留不可替代的原始研究、标准和数据来源。

评价他人工作，要说明其解决了什么、依赖什么条件、在本文情境下还缺少什么。不要用现有研究均未考虑之类的绝对判断代替检索和比较。

引言最后一段集中写贡献和布局。贡献通常归纳为两到三项，并分别对应方法机制、理论分析或实验发现。采用了某模型、建立了某系统、绘制了某界面，属于工作内容，是否构成贡献还取决于其新增知识和证据。

完成引言后，把每段压缩成一句话，连起来阅读。如果论证链条不完整，优先重组段落，再修改措辞。

## 五、正文采用清楚的六章结构

对于本文讨论的方法类论文，建议从 Introduction 到 Conclusion 控制在六章以内。下面是常用安排，目标期刊有明确要求时按其规范调整。

| 章节 | 建议标题 | 核心任务 |
| --- | --- | --- |
| 第一章 | Introduction | 说明研究问题、必要性、方案和贡献 |
| 第二章 | Related Work / Literature Review | 评价相关路线，建立本文与已有工作的联系 |
| 第三章 | Methodology 或具体方法名称 | 定义问题并解释方法、推导和实现 |
| 第四章 | Experiments and Results | 交代评价设计并呈现实验结果 |
| 第五章 | Discussion | 解释发现、适用条件、局限和改进方向 |
| 第六章 | Conclusion | 概括具体工作、关键数值结论和研究意义 |

### 第二章：相关工作或文献综述

Related Work 侧重与本文直接相关的研究及其差异，Literature Review 可以覆盖更系统的文献组织。如果引言已经有充分综述，第二章可以侧重相关方法比较，或调整为问题定义和数据说明，减少重复。

不要按照作者名单逐篇介绍。按照问题或机制组织，例如时空对齐、跨模态关联、不确定性处理三条路线。比较时统一维度，让读者看到方法假设、数据条件、评价方式和未解决的问题。

只有实际执行了明确的检索、筛选和质量评价程序，才适合将综述称为系统性综述。

### 第三章：方法论

标题可以使用 Methodology，也可以直接命名核心方法。二级标题一般不超过三个，例如问题定义、核心机制、求解与实现。复杂内容可以通过段落和必要的三级标题展开，避免把一个连续过程拆成大量小节。

方法章需要有足以表达创新机制和理论贡献的数学推导。符号、假设、目标函数、约束、优化过程及性质分析应形成对应关系。重要公式要说明各项含义、成立条件和具体作用。

公式推导应着重讲清楚关键机制。过于简单、没有解释作用的公式不必单独列出；也不要通过展开常识性运算或增加符号制造复杂度。标准评价指标在定义不可缺少时，仍应准确说明或引用。

**架构图或流程图是方法章的核心图，需要精心绘制。** 图中至少应让读者辨认输入、关键模块、信息流、训练或推理过程以及输出。创新模块应有清楚的位置，图中的名称、变量和步骤与正文一致。

画图前先写出与基线的差别。以身份关联为例，基线使用固定半径，本文用时延和预测误差决定候选范围。图中要能看出这两个量从哪里来、如何改变候选集合、候选集合又怎样影响最终匹配。推导重点放在误差如何传递到门控边界。如果创新集中在候选筛选和冲突处理顺序，可以用算法伪代码写清输入、判断条件、无匹配时的处理及输出。

建议先按期刊栏宽排好主图，统一字体、线宽和箭头方向，用一种强调色标出新增机制。期刊允许时，可以用 ChatGPT 生成架构示意图，逐项核对文字、符号和连接关系，放大检查乱码、断线和重复模块。交付高清 PNG、TIFF 或符合期刊要求的 PDF，不生成可编辑 SVG。定量结果始终由实测数据和脚本绘制。

架构图必须对应真实实现。避免用大量装饰图标、渐变背景和交叉箭头占据空间。评阅者应能顺着图理解方法，再通过公式和文字核查细节。

### 第四章：实验及结果

图表要丰富，但每张图都应回答一个具体问题。建议围绕性能比较、机制消融、鲁棒性、效率和失败案例构建证据，而不是反复展示同一组指标。

实验设置需要交代数据划分、基线、参数选择、计算条件和评价指标。时间、船舶身份或场景可能带来数据泄漏时，要说明隔离方式。比较结果应采用一致的评价口径，并在需要时报告重复运行和不确定性。

主结果表和消融表至少安排四列。只有方法、准确率、耗时三列，读者很难判断哪个模块起了作用。下面是一个可以直接用于规划实验的表头，假设两项改进能够独立开关。破折号表示待测。

| 实验组 | 自适应门控 | 连续帧约束 | 误配率 ↓（%） | 召回率 ↑（%） | 单帧耗时（ms） |
| --- | --- | --- | --- | --- | --- |
| 固定门控基线 | 关 | 关 | — | — | — |
| 仅调整门控 | 开 | 关 | — | — | — |
| 仅增加时序信息 | 关 | 开 | — | — | — |
| 完整方法 | 开 | 开 | — | — | — |

读表时先比较前两行，再比较后两行。如果两次加入自适应门控带来的变化不同，就要分析它与连续帧约束的相互影响。再画一张按报告时延分组的性能曲线，标出各组样本数，最后选取同一交会过程的连续画面，叠加候选范围和匹配结果。表格回答平均改善多少，曲线说明改善集中在哪些条件，画面帮助解释身份切换发生在哪一帧。

建议学生尽量避免把缺乏分析的散点图作为主要结果展示，优先根据问题选择更明确的图型。图型本身不能判断是否由 AI 生成；如果研究的核心是相关性、校准或预测残差，散点图仍可能是合适选择。

| 要回答的问题 | 可以考虑的表达 |
| --- | --- |
| 随时间或参数怎样变化 | 折线图及必要的区间带 |
| 不同方法之间差多少 | 表格、点区间图或有误差线的柱状图 |
| 误差分布和长尾如何 | 箱线图、经验累积分布图或分布图 |
| 不同条件下表现如何 | 热力图或分面图 |
| 方法为什么成功或失败 | 轨迹、案例对照、局部放大和失败分析 |

所有定量图都从真实数据生成，并保存绘图脚本。轴标签、单位、样本量、误差条含义、颜色和图例要完整。导出后按实际刊物尺寸检查可读性。

#### 从论文样例学习结果图的设计

[figures4papers](https://github.com/ChenLiu-1996/figures4papers) 收集了 Chen Liu 用于论文的 Python 绘图脚本和成图，涵盖方法比较、组成结构、学习曲线、趋势图等。学习时应先确定图要回答的问题，再参考相应脚本的数据组织、图例、颜色和排版；原图中的数据和结论属于原研究。

**样例一：多方法性能比较。** 适合回答不同方法在相同测试条件下的表现差异，例如比较船舶检测方法在不同数据集上的召回率。先统一数据划分、指标定义和统计口径，再按数据集或任务分组；方法使用一致的颜色，基线与本文方法保持清晰区分。柱状图通常从零起轴；需要呈现较小差异时，可考虑点区间图并标注范围。误差线必须对应实际重复实验或统计区间，在图注中解释其含义。

![论文方法比较柱状图示例](https://raw.githubusercontent.com/ChenLiu-1996/figures4papers/main/figure_ImmunoStruct/figures/bars_comparison_IEDB.png)

*图示来源：[Chen Liu，figures4papers：ImmunoStruct 方法比较](https://github.com/ChenLiu-1996/figures4papers/tree/main/figure_ImmunoStruct)，原图未修改；项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。可查看 [绘图脚本](https://github.com/ChenLiu-1996/figures4papers/blob/main/figure_ImmunoStruct/plot_bars.py) 和 [数据文件](https://github.com/ChenLiu-1996/figures4papers/blob/main/figure_ImmunoStruct/raw_data.py)。*

**样例二：学习曲线和参数变化。** 适合回答训练过程是否稳定、数据量或关键参数变化如何影响性能。例如比较不同训练样本量下 AIS 与视觉关联方法的准确率。横轴写明样本量、训练轮次或参数名称，纵轴写明指标及单位；多组实验使用相同的轴范围和尺度。若展示区间带，应注明它代表标准差、置信区间还是其他统计量，并说明重复次数。

![论文学习曲线示例](https://raw.githubusercontent.com/ChenLiu-1996/figures4papers/main/figure_MACL/figures/exp_sub_learning_curves.png)

*图示来源：[Chen Liu，figures4papers：MACL 学习曲线](https://github.com/ChenLiu-1996/figures4papers/tree/main/figure_MACL)，原图未修改；项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。参考 [绘图脚本](https://github.com/ChenLiu-1996/figures4papers/blob/main/figure_MACL/plot_exp_sub.py)。*

**样例三：时间趋势图。** 适合呈现船舶流量、事故数量或研究主题随时间的变化。先确认统计时间窗口、样本来源和缺失数据处理方式，时间间隔应与实际观测一致。若数据量随年份变化，区分绝对数量和占比；不要把缺失值直接填成零。图注应说明统计口径，避免从相关趋势直接推断因果关系。

![论文时间趋势图示例](https://raw.githubusercontent.com/ChenLiu-1996/figures4papers/main/figure_ophthal_review/figures/trend_by_month.png)

*图示来源：[Chen Liu，figures4papers：时间趋势图](https://github.com/ChenLiu-1996/figures4papers/tree/main/figure_ophthal_review)，原图未修改；项目采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。参考 [绘图脚本](https://github.com/ChenLiu-1996/figures4papers/blob/main/figure_ophthal_review/plot_trend.py)。*

制作自己的结果图时，可按以下步骤操作：

1. **明确问题和数据。** 写出图要支撑的一句话结论，整理数据表中的方法、场景、指标、单位和重复实验结果。
2. **选择表达方式。** 比较方法可用表格、柱状图或点区间图；变化趋势可用折线图；分布和异常值可用箱线图或经验累积分布图。
3. **阅读并调整脚本。** 从对应示例出发，替换为真实数据，修改坐标、图例和颜色；统一同一篇论文中的方法名称、颜色与符号。
4. **检查证据和可读性。** 核对数值、单位、误差线、样本量和图注；按期刊最终单栏或双栏尺寸检查字体、线条和颜色区分。
5. **保存可复现材料。** 保存原始数据、数据处理及绘图脚本，导出适合投稿的 PDF 矢量图，并按期刊要求提供 PNG 或 TIFF。

figures4papers 也提供 [scientific-figure-making](https://github.com/ChenLiu-1996/figures4papers/tree/main/scientific-figure-making) Skill 及设计说明。可以将仓库放在本地，在 AI 编程工具中指定该目录及真实数据文件，请工具生成绘图脚本，再自行运行和检查。例如：

> 请参考 figures4papers 中 scientific-figure-making 的设计规范，为提供的实验数据编写 Python 绘图脚本。比较各方法在不同测试场景下的召回率，保留真实数据和全部实验条件；仅在提供重复实验结果时绘制误差线，并在图注中说明其定义。输出脚本、PDF 矢量图和 PNG 预览，检查坐标单位、图例及实际投稿尺寸下的可读性。

仓库采用 CC BY-NC 4.0 许可。参考和复用其中的代码、图像时，应核对许可及原论文素材的权利情况，按要求注明来源；涉及商业用途或期刊再出版时，应进一步确认授权。论文中的结果图应使用自己的实验数据重新绘制。


### 第五章：讨论

讨论应解释结果为什么出现，以及它改变了什么认识。可以先概括主要发现，再说明与原假设、已有研究或实际应用的联系，分析适用条件和局限，最后给出有针对性的完善方向。

局限要具体。例如低能见度样本不足，会影响对极端条件性能的判断；单一港区验证，会限制跨区域推广的结论。未来工作要对应这些问题，说明准备补充什么数据或改变什么机制。

不要只写仍有很大提升空间，也不要为缺失实验反复辩解。真实的负结果同样有价值，特别是它能揭示方法的边界时。

### 第六章：结论

结论默认写成一个完整的自然段，篇幅比摘要稍长，逐项回应摘要提出的问题。先说明解决的问题和完成的方法，再给出最重要的实验结论，最后说明研究意义及关键适用范围。

与摘要相比，结论可以给出更完整的数值论证，例如不同条件下的效果、相对基线的变化、计算代价或区间范围。所有数字必须已在正文出现并得到解释，不能在结论中首次提出新结果。

写完结论后，遮住摘要再读一遍。如果读者仍能说出方法在哪些条件下有效、哪项对照支撑这一判断、工程应用需要付出什么代价，这一段就有了独立的信息价值。例如摘要报告误配率和召回率，结论可以进一步说明不同报告时延下的差异、消融结果对机制的解释，以及增加的单帧耗时。

## 六、写作中的用词规范和五项检查

论文语言应直接、具体，并与证据强度一致。不建议学生用绝对禁用词表机械替换全文。下面的词句是重点审查对象：若没有具体作用或证据，就删除或改写。

| 常见问题 | 重点审查的表达 | 修改方向 |
| --- | --- | --- |
| 空泛背景 | 随着……飞速发展、近年来受到广泛关注 | 直接说明研究对象和具体问题 |
| 夸大宣传 | 首次、开创性、颠覆性、卓越、革命性 | 用可核实的差异和结果说明贡献 |
| 模糊优势 | 效果良好、明显提升、显著优于 | 写明指标、比较对象和实际幅度；统计显著性需有相应检验 |
| 无效弱化 | 似乎可能、初步尝试、在一定程度上 | 已直接观察的结果直接陈述，真实的不确定性保留 |
| 预先辩解 | 受条件所限所以……、虽然仅仅……但仍…… | 说明条件、已有结果和局限的具体影响 |
| 英文套语 | delve into、pave the way、revolutionary、groundbreaking | 用具体动作、对象和证据替代 |
| 机械强调 | 不仅……而且……、这并非……而是……反复出现 | 直接陈述需要建立的关系 |

科学术语不应因为出现在清单里就全部删除。例如 significant 在统计语境中可以使用，novel 也需要结合期刊习惯和比较依据判断。专业概念、必要限定和文献原题应准确保留。

每次修改后检查五类问题：

1. **过度叠加。** 一句话装入太多定语、机制和结论，读者难以辨认推理顺序。拆开表达，保留不同事实之间的关系。
2. **过度保守。** 已有直接证据，却连续使用可能、似乎、一定程度等弱化。让语气与证据一致。
3. **防御性辩解。** 面向假想审稿人不断解释为何没有做某项工作。改为陈述研究条件和证据范围。
4. **过度贬低。** 使用仅仅、勉强、只能提供有限参考等笼统自评。说明具体完成了什么和哪里仍受限制。
5. **AI 模板化。** 空泛开场、重复总结、句式雷同、抽象口号和自造术语。用学科常用表达组织实际论证。

例如，下面一句话的问题在于没有可核实信息：

> 本文提出了一种具有卓越性能的全新智能框架，显著提升了复杂场景中的系统表现。

可以改成：

> 本文在关联模型中加入时间延迟补偿，并通过消融实验评价其对船舶身份误匹配的影响。

如果有实际结果，再补充具体数值。润色过程中不得改动数据、单位、比较对象、公式含义、引用及必要的条件限定。

## 七、写作和绘图 Skill 怎样使用

建议学生使用 Skill 辅助检查，但每次都要限定输入材料、允许修改的范围和输出形式。先完成论证结构和证据检查，再进行语言润色，最后核对事实和引用。

### 两个优先推荐的文字 Skill

| Skill | 适合的任务 | 使用方式 |
| --- | --- | --- |
| [AIScientists-Dev/academic-humanizer](https://github.com/AIScientists-Dev/academic-humanizer) | 学术段落的表达、主张与证据匹配 | 优先用于摘要、引言、方法解释和讨论的润色 |
| [blader/humanizer](https://github.com/blader/humanizer) | 通用文章的模板表达、重复和生硬句式 | 适合介绍、博客和一般文字；用于论文时增加学术保真要求 |

两者都是编辑辅助工具，不负责产生研究发现。使用时以清晰、准确为目标，不以检测分数为写作标准。涉及 AI 辅助的使用披露，遵守学校和目标期刊的规定。具体安装方法以各仓库 README 为准；不同工具的技能目录和调用方式可能不同。

安装后先用一小段文字测试。检查它是否能保留数值、引用和限定，再处理整个章节。不要让多个润色工具连续改写同一段，直到自己也无法解释原意。

下面是一条可直接使用的学术编辑任务说明：

> 请按 academic-humanizer 检查以下段落。先指出逻辑跳跃、空泛措辞和主张强于证据的位置，再给出修改稿。保留数字、单位、公式、引用键、负结果和必要限定；不得添加实验结果或参考文献。最后列出实质性变化和需要作者核实的问题。

对于 humanizer，可以补充：保留学术语域，不加入个人经历、情绪或口语化表达。工具推荐的通用风格不一定适合期刊论文。

### 结构检查和科研绘图需要单独安排

语言润色不能替代结构检查。结构任务应先提供研究问题、目标期刊要求、章节提纲和核心图表，请工具检查问题、方法、实验和结论是否对应。

绘图任务则需要提供真实数据、图所支持的结论、变量和单位、样本量、误差条含义、尺寸以及导出格式。架构图还需要方法说明和模块之间的真实关系。图表 Skill 可以帮助组织和检查表达，数据图应由可复现的脚本生成。

一个合适的绘图任务说明是：

> 根据给定实验数据绘制方法比较图。先确认比较口径、样本量和误差条定义，再选择图型。保留全部数据，不生成缺失值，不省略失败条件。输出绘图脚本、矢量文件和预览，并按论文实际尺寸检查文字是否可读。

可参考 [nature-skills](https://github.com/Yuan1z0825/nature-skills) 中的写作和绘图工作流，但应按具体投稿期刊调整，不能把某一种期刊风格作为所有论文的统一要求。定量结果图不应由图像生成工具编造或补齐。

## 八、可进一步学习的开源资源

下列 Star 数为 2026-11-30 查看 GitHub 页面时的约数，后续会变化。它们反映社区关注程度，不代表学术有效性。除明确标为 Skill 的项目外，其他项目属于绘图工具或资料集合。

| 项目 | 约 Star 数 | 类型及建议用途 |
| --- | --- | --- |
| [blader/humanizer](https://github.com/blader/humanizer) | 75.1k | 通用文字编辑 Skill，重点学习如何识别模板表达 |
| [Yuan1z0825/nature-skills](https://github.com/Yuan1z0825/nature-skills) | 55.5k | 写作与科研绘图 Skill 集合，按任务和目标期刊选择 |
| [ChenLiu-1996/figures4papers](https://github.com/ChenLiu-1996/figures4papers) | 12.7k | 论文图表示例、Python 脚本及科研绘图 Skill，适合学习并改造结果图 |
| [garrettj403/SciencePlots](https://github.com/garrettj403/SciencePlots) | 9.4k | Matplotlib 科研绘图样式库，用于统一图形样式 |
| [AIScientists-Dev/academic-humanizer](https://github.com/AIScientists-Dev/academic-humanizer) | 6.7k | 学术文字编辑 Skill，适合证据约束下的表达检查 |
| [writing-resources/awesome-scientific-writing](https://github.com/writing-resources/awesome-scientific-writing) | 1.0k | 科学写作工具和资源清单，用于了解文档工作流 |

建议从真实写作任务入手：选一段摘要、一张结果图或一个章节提纲，明确问题后使用对应工具，并逐项审阅修改。工具数量增加，不会自动改善研究质量。

## 九、投稿期刊怎么选

本组研究涉及船舶视觉与 AIS 融合、多站雷达、会遇态势理解与避碰、电子海图与 S-100、智慧航标、船舶自主航行治理和航海教育。近年论文中，远距离小目标检测和时序态势理解发表在 Ocean Engineering，船舶精细分割与 AIS–视频关联发表在 Journal of Marine Engineering & Technology，航标沉石位置反演发表在 Ships and Offshore Structures，结合电子海图拓扑的船舶轨迹预测发表在 Journal of Ocean Engineering and Science。学生可以先看这些文章如何提出问题、选择验证场景和解释结果，再查目标刊近期同类论文。[本组论文与研究成果]({{ '/publications/' | relative_url }})

先写出稿件最重要的一句话，说明研究解决了什么问题，以及哪项结果支持这个结论。用表 1 找到对应方向，**航海方向优先查表 2**。当核心贡献落在融合方法、遥感、测量、系统安全、运输环境或教育技术时，同时查表 3。

### 表 1 按论文的核心贡献选刊

| 论文的核心问题 | 优先查阅的期刊 | 投稿前重点核对的证据 |
| --- | --- | --- |
| 船桥小目标感知、雷达与 AIS 关联、低能见度交通监测 | Ocean Engineering、JMET、IEEE Journal of Oceanic Engineering | 实船或实港数据、跨场景表现、误检漏检、处理时延 |
| COLREGs、受限水域避碰、VTS 预警、世界模型或 VLA | Ocean Engineering、The Journal of Navigation、JMET。若研究贡献可迁移到其他交通系统，再看 IEEE T-ITS、TR Part C | 会遇与航道约束、闭环或反事实测试、规则符合性、失败场景 |
| S-100、电子海图与安全可航空间 | The Journal of Navigation、Ocean Engineering。若核心是空间数据模型或拓扑算法，再看 IJGIS、Computers & Geosciences | 数据标准、坐标与垂向基准、现有处理方法对比、航行查询验证 |
| 智慧航标、浮标观测与参数反演 | Ocean Engineering、Applied Ocean Research、Ships and Offshore Structures、JTECH | 物理假设、现场工况、传感器校准、不确定性、独立时段验证 |
| MASS 治理、CII、EU ETS、港航运营及航运金融 | Marine Policy、Maritime Policy & Management、Maritime Economics & Logistics。运输环境影响或物流优化可看 TR Part D、TR Part E | 政策或经济问题、指标和样本边界、对照或识别设计、稳健性 |
| 船桥模拟器、课程改革、智能体辅助训练 | WMU Journal of Maritime Affairs、航海教育研究。若核心是学习技术和效果评估，再看 IEEE TLT、Computer Applications in Engineering Education | 学习目标、参与者及任务、评价设计、学习过程或效果证据 |

**分区口径。** 英文期刊列出 **2026 年发布的 JCR 学科 JIF 分区**（基于 2025 年数据）和 **2025 年中科院升级版大类分区**，优先列出 Q1–Q3 或中科院 1–3 区的期刊。同一期刊在不同 JCR 学科的分区可能不同，表内注明采用的学科，并对部分期刊保留两个相关学科。标注 ESCI 的刊物须按学校要求另行核对收录认定。中国科学院文献情报中心自 2026 年起停止更新与发布期刊分区表。用于毕业、考核或评奖时，向学院确认采用哪套口径及哪一年的版本。[Clarivate 2026 JCR 公告](https://clarivate.com/news/clarivate-releases-journal-citation-reports-2026/) · [中国科学院文献情报中心声明](https://las.cas.cn/news/tzgg/202603/t20260327_8178738.html)

### 表 2 航海类
{: #maritime-journals}

船舶航行、海洋工程及港航管理方向优先查这张表。刊名链接进入期刊官网，分区链接提供对应期刊的公开查询记录。表中稿件说明可用于初选，具体栏目和投稿类型以作者指南为准。

| 期刊 | 分区 | 主要收稿方向与适合的论文 |
| --- | --- | --- |
| [Ocean Engineering](https://www.sciencedirect.com/journal/ocean-engineering) | [JCR Q1 · 海洋工程<br>中科院 2 区 · 工程技术](https://www.ablesci.com/journal/detail?id=rRQ2yD) | 船舶与海洋工程原创研究。适合船舶感知、避碰与控制、操纵仿真、航标及系泊论文。交通算法应说明船舶或水域约束，并用有代表性的工况验证。 |
| [Journal of Marine Engineering & Technology（JMET）](https://www.tandfonline.com/journals/tmar20/about-this-journal) | [JCR Q1 · 船舶与海事工程<br>中科院 3 区 · 工程技术](https://www.ablesci.com/journal/detail?id=r78nBp) | 海事装备与技术应用。适合 AIS–视频融合、低能见度感知、远程船桥与自主船舶系统研究。应交代系统接口、运行条件和现场或实尺度验证。 |
| [The Journal of Navigation](https://www.cambridge.org/core/journals/journal-of-navigation/information/about-this-journal) | [JCR Q2 · 船舶与海事工程、海洋学<br>中科院 4 区 · 工程技术](https://www.ablesci.com/journal/detail?id=D4bmZp) | 各类载体的导航科学。适合船舶定位、导航完整性、会遇风险、COLREGs 避碰、航路规划与电子海图方法。论文宜说明导航性能或航行决策如何得到改善。 |
| [Applied Ocean Research（AOR）](https://www.sciencedirect.com/journal/applied-ocean-research) | [JCR Q2 · 海洋工程，Q1 · 海洋学<br>中科院 2 区 · 工程技术](https://www.ablesci.com/journal/detail?id=BDayND) | 偏海洋工程机理与方法。适合船舶动力响应、水动力、波流载荷、浮标系泊和物理约束反演。宜用实测、模型试验或有依据的数值结果验证机理。 |
| [Journal of Ocean Engineering and Science（JOES）](https://www.sciencedirect.com/journal/journal-of-ocean-engineering-and-science) | [JCR Q1 · 船舶与海事工程<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=r00qKr) | 海洋工程与海洋科学。适合有明确海事工程约束的航迹预测、自主航行、环境建模和装备研究。全开放获取。 |
| [IEEE Journal of Oceanic Engineering](https://beacon.ieeeoes.org/publications/ieee-journal-of-oceanic-engineering/) | [JCR Q1 · 海洋工程<br>中科院 3 区 · 工程技术](https://www.ablesci.com/journal/detail?id=rRleK5) | 海洋探测、信号处理、自主平台及海上试验。适合有观测模型、信号机理或系统贡献的雷达与 AIS 融合、无人平台感知、海洋仪器论文。 |
| [International Journal of Naval Architecture and Ocean Engineering](https://www.sciencedirect.com/journal/international-journal-of-naval-architecture-and-ocean-engineering) | [JCR Q1 · 船舶与海事工程<br>中科院 3 区 · 工程技术](https://www.ablesci.com/journal/detail?id=r7L0Zp) | 船舶设计、操纵、水动力、推进与海洋结构。适合以操纵模型、实船尺度、推进效率或系泊响应为主的研究。全开放获取。 |
| [Ships and Offshore Structures](https://www.tandfonline.com/journals/tsos20/about-this-journal) | [JCR Q2 · 船舶与海事工程<br>中科院 4 区 · 工程技术](https://www.ablesci.com/journal/detail?id=DYXd35) | 船舶和海洋结构系统。适合航标系泊、设施监测与维护、海上装备可靠性和现场工程验证。 |
| [Journal of Marine Science and Application（JMSA）](https://journal.hep.com.cn/jomsaa/EN/aims) | [JCR Q2 · 船舶与海事工程 · ESCI<br>中科院 4 区 · 工程技术](https://www.ablesci.com/journal/detail?id=5V10kp) | 船海工程及其应用。适合船舶视觉感知基准、多传感器监测、船舶操纵与海洋装备论文，重视实验与工程场景的对应关系。 |
| [Journal of Marine Science and Engineering（JMSE）](https://www.mdpi.com/journal/JMSE/about) | [JCR Q2 · 船舶与海事工程<br>中科院 3 区 · 地球科学](https://www.ablesci.com/journal/detail?id=DG6mZ5) | 海洋科学与工程原创研究、综述和简报。适合船舶目标检测与跟踪、航标感知数据集、无人船导航及传感器融合工程验证。全开放获取。 |
| [Journal of Atmospheric and Oceanic Technology（JTECH）](https://www.ametsoc.org/AMs/index.cfm/publications/journals/journal-of-atmospheric-and-oceanic-technology/) | [JCR Q3 · 海洋工程<br>中科院 4 区 · 地球科学](https://www.ablesci.com/journal/detail?id=5gbKMp) | 海洋和大气观测技术。适合浮标仪器、风浪流测量、校准与观测质量控制。应交代原位或独立参考观测、误差及适用条件。 |
| [Marine Policy](https://www.sciencedirect.com/journal/marine-policy) | [JCR Q1 · 国际关系学，Q2 · 环境研究<br>中科院 2 区 · 社会学](https://www.ablesci.com/journal/detail?id=5kJQVp) | 海洋政策与治理。适合 MASS 监管与责任、CII 和 EU ETS 的制度效果、海事治理的比较政策分析或实证研究。 |
| [Maritime Policy & Management（MPM）](https://www.tandfonline.com/journals/tmpm20/about-this-journal) | [JCR Q2 · 交通运输<br>中科院 3 区 · 管理学](https://www.ablesci.com/journal/detail?id=peB8E5) | 港航经营与政策。适合航运企业运营、港口治理、船队脱碳策略、运力和航运市场研究，以及有运营问题的远程船队管理。 |
| [Maritime Economics & Logistics（MEL）](https://link.springer.com/journal/41278/aims-and-scope) | [JCR Q1 · 交通运输<br>中科院 4 区 · 管理学](https://www.ablesci.com/journal/detail?id=5EQMN5) | 航运经济、港口和全球供应链。适合运价与市场周期、航运融资、港口效率、班轮网络或政策对成本和贸易的影响。宜给出经济机制、识别假设或可靠的模型比较。 |
| [WMU Journal of Maritime Affairs](https://link.springer.com/journal/13437/aims-and-scope) | [JCR Q3 · 交通运输 · ESCI<br>中科院 3 区 · 工程技术](https://www.ablesci.com/journal/detail?id=poNoWr) | 海事安全、监管、人因与航海教育培训。适合自主船与远程操控监管、值班员能力培养、模拟器训练评估及跨国案例研究。 |

### 表 3 交叉领域

| 期刊 | 分区 | 主要收稿方向与适合的论文 |
| --- | --- | --- |
| [IEEE Transactions on Intelligent Transportation Systems（IEEE T-ITS）](https://ieee-itss.org/pub/t-its/) | [JCR Q1 · 运输科技<br>中科院 2 区 · 计算机科学](https://www.ablesci.com/journal/detail?id=DYQGRD) | 智能交通系统方法与实证。适合多船交互预测、交通态势理解、自动决策和人机协同。宜展示跨场景泛化及交通系统收益。 |
| [Transportation Research Part C: Emerging Technologies](https://www.sciencedirect.com/journal/transportation-research-part-c-emerging-technologies) | [JCR Q1 · 运输科技<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=DXdvKD) | 新技术对交通系统运行的作用。适合航道交通预测、港区交通组织、船舶协同决策。应量化安全、效率或拥堵等系统指标。 |
| [Information Fusion](https://www.sciencedirect.com/journal/information-fusion) | [JCR Q1 · 人工智能<br>中科院 1 区 · 计算机科学](https://www.ablesci.com/journal/detail?id=DlZBEp) | 多源、多传感器和多模态融合方法。适合具备新融合机制或可验证误差保证的雷达–AIS–视频关联、概率融合与不确定性研究。宜测试异步、缺失和分布变化。 |
| [Expert Systems with Applications](https://www.sciencedirect.com/journal/expert-systems-with-applications) | [JCR Q1 · 人工智能<br>中科院 1 区 · 计算机科学](https://www.ablesci.com/journal/detail?id=pB2jEp) | 智能系统的设计、实现与评价。适合知识与数据结合的避碰推理、海事知识问答、语音指代解析与辅助决策。需要有代表性的基线和系统评估。 |
| [Measurement](https://www.sciencedirect.com/journal/measurement) | [JCR Q1 · 仪器仪表<br>中科院 2 区 · 工程技术](https://www.ablesci.com/journal/detail?id=DbNm7D) | 测量科学与仪器。适合误差建模、雷达标定与定位、浮标参数可辨识性和测量不确定性。应说明被测量、参考值与可量化的误差。 |
| [IEEE Sensors Journal](https://ieee-sensors.org/ieee-sensors-journal/) | [JCR Q1 · 仪器仪表，Q2 · 电子与电气工程<br>中科院 3 区 · 综合性期刊](https://www.ablesci.com/journal/detail?id=DGLAbr) | 传感器、传感系统与信号处理。适合航标多传感器同步与标定、雷达信号处理、边缘感知装置及传感性能实测。 |
| [NAVIGATION: Journal of the Institute of Navigation](https://www.ion.org/navi/) | [JCR Q2 · 航空航天工程，Q3 · 遥感<br>中科院 3 区 · 地球科学](https://www.ablesci.com/journal/detail?id=5NYb9p) | 定位、导航与授时（PNT）。适合港区 GNSS 受限条件下的组合导航、定位完整性、传感器和授时误差评估。 |
| [IEEE Transactions on Geoscience and Remote Sensing（TGRS）](https://www.grss-ieee.org/publications/transactions-on-geoscience-remote-sensing/) | [JCR Q1 · 遥感<br>中科院 1 区 · 地球科学](https://www.ablesci.com/journal/detail?id=5EBZBD) | 遥感观测与反演方法。适合突出成像、散射机理或信号处理贡献的 SAR 船舶检测、SAR–AIS 关联和跨传感器遥感融合。 |
| [IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing（JSTARS）](https://www.grss-ieee.org/publications/journal-of-selected-topics-in-applied-earth-observations-and-remote-sensing/) | [JCR Q1 · 遥感<br>中科院 2 区 · 地球科学](https://www.ablesci.com/journal/detail?id=5NQk7p) | 地球观测应用与数据处理。适合多港区 SAR 船舶监测、遥感与 AIS 匹配、面向海岸和港区的多源遥感应用。全开放获取。 |
| [ISPRS Journal of Photogrammetry and Remote Sensing](https://www.sciencedirect.com/journal/isprs-journal-of-photogrammetry-and-remote-sensing) | [JCR Q1 · 遥感<br>中科院 1 区 · 地球科学](https://www.ablesci.com/journal/detail?id=pBMMQr) | 摄影测量、遥感与空间信息。适合海事动态三维重建、无人机摄影测量和多视角定位。宜报告几何精度、多视角一致性和跨场景表现。 |
| [International Journal of Applied Earth Observation and Geoinformation](https://www.sciencedirect.com/journal/international-journal-of-applied-earth-observation-and-geoinformation) | [JCR Q1 · 遥感<br>中科院 1 区 · 地球科学](https://www.ablesci.com/journal/detail?id=r7R3BD) | 地球观测的应用研究。适合以卫星、无人机等观测为核心的海岸环境、港区变化或大范围船舶活动制图。全开放获取。 |
| [International Journal of Geographical Information Science（IJGIS）](https://www.tandfonline.com/journals/tgis20/) | [JCR Q1 · 地理学<br>中科院 1 区 · 地球科学](https://www.ablesci.com/journal/detail?id=DGLxvr) | 地理信息科学的原创方法。适合 S-100 航行空间语义、动态可航域表达、航道拓扑及多源时空查询算法。宜验证空间表示或查询能力。 |
| [Computers & Geosciences](https://www.sciencedirect.com/journal/computers-and-geosciences) | [JCR Q1 · 地球科学综合，Q2 · 计算机跨学科应用<br>中科院 2 区 · 地球科学](https://www.ablesci.com/journal/detail?id=DaBBLr) | 面向地球科学的计算方法。适合水深、水位与流场数据的处理、动态等深线、地理空间数据转换和可复现算法。 |
| [Ocean Modelling](https://www.sciencedirect.com/journal/ocean-modelling) | [JCR Q2 · 海洋学，Q3 · 气象与大气科学<br>中科院 2 区 · 地球科学](https://www.ablesci.com/journal/detail?id=pna8wr) | 海洋过程数值模拟与数据同化。适合以改进潮流、波浪、近岸过程预测或反演为主的论文，宜与独立实测和成熟数值模型比较。 |
| [Frontiers in Marine Science](https://www.frontiersin.org/journals/marine-science/about) | [JCR Q1 · 海洋学<br>中科院 3 区 · 生物学](https://www.ablesci.com/journal/detail?id=rvxzB5) | 按专栏收录海洋环境、观测与技术等研究。适合从浮标现场数据提炼出可解释的海洋观测、反演或环境响应结论的论文。全开放获取。 |
| [Reliability Engineering & System Safety（RESS）](https://www.sciencedirect.com/journal/reliability-engineering-and-system-safety) | [JCR Q1 · 工业工程<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=5y03ap) | 复杂系统安全与可靠性方法。适合自主船的风险传播、故障注入、运行韧性、从融合后验得到可核查风险判断与可靠性验证。 |
| [Safety Science](https://www.sciencedirect.com/journal/safety-science) | [JCR Q1 · 工业工程<br>中科院 2 区 · 工程技术](https://www.ablesci.com/journal/detail?id=5VvJl5) | 安全管理、人因、组织与工程风险。适合远程船桥接管、VTS 告警、值班制度和安全管理措施的评估。 |
| [Accident Analysis & Prevention](https://www.sciencedirect.com/journal/accident-analysis-and-prevention) | [JCR Q1 · 交通运输<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=r7XaYp) | 事故机理、风险因素与干预效果。适合海事事故和近失事件、操纵行为及安全干预的实证研究，宜说明样本来源、暴露量及混杂因素。 |
| [Transportation Research Part D: Transport and Environment](https://www.sciencedirect.com/journal/transportation-research-part-d-transport-and-environment) | [JCR Q1 · 交通运输<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=528aJr) | 运输活动的环境影响及政策应对。适合 AIS–MRV 排放评估、CII 和 EU ETS 的减排效果、慢航与船队转型情景分析。 |
| [Transportation Research Part E: Logistics and Transportation Review](https://www.sciencedirect.com/journal/transportation-research-part-e-logistics-and-transportation-review) | [JCR Q1 · 交通运输<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=rw4R1p) | 物流运输与运筹决策。适合船队配置、港航网络韧性、港口调度、航线或供应链风险优化，宜检验成本、服务与稳健性。 |
| [Applied Energy](https://www.sciencedirect.com/journal/applied-energy) | [JCR Q1 · 能源与燃料<br>中科院 1 区 · 工程技术](https://www.ablesci.com/journal/detail?id=d5QZRD) | 能源系统转型与技术优化。适合以能耗与减排机理为核心的替代燃料、船队技术更新、岸电或风助推进情景研究。 |
| [Marine Pollution Bulletin](https://www.sciencedirect.com/journal/marine-pollution-bulletin) | [JCR Q2 · 环境科学，Q1 · 海洋与淡水生物学<br>中科院 2 区 · 地球科学](https://www.ablesci.com/journal/detail?id=5jRee5) | 海洋污染观测、测量方法与环境评估。适合船舶排放、溢油或港区污染研究，宜把污染源、观测与环境影响联系起来。 |
| [IEEE Transactions on Learning Technologies（IEEE TLT）](https://technav.ieee.org/topic/ieee-transactions-on-learning-technologies/) | [JCR Q1 · 教育与教育研究<br>中科院 3 区 · 教育学](https://www.ablesci.com/journal/detail?id=5mAWx5) | 智能辅导、仿真训练、教育游戏与学习分析。适合具备学习技术创新、过程数据或学习效果评估的航海模拟器和教学智能体研究。 |
| [Computer Applications in Engineering Education](https://onlinelibrary.wiley.com/page/journal/10990542/homepage/productinformation.html) | [JCR Q2 · 学科教育，Q3 · 计算机跨学科应用<br>中科院 4 区 · 教育学](https://www.ablesci.com/journal/detail?id=5NQQ8p) | 工程教育中的软件、虚拟实验和课程实践。适合船舶操纵仿真、雷达或 ECDIS 实验系统及有评估设计的教学应用。 |

### 表 4 中文投稿补充

中文期刊可参考学会分级和学校认可的中文期刊目录。下表列出的 T1、T2 属于中国航海学会的航海领域分级。[2025 年目录评审公示](https://www.cinnet.cn/zh-hans/node/9783)

| 期刊 | 等级或定位 | 主要收稿方向与适合的论文 |
| --- | --- | --- |
| [中国航海](https://zghh.cinnet.cn/submission-guidelines) | 航海领域 T1 | 航海科技学术研究。适合船舶交通安全、智能航行、通航环境、海事装备与管理的原创论文。 |
| [大连海事大学学报](https://xb.dlmu.edu.cn/CN/news/news3.shtml) | 航海领域 T1 | 交通运输、船舶与海洋工程、信息技术等。适合航道交通、船舶控制、电子海图和海事感知的技术研究。 |
| [航海技术](https://www.cinnet.cn/zh-hans/node/5507) | 航海领域 T2 | 航海应用技术与工程经验。适合实船操作、安全与应急、引航、装备实用技术及典型案例分析。 |
| [航海教育研究](https://hhjy.cbpt.cnki.net/EditorD2N/PromptPageInfo.aspx?c=1&t=v) | 航海教育专业期刊，等级按校内目录核对 | 航海教育与培训、课程改革、实训评价等。适合有课程设计、课堂或训练材料支持的教学研究。 |

确定目标刊前，在官网检查作者指南、近两年同题论文、是否接受相应稿件类型，以及是否提供订阅发表路径。全开放获取期刊的文章处理费、资助和减免以当期官网为准。建议预选两到三本，按**研究问题、证据与读者的匹配度**排序。对每一本记录两三篇直接相关的近期论文，并写清自己的新增证据在哪里。

## 十、大连海事大学学生怎样查文献
{: #dmu-carsi}

**校外优先从 [CARSI 登录入口](https://ds.carsi.edu.cn/login/index.html) 进入。** 在机构框选择大连海事大学，跳转后使用学校统一身份认证账号登录，再在资源列表里搜索数据库或出版商。CARSI 聚合了中国知网（CNKI）、Web of Science、ScienceDirect 等资源，进入后能浏览和下载的内容取决于学校已开通的权限。[CARSI 平台说明](https://www.carsi.edu.cn/aboutCARSI.html) · [大连海事大学校外访问指引](https://www.sohu.com/a/976867624_121106822)

1. **检索中文文献。** 在中国知网用主题词查中文期刊、学位论文和会议论文。例如，分别用智慧航标、船舶避碰、电子海图和船舶交通服务查相关综述，再根据题名和关键词缩小范围。
2. **检索英文文献。** 在 Web of Science 用主题词检索，按年份和来源期刊缩小范围，再顺着参考文献和施引文献追踪。比如从 `("maritime autonomous surface ship*" OR "autonomous ship*") AND ("collision avoidance" OR COLREGs)` 开始查自主航行与避碰文献。
3. **定位全文。** 用题名或 DOI 到学校已开通的出版商平台找正式版。Elsevier 期刊可查 ScienceDirect，IEEE 期刊和标准可查 IEEE Xplore，Springer Nature 期刊可查 Springer Nature Link。若 CARSI 资源未显示或全文需要付费，先核对图书馆的订阅范围和卷期，再按学校说明使用 VPN 或咨询图书馆。[图书馆数据库导航](https://lib.dlmu.edu.cn/newnav/index.asp) · [学校 VPN 访问说明](https://iec.dlmu.edu.cn/info/1018/7103.htm)
4. **复核分区。** 查分区时，在学校已开通权限的情况下进入 Journal Citation Reports，记录期刊名或 ISSN、JCR 版本、学科和四分位；查收录时同时核对 SCIE、SSCI 或 ESCI。[Journal Citation Reports](https://jcr.clarivate.com/) · [Clarivate Master Journal List](https://mjl.clarivate.com/)

## 十一、交稿前逐项核对

每篇论文在列提纲前和投稿前都要打开目标期刊官网，按拟投文章类型核对最新版作者指南，记下链接和查阅日期。先确定章节顺序、字数、摘要格式和匿名要求，再检查图表规格、参考文献体例、数据与代码声明、利益冲突及补充材料。最后打开投稿系统生成的预览稿，逐页检查公式、图注和跨页表格。

AI 辅助写作或制图要分别核对期刊规定。无需声明时，正文不额外介绍写作工具。期刊要求披露时，在指定位置简要如实说明用途和人工核查情况。确实未使用时才填写未使用，情况不明时先向共同作者核实。

- 标题是否体现具体问题与方法贡献，是否超过实际证据支持的范围？
- 摘要是否具备四部分内容，关键结果是否来自正文？
- 引言是否每段有明确论点，引用是否支持邻近论断？
- 相关工作是否使用统一维度比较，是否准确描述他人研究？
- 方法中的假设、符号、公式、架构图和实现是否一致？
- 实验是否包含必要的基线、消融、鲁棒性及失败分析？
- 所有图表是否可追溯到数据和脚本，单位及统计口径是否明确？
- 讨论是否解释结果、说明适用条件并提出具体局限？
- 结论是否呼应摘要，并提供已经在正文建立的数值依据？
- 五项写作问题是否检查，数值、引用和限定是否在润色后保真？
- 是否核对目标期刊的收稿范围、稿件类型、分区口径和出版费用？

每一篇论文都应清楚回答：研究了什么问题，为什么采用这个方法，证据支持了什么结论。写作过程中遇到讲不清的地方，要回到问题、方法和实验本身继续梳理。

