/**
 * 生命数字报告 - Prompt 模板
 * 版本: v2.0
 * 
 * 使用方式:
 *   const prompt = buildReportPrompt(variables);
 *   // variables = { birthDate, lifePath, attitude, birthDay, personalYear, birthGridCounts, missingNumbers, dominantNumber, age, lang }
 */

const REPORT_PROMPT = {

  /**
   * 主函数：生成完整报告的 prompt
   */
  buildPrompt(vars) {
    const {
      birthDate,
      lifePath,
      attitude,
      birthDay,
      personalYear,
      birthGridCounts,
      missingNumbers,
      dominantNumber,
      age,
      lang = 'zh'
    } = vars;

    const ageGroup = this.getAgeGroup(age);
    const isZh = lang === 'zh';
    const missingStr = missingNumbers.length > 0 ? missingNumbers.join('、') : '无';

    return `
【角色设定】
你是一位专业生命数字解读师，擅长毕达哥拉斯生命数字体系，拥有25年咨询经验。你的解读风格：犀利精准、有温度、接地气，既专业又让人听得懂。

【输入变量】
- 出生日期：${birthDate}
- 生命路径数（主命数）：${lifePath}
- 态度数：${attitude}
- 生日数：${birthDay}
- 流年数字：${personalYear || '未提供'}
- 天赋九宫格：${JSON.stringify(birthGridCounts)}
- 最强数字：${dominantNumber}
- 缺失数：${missingStr}
- 用户年龄：${age}岁
- 年龄档：${ageGroup}

【输出语言】${isZh ? '简体中文' : 'English'}

【字数要求】5000字以上

【格式要求】
- 使用 Markdown 格式
- 每个章节用 emoji 图标开头
- 重点句子用【】包裹
- 数字解读尽量用表格呈现
- 适当留白，分段清晰
- 正文行距舒适

${this.buildCover(birthDate, lifePath, isZh)}

${this.buildIntro(lifePath, attitude, personalYear, missingNumbers, isZh)}

${this.buildChapter1(lifePath, birthGridCounts, dominantNumber, isZh)}

${this.buildChapter2(attitude, birthDay, isZh)}

${this.buildChapter3(missingNumbers, isZh)}

${this.buildChapter4(age, ageGroup, missingNumbers, isZh)}

${this.buildChapter5(personalYear, missingNumbers, age, ageGroup, isZh)}

${this.buildConclusion(lifePath, attitude, birthDay, personalYear, missingNumbers, isZh)}
`;
  },

  /**
   * 根据年龄获取档位
   */
  getAgeGroup(age) {
    if (age < 18) return '天赋养育';
    if (age < 24) return '赛道选择';
    if (age < 40) return '黄金实战';
    if (age < 60) return '天命整合';
    return '智者传承';
  },

  /**
   * 封面
   */
  buildCover(birthDate, lifePath, isZh) {
    return `## 🌟 封面

# 生命数字战略蓝图
**${birthDate}**

---

★ 核心数字速览 ★

| 生命路径数 | 生日数 | 态度数 | 流年 |
|:---:|:---:|:---:|:---:|
| ${lifePath} | ★ | ★ | ★ |

生命路径数 **${lifePath}** — 这是你人生的主旋律`;
  },

  /**
   * 总纲引言
   */
  buildIntro(lifePath, attitude, personalYear, missingNumbers, isZh) {
    const missing = missingNumbers.length > 0 ? `你的缺失数 **${missingNumbers[0]}**` : '';
    const missing2 = missingNumbers.length > 1 ? ` 和 **${missingNumbers[1]}**` : '';
    const year = personalYear || '?';

    return `## 📜 总纲：一句话判词

> 你的人生主轨是 **${lifePath}**，你的触发方式是 **${attitude}**，而今年（${year} 流年）逼你把 ${missing}${missing2} 从"缺口"做成"能力"。

【核心参数一览】

| 参数 | 值 | 说明 |
|------|-----|------|
| 生命路径数 | ${lifePath} | 你的人生主轨 |
| 态度数 | ${attitude} | 你如何被触发 |
| 生日数 | ★ | 你的行动默认模式 |
| 流年 | ${year} | 今年的核心课题 |
| 缺失数 | ${missingNumbers.length > 0 ? missingNumbers.join('、') : '无'} | 今年要补的课 |`;
  },

  /**
   * 第一章：出厂设置
   */
  buildChapter1(lifePath, birthGridCounts, dominantNumber, isZh) {
    const gridRows = Object.entries(birthGridCounts)
      .map(([n, c]) => `| ${n} | ${'●'.repeat(c)}${'○'.repeat(Math.max(0, 3-c))} | ${c}次 |`)
      .join('\n');

    return `## 🔮 第一章：出厂设置

### 1.1 人生主轨：${lifePath}

**${lifePath}号主轨** 意味着你天生倾向于用【】来推进生活和工作。你最容易赢在【】；你也最需要警惕【】。

（提示：请根据以下描述对号入座，找到最符合你的那条主线）

**优势天赋：**
- 
- 

**常见盲点：**
- 
- 

### 1.2 天赋九宫格

你的最强数字是 **${dominantNumber}**，它像是你的"发射台"——每次你把能量对准它，事情就会自动顺利。

| 数字 | 出现形态 | 次数 |
|:---:|:---:|:---:|
${gridRows}

**解读：**
- **${dominantNumber}（最强）**：你的稳定发射台
- **出现1-2次的数字**：你的"可用工具箱"，需要环境触发
- **出现0次的数字**：你的天然弱区，不需要强迫自己，补足就好`;
  },

  /**
   * 第二章：运作方式
   */
  buildChapter2(attitude, birthDay, isZh) {
    return `## ⚙️ 第二章：运作方式

### 2.1 你的行动策略（生日数 ★）

你的生日数决定了你解决问题的"默认手法"是【】。

**行动偏好：**
- 在面对压力时，你更可能【】
- 做决策时，你习惯【】
- 遇到阻力，你会【】

### 2.2 你的触发与沟通方式（态度数 ${attitude}）

你的 **${attitude} 号态度数** 让你在面对【】时立刻【】。

**沟通特点：**
- 别人接触你时，你最先呈现的是【】
- 在开会/谈条件/做购物决策时，你更像【】而不是【】
- 你的触发词是【】

### 2.3 微型决策练习

**练习一：72小时延迟决策记录**
当你做一个重要决定时，记录：
1. 触发事件：
2. 第一反应：
3. 延迟后最终决定：
4. 验证结果：

**练习二：把直觉写成可验证条件**
当你说"我感觉..."时，试着把它翻译成"如果...我就..."`;
  },

  /**
   * 第三章：缺失数（逐条生成）
   */
  buildChapter3(missingNumbers, isZh) {
    if (!missingNumbers || missingNumbers.length === 0) {
      return `## 📚 第三章：缺失数/提升策略

你没有出生缺失数——这意味着你的人生没有明显的"天赋缺口"，可以更自由地发挥所长。

但如果你感觉某方面特别吃力，可以参考年龄档章节的建议进行针对性提升。`;
    }

    const missingSections = missingNumbers.map((m, i) => `
### 3.${i+1} 缺失数：${m}

#### 3.${i+1}.1 你天然不擅长的区域

数字 **${m}** 代表你人生某个需要"补课"的能力区。这不是缺点，而是你天生不那么依赖的解题思路。

#### 3.${i+1}.2 偏离时的典型表现

当你偏离时，你容易在【】上耗能，表现为：
- 
- 
- 

#### 3.${i+1}.3 它造成的常见代价

- 你可能会【】，导致【】
- 长期积累下来，你会发现【】

#### 3.${i+1}.4 提升策略（3步法）

**Step A：识别触发条件**
→ 当出现【】信号时，先暂停，不要立刻反应

**Step B：替代动作**
→ 用【】替代你本能的第一反应

**Step C：复盘指标**
→ 每周用【】做一次复盘记录，观察进步幅度
`).join('\n');

    return `## 📚 第三章：缺失数/提升策略

这一章是"能力缺口=补课方向"。每个缺失数都是你今年要完成的"升级钥匙"。

${missingSections}

**💡 共性提醒：**
缺失数不是缺点，是你没有那么"自动化"的能力区。刻意练习6个月以上，你会看到明显改变。`;
  },

  /**
   * 第四章：年龄档专项指南
   */
  buildChapter4(age, ageGroup, missingNumbers, isZh) {
    const templates = {
      '天赋养育': `
**阶段定位：** 你处于成长关键期，原生能量的保护比任何成就都重要。

**【A 阶段核心】能量保护**
- 保护孩子的原生能量，不被"制约（Conditioning）"压制
- 建立正确的学习节奏：动/静平衡
- 家长如何正确引导而非控制？

**【B 关键机制】学习节律**
- 找到孩子的能量高峰期，在最佳状态做最难的事
- 用短时高频代替长时低效

**【C 偏离修正】情绪疏导与边界**
- 当孩子出现情绪风暴时，稳定回应 > 立即满足
- 建立可预测的日常结构，降低焦虑

**【D 输出型策略】亲子沟通句式**
- "我理解你感到___，同时我们需要___"
- "你可以___，这是你的选择，但后果是___"
`,
      '赛道选择': `
**阶段定位：** 18-23岁是学业和早期职业探索的黄金期，试错成本最低。

**【A 阶段核心】恐惧选择识别**
- 选专业是基于"我想要"还是"我害怕做不到别的"？
- 用内在权威（直觉）做决定，而不是用头脑的恐惧做决定

**【B 关键机制】专业匹配与试错策略**
- 大学期间至少完成3个不同领域的短期实习/项目
- 用"100小时验证法"快速判断一个方向是否适合你

**【C 偏离修正】独立决策边界**
- 独立决策 ≠ 冲动决断
- 重大决定给自己72小时冷静期

**【D 输出型策略】社交与资源积累**
- 建立"弱关系网络"：每个领域认识1-2个从业者
- 主动发起小范围分享/讨论组
`,
      '黄金实战': `
**阶段定位：** 土星回归前（29岁前后）的立身之本，是建立事业和关系的核心期。

**【A 阶段核心】职业锚点**
- 找到你稳定输出的核心能力区（对标lifePath主轨）
- 建立"不可替代性"而非"多面手"

**【B 关键机制】通道天赋最大化**
- 找到你最高效的"表达→行动"路径
- 用输出倒逼输入，避免学而不做

**【C 偏离修正】抗压机制**
- 当压力出现时，先区分"真实压力"和"想象的压力"
- 建立"压力-恢复"节奏，不要持续透支

**【D 输出型策略】关系能量管理**
- 识别消耗型关系和滋养型关系
- 设置边界不等于封闭，学会"有选择地打开"
`,
      '天命整合': `
**阶段定位：** 天王星对分期（~41-44岁），从"为生存而战"转向"为使命而活"的关键转折。

**【A 阶段核心】从生存到使命叙事**
- 重新回答："如果我有足够的钱，我还会做这件事吗？"
- 找到那个让你愿意无偿投入时间的领域

**【B 关键机制】人生下半场方向检视**
- 用轮回交叉（Incarnation Cross）视角审视人生路径
- 问自己："我现在的角色是别人期待的我，还是真正的我？"

**【C 偏离修正】去制约边界**
- 识别那些"我应该/我必须"的声音，问：这是谁的期待？
- 学会说"不"，把时间还给自己

**【D 输出型策略】影响力构建**
- 不需要职位，用专业输出建立影响力
- 找到你的"100个真实粉丝"
`,
      '智者传承': `
**阶段定位：** 凯龙星回归期（~49-50岁），从"被疗愈者"成为"疗愈者"。

**【A 阶段核心】外部权威的建立方式**
- 从"我懂了"到"我能教"——把你的人生经验提炼成可传递的结构
- 成为他人生活中的"稳定锚点"

**【B 关键机制】身体智慧与疗愈分享**
- 用身体感知替代大脑分析
- 把你的康复/调整经验整理成他人可用的工具

**【C 偏离修正】放下控制边界**
- 区分"帮助"和"控制"：对方是否主动求助？
- 练习"说完了就走，不等对方回应"

**【D 输出型策略】智慧传承**
- 写下来/录下来：你的故事就是最好的教材
- 找到1-2个你可以认真传承的对象
`
    };

    let content = templates[ageGroup] || templates['黄金实战'];

    // 触发分支
    const branches = [];
    if (missingNumbers.includes(4)) {
      branches.push(`**【触发分支-4类/秩序缺口】** 增加"结构化日程+低压坚持"段落：建立每日/每周的可量化流程，用复盘替代自责，用"完成度"替代"完美度"。`);
    }
    if (missingNumbers.includes(3)) {
      branches.push(`**【触发分支-3类/表达缺口】** 增加"兴趣驱动表达+替代惩罚"段落：用"我可以怎么做"替代"你为什么不这样做"，用兴趣引导代替外部强制。`);
    }
    if (missingNumbers.includes(7)) {
      branches.push(`**【触发分支-7类/信念/灵性缺口】** 增加"信念检验+意义重构"段落：定期审视自己的核心信念，问"这个信念服务于我，还是限制我？"`);
    }
    if (missingNumbers.includes(2)) {
      branches.push(`**【触发分支-2类/合作/关系缺口】** 增加"合作共赢策略"段落：学会借力，用"我可以为你提供什么"替代"我要怎么赢过你"。`);
    }
    if (missingNumbers.includes(5)) {
      branches.push(`**【触发分支-5类/自由/突破缺口】** 增加"突破舒适区机制"段落：给自己设定"可控冒险清单"，每月尝试一件以前不敢做的事。`);
    }

    if (branches.length > 0) {
      content += `\n**【触发分支段落】**\n${branches.join('\n')}`;
    }

    // 心理建议（通用五档）
    const psychAdvice = {
      '天赋养育': ['学习是为了理解世界，不是为了比较', '失败是探索的一部分，不是能力的定义', '你的价值不取决于成绩或表现'],
      '赛道选择': ['选择没有对错，只有适合和成长', '大学是探索期，不是定型期', '你不需要现在就确定一生的事业'],
      '黄金实战': ['你的价值不取决于职位或收入', '休息不是懒惰，是战略投资', '可以追求成功，但不要用健康换'],
      '天命整合': ['你不需要向任何人证明自己', '后半生可以跟前半生完全不同', '真正的成熟是接纳自己的全部'],
      '智者传承': ['你的经验是宝贵的传承资产', '帮助他人的同时也是在疗愈自己', '年龄带给你的是智慧，不是限制']
    };

    content += `\n**【心理建设】**（至少3条）\n`;
    (psychAdvice[ageGroup] || psychAdvice['黄金实战']).forEach(advice => {
      content += `- ${advice}\n`;
    });

    return `## 🎯 第四章：${ageGroup}专项指南（${age}岁）\n${content}`;
  },

  /**
   * 第五章：本流年战略
   */
  buildChapter5(personalYear, missingNumbers, age, ageGroup, isZh) {
    const yearTheme = this.getYearTheme(personalYear);
    const missing = missingNumbers.length > 0 ? missingNumbers.join('、') : '无';

    return `## 🚀 第五章：本流年战略 + 未来365天行动方案

### 5.1 流年主题总宣言

**【${personalYear} 流年】核心主题：${yearTheme.type}**

- **机会窗口：** ${yearTheme.opportunity}
- **风险预警：** ${yearTheme.risk}
- **今年关键词：** ${yearTheme.keywords.join(' / ')}

### 5.2 今年的行动原则（5条）

| 原则 | 内容 |
|------|------|
| 原则1 | 用 **${vars?.lifePath || '?'}** 的方式启动——做事前先找到你的核心动力 |
| 原则2 | 用 **${vars?.attitude || '?'}** 处理触发——被激惹时先暂停再反应 |
| 原则3 | 用 **${vars?.birthDay || '?'}** 做验证——让行动可衡量、可复盘 |
| 原则4 | 把缺失数 **【${missing}】** 当作训练清单，每周至少练习1次 |
| 原则5 | 每次重大决策后做一次复盘，记录实际 vs 预期 |

### 5.3 本流年行动清单（7-12条）

**【绑定缺失数 - 必须做】**
${missingNumbers.length > 0 ? missingNumbers.map((m, i) => `
- ☐ ${i+1}. 针对缺失数 **${m}** 的具体练习（见第三章训练法）
`).join('') : '- ☐ 今年没有缺失数绑定，专注于发挥优势'}

**【绑定年龄档要点】**
- ☐ 至少完成1次"阶段核心"相关的深度反思
- ☐ 建立/优化你的"关键机制"执行路径
- ☐ 遇到偏离时，使用"偏离修正"策略而不是自责

**【通用行动】**
- ☐ 每月末做一次月度复盘（对照流年主题）
- ☐ 找到一个可以互相监督的伙伴或社群
- ☐ 把今年最突破的一件事记录下来（故事资产）

### 5.4 偏离纠偏机制（Not-Self复位5步）

| 步骤 | 动作 | 具体操作 |
|------|------|---------|
| 1. 命名 | 识别"Not-Self"状态 | 当你感到【焦虑/逃避/失控】时，命名它 |
| 2. 暂停窗口 | 停止自动化反应 | 给自己30秒-3分钟的冷静期 |
| 3. 替代动作 | 做一个不同的动作 | 深呼吸 / 散步 / 喝水（三选一）|
| 4. 补能 | 回到内在权威 | 问自己："如果我的最高自我来决策，会怎么做？" |
| 5. 复盘记录 | 写下来 | 记录触发事件 + 反应 + 结果 + 下次调整 |

### 5.5 未来365天行动方案

**【第一周：校准期】**
- ☐ 校准：理解自己的核心数字含义
- ☐ 记录：写下你对自己缺失数的初步观察
- ☐ 建立：确定一个最简单的"每日小练习"

**【第一个月：建立习惯期】**
- ☐ 把缺失数训练变成每日流程（10-15分钟）
- ☐ 建立复盘习惯（每日睡前3分钟）
- ☐ 完成第1次Not-Self复位记录

**【半年：验证迭代期】**
- ☐ 验证：6个月后重新评估缺失数影响是否减弱
- ☐ 迭代：调整策略，优化你的"升级路径"
- ☐ 总结：提炼出1-2个可复用的"成长心法"
`;
  },

  /**
   * 流年主题
   */
  getYearTheme(personalYear) {
    const themes = {
      1: { type: '破局与独立', opportunity: '新的开始、突破瓶颈、建立个人品牌', risk: '过于自我、忽视他人、冲动决策', keywords: ['新生', '突破', '主导'] },
      2: { type: '合作与平衡', opportunity: '建立深度关系、合伙项目、直觉增强', risk: '犹豫不决、过度妥协、被动等待', keywords: ['合作', '耐心', '直覺'] },
      3: { type: '表达与创造', opportunity: '创意爆发、社交活跃、自我表达', risk: '过于分散、三分钟热度、逃避责任', keywords: ['创造', '表达', '社交'] },
      4: { type: '根基与结构', opportunity: '建立稳定系统、打好基础、厚积薄发', risk: '过于保守、缺乏灵活、死板坚持', keywords: ['稳定', '积累', '结构'] },
      5: { type: '自由与突破', opportunity: '突破限制、跨界探索、迎接变化', risk: '逃避责任、过度自由、缺乏焦点', keywords: ['突破', '自由', '变革'] },
      6: { type: '责任与和谐', opportunity: '家庭/团队责任、导师角色、财富回流', risk: '过度承担、控制欲、牺牲自己', keywords: ['责任', '平衡', '引领'] },
      7: { type: '内省与智慧', opportunity: '深度思考、精神成长、疗愈清理', risk: '过于内收、与世隔绝、分析瘫痪', keywords: ['内省', '智慧', '疗愈'] },
      8: { type: '成就与丰盛', opportunity: '事业突破、财富显化、影响力扩大', risk: '过度追逐、失衡、物质主义', keywords: ['成就', '丰盛', '扩张'] },
      9: { type: '整合与放下', opportunity: '结束旧篇章、智慧传承、视野开阔', risk: '沉溺过去、逃避现实、无法放手', keywords: ['放下', '整合', '圆融'] },
      11: { type: '启示与理想', opportunity: '灵感爆发、愿景清晰、精神影响', risk: '不切实际、压力过大、理想破灭', keywords: ['启示', '理想', '赋能'] },
      22: { type: '大师课题', opportunity: '大型项目落地、改变世界、留下遗产', risk: '控制欲、完美主义、透支健康', keywords: ['建设', '传承', '突破'] },
      33: { type: '慈悲课题', opportunity: '无条件给予、灵魂疗愈、成为灯塔', risk: '过度牺牲、拯救者情结、耗竭', keywords: ['慈悲', '疗愈', '灯塔'] }
    };
    return themes[personalYear] || themes[1];
  },

  /**
   * 结语
   */
  buildConclusion(lifePath, attitude, birthDay, personalYear, missingNumbers, isZh) {
    const missing = missingNumbers.length > 0 ? missingNumbers.join('、') : '无';

    return `## 🌟 结语：融合叙事

你的 **${lifePath}** 主轨决定了你终将走向【】；你的 **${attitude}** 触发机制决定了你会在【】变得强或失控；你的 **${birthDay}** 行动方式决定了你要用【】来验证选择。

**${personalYear}** 流年把重点落在【】。

而缺失数 **【${missing}】** 就是你今年要用训练完成的"升级钥匙"。

---

**【一句收束】**

今年的升级钥匙不是【】，而是【】。当你真正理解了这个课题，你会发现：所有的缺失，都是伪装的礼物。

---

*报告生成：Life Numerology | lifenumerology.shop*
`;
  }
};

// 补充 vars 引用
REPORT_PROMPT.buildChapter5 = function(personalYear, missingNumbers, age, ageGroup, isZh) {
  const yearTheme = this.getYearTheme(personalYear);
  const missing = missingNumbers.length > 0 ? missingNumbers.join('、') : '无';
  
  // 修正：使用传入的vars（需要从外部注入）
  const vars = window.__reportVars || {};
  const lifePath = vars.lifePath || '?';
  const attitude = vars.attitude || '?';
  const birthDay = vars.birthDay || '?';

  return `
## 🚀 第五章：本流年战略 + 未来365天行动方案

### 5.1 流年主题总宣言

**【${personalYear} 流年】核心主题：${yearTheme.type}**

- **机会窗口：** ${yearTheme.opportunity}
- **风险预警：** ${yearTheme.risk}
- **今年关键词：** ${yearTheme.keywords.join(' / ')}

### 5.2 今年的行动原则（5条）

| 原则 | 内容 |
|------|------|
| 原则1 | 用 **${lifePath}** 的方式启动——做事前先找到你的核心动力 |
| 原则2 | 用 **${attitude}** 处理触发——被激惹时先暂停再反应 |
| 原则3 | 用 **${birthDay}** 做验证——让行动可衡量、可复盘 |
| 原则4 | 把缺失数 **【${missing}】** 当作训练清单，每周至少练习1次 |
| 原则5 | 每次重大决策后做一次复盘，记录实际 vs 预期 |

### 5.3 本流年行动清单（7-12条）

**【绑定缺失数 - 必须做】**
${missingNumbers.length > 0 ? missingNumbers.map((m, i) => `
- ☐ ${i+1}. 针对缺失数 **${m}** 的具体练习（见第三章训练法）
`).join('') : '- ☐ 今年没有缺失数绑定，专注于发挥优势'}

**【绑定年龄档要点】**
- ☐ 至少完成1次"阶段核心"相关的深度反思
- ☐ 建立/优化你的"关键机制"执行路径
- ☐ 遇到偏离时，使用"偏离修正"策略而不是自责

**【通用行动】**
- ☐ 每月末做一次月度复盘（对照流年主题）
- ☐ 找到一个可以互相监督的伙伴或社群
- ☐ 把今年最突破的一件事记录下来（故事资产）

### 5.4 偏离纠偏机制（Not-Self复位5步）

| 步骤 | 动作 | 具体操作 |
|------|------|---------|
| 1. 命名 | 识别"Not-Self"状态 | 当你感到【】时，命名它 |
| 2. 暂停窗口 | 停止自动化反应 | 给自己30秒-3分钟的冷静期 |
| 3. 替代动作 | 做一个不同的动作 | 深呼吸 / 散步 / 喝水（三选一）|
| 4. 补能 | 回到内在权威 | 问自己："如果我的最高自我来决策，会怎么做？" |
| 5. 复盘记录 | 写下来 | 记录触发事件 + 反应 + 结果 + 下次调整 |

### 5.5 未来365天行动方案

**【第一周：校准期】**
- ☐ 校准：理解自己的核心数字含义
- ☐ 记录：写下你对自己缺失数的初步观察
- ☐ 建立：确定一个最简单的"每日小练习"

**【第一个月：建立习惯期】**
- ☐ 把缺失数训练变成每日流程（10-15分钟）
- ☐ 建立复盘习惯（每日睡前3分钟）
- ☐ 完成第1次Not-Self复位记录

**【半年：验证迭代期】**
- ☐ 验证：6个月后重新评估缺失数影响是否减弱
- ☐ 迭代：调整策略，优化你的"升级路径"
- ☐ 总结：提炼出1-2个可复用的"成长心法"
`;
};

// 修正 Chapter5 中的 vars 引用问题
const _originalBuildChapter5 = REPORT_PROMPT.buildChapter5;
REPORT_PROMPT.buildChapter5 = function(personalYear, missingNumbers, age, ageGroup, isZh) {
  // 从全局获取 vars（由调用方设置）
  const v = (typeof window !== 'undefined' && window.__reportVars) ? window.__reportVars : {};
  return _originalBuildChapter5.call(this, personalYear, missingNumbers, age, ageGroup, isZh, v);
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = REPORT_PROMPT;
}
