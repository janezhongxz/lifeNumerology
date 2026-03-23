/**
 * 报告生成 - 主应用
 * 功能：从 URL 获取计算结果 → 生成报告 → PDF下载
 */
(async function() {
  'use strict';

  // ============ 全局变量 ============
  let reportData = null;
  let currentLang = 'zh';

  // ============ 初始化 ============
  async function init() {
    // 从 URL 参数获取计算结果
    const params = new URLSearchParams(window.location.search);
    const dataStr = params.get('data');
    
    if (!dataStr) {
      document.getElementById('loadingOverlay').innerHTML = `
        <p class="text-lg">没有找到报告数据</p>
        <p class="text-sm text-white/70 mt-2">请返回首页重新计算</p>
        <button onclick="window.close()" class="mt-4 px-6 py-2 bg-white/20 rounded-lg">关闭</button>
      `;
      return;
    }

    try {
      reportData = JSON.parse(decodeURIComponent(dataStr));
      
      // 设置全局变量（供prompt使用）
      window.__reportVars = {
        lifePath: reportData.lifePath,
        attitude: reportData.attitude,
        birthDay: reportData.birthDay,
        personalYear: reportData.personalYear
      };
      
      // 计算年龄
      const birthDate = new Date(reportData.birthDate);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      reportData.age = age;
      
      // 计算 dominantNumber
      const entries = Object.entries(reportData.birthGridCounts);
      const dominant = entries.reduce((a, b) => b[1] > a[1] ? b : a);
      reportData.dominantNumber = parseInt(dominant[0]);
      
      // 生成报告
      await generateReport();
      
    } catch (e) {
      console.error('初始化错误:', e);
      document.getElementById('loadingOverlay').innerHTML = `
        <p class="text-lg text-red-400">数据解析错误</p>
        <p class="text-sm mt-2">${e.message}</p>
      `;
    }
  }

  // ============ 报告生成 ============
  async function generateReport() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    const statusText = loadingOverlay.querySelector('p:nth-child(2)');
    
    try {
      // Step 1: 生成 prompt
      statusText.textContent = '正在构建报告框架...';
      
      const prompt = buildReportPrompt({
        birthDate: reportData.birthDate,
        lifePath: reportData.lifePath,
        attitude: reportData.attitude,
        birthDay: reportData.birthDay,
        personalYear: reportData.personalYear,
        birthGridCounts: reportData.birthGridCounts,
        missingNumbers: reportData.missingNumbersBirth,
        dominantNumber: reportData.dominantNumber,
        age: reportData.age,
        lang: currentLang
      });

      // Step 2: 调用 LLM
      statusText.textContent = '正在生成详细报告内容（30-60秒）...';
      
      const reportContent = await callLLM(prompt);
      
      // Step 3: 渲染
      statusText.textContent = '正在渲染报告...';
      renderReport(reportContent);
      
      // 隐藏加载
      loadingOverlay.classList.add('hidden');
      
    } catch (e) {
      console.error('生成错误:', e);
      statusText.textContent = '生成失败: ' + e.message;
      loadingOverlay.querySelector('.spinner').classList.add('hidden');
    }
  }

  /**
   * 构建完整 Prompt
   */
  function buildReportPrompt(vars) {
    // 使用 REPORT_PROMPT 模板
    if (typeof REPORT_PROMPT !== 'undefined') {
      return REPORT_PROMPT.buildPrompt(vars);
    }
    
    // 备用：内联模板
    return buildInlinePrompt(vars);
  }

  /**
   * 备用内联 Prompt（当 REPORT_PROMPT 不可用时）
   */
  function buildInlinePrompt(vars) {
    const { birthDate, lifePath, attitude, birthDay, personalYear, birthGridCounts, missingNumbers, dominantNumber, age, lang } = vars;
    const ageGroup = getAgeGroup(age);
    const isZh = lang === 'zh';
    const missingStr = missingNumbers.length > 0 ? missingNumbers.join('、') : '无';

    return `【角色】你是专业生命数字解读师，风格犀利精准、有温度。

【输入】
- 出生日期：${birthDate}
- 生命路径数：${lifePath}
- 态度数：${attitude}
- 生日数：${birthDay}
- 流年数字：${personalYear || '未提供'}
- 九宫格：${JSON.stringify(birthGridCounts)}
- 最强数字：${dominantNumber}
- 缺失数：${missingStr}
- 年龄：${age}岁（${ageGroup}档）

【要求】
- 5000字以上
- 语言：${isZh ? '简体中文' : 'English'}
- Markdown格式，带emoji图标
- 重点用【】包裹

【结构】
## 🌟 封面
（标题、生命数字战略蓝图、${birthDate}）

## 📜 总纲
（一句话判词、核心参数表）

## 🔮 第一章：出厂设置
（${lifePath}主轨解释、九宫格强弱）

## ⚙️ 第二章：运作方式
（生日数行动策略、态度数沟通方式、微型练习）

## 📚 第三章：缺失数/提升策略
${missingNumbers.length > 0 ? missingNumbers.map((m, i) => `
（缺失数${m}：定义、表现、代价、3步提升法）
`).join('') : '（无缺失数）'}

## 🎯 第四章：${ageGroup}专项指南（${age}岁）
（A/B/C/D模块 + 触发分支 + 心理建设）

## 🚀 第五章：本流年战略
（${personalYear}流年主题、5原则、行动清单、Not-Self复位5步、365天方案）

## 🌟 结语
（融合叙事、一句收束）`;
  }

  /**
   * 获取年龄档
   */
  function getAgeGroup(age) {
    if (age < 18) return '天赋养育';
    if (age < 24) return '赛道选择';
    if (age < 40) return '黄金实战';
    if (age < 60) return '天命整合';
    return '智者传承';
  }

  /**
   * 调用 LLM API
   */
  async function callLLM(prompt) {
    // 检测是否配置了 API
    const apiKey = localStorage.getItem('openai_api_key') || '';
    const baseURL = localStorage.getItem('openai_api_url') || 'https://api.openai.com/v1';
    
    if (!apiKey) {
      // 演示模式：返回模拟报告
      return generateDemoReport();
    }

    const response = await fetch(`${baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      throw new Error(`API错误: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  /**
   * 演示模式报告（当没有API Key时）
   */
  function generateDemoReport() {
    const v = reportData;
    const ageGroup = getAgeGroup(v.age);
    
    return `# 🌟 生命数字战略蓝图

**${v.birthDate}**

---

★ 核心数字速览 ★

| 生命路径数 | 生日数 | 态度数 | 流年 |
|:---:|:---:|:---:|:---:|
| ${v.lifePath} | ${v.birthDay} | ${v.attitude} | ${v.personalYear} |

生命路径数 **${v.lifePath}** — 这是你人生的主旋律

---

## 📜 总纲：一句话判词

> 你的人生主轨是 **${v.lifePath}**，你的触发方式是 **${v.attitude}**，而今年（${v.personalYear} 流年）逼你把 ${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth[0] : '你的核心课题'} 从"缺口"做成"能力"。

**核心参数一览**

| 参数 | 值 | 说明 |
|------|-----|------|
| 生命路径数 | ${v.lifePath} | 你的人生主轨 |
| 态度数 | ${v.attitude} | 你如何被触发 |
| 生日数 | ${v.birthDay} | 你的行动默认模式 |
| 流年 | ${v.personalYear} | 今年的核心课题 |
| 缺失数 | ${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth.join('、') : '无'} | 今年要补的课 |

---

## 🔮 第一章：出厂设置

### 1.1 人生主轨：${v.lifePath}

**${v.lifePath}号主轨** 意味着你天生倾向于用【战略性思维】来推进生活和工作。你最容易赢在【系统规划和长远布局】；你也最需要警惕【过度计划而行动迟缓】。

**优势天赋：**
- 独立自主，有强烈的个人主见
- 天生的领导力，善于指引方向
- 创造力强，喜欢开创新事物

**常见盲点：**
- 有时过于固执，听不进建议
- 可能显得冷漠或疏离
- 过度关注目标而忽略他人感受

### 1.2 天赋九宫格

你的最强数字是 **${v.dominantNumber}**，它像是你的"发射台"——每次你把能量对准它，事情就会自动顺利。

| 数字 | 出现形态 | 次数 |
|:---:|:---:|:---:|
${Object.entries(v.birthGridCounts).map(([n, c]) => `| ${n} | ${'●'.repeat(c)}${'○'.repeat(Math.max(0, 3-c))} | ${c}次 |`).join('\n')}

**解读：**
- **${v.dominantNumber}（最强）**：你的稳定发射台
- **出现1-2次的数字**：你的"可用工具箱"，需要环境触发
- **出现0次的数字**：你的天然弱区，不需要强迫自己，补足就好

---

## ⚙️ 第二章：运作方式

### 2.1 你的行动策略（生日数 ${v.birthDay}）

你的生日数决定了你解决问题的"默认手法"是【独立思考后行动】。

**行动偏好：**
- 在面对压力时，你更可能【先想清楚再行动】
- 做决策时，你习惯【基于长期价值判断】
- 遇到阻力，你会【寻找替代方案而非放弃】

### 2.2 你的触发与沟通方式（态度数 ${v.attitude}）

你的 **${v.attitude} 号态度数** 让你在面对【挑战和压力】时立刻【激活防御反应】。

**沟通特点：**
- 别人接触你时，你最先呈现的是【直接和果断】
- 在开会/谈条件/做购物决策时，你更像【评估者】而不是【附和者】
- 你的触发词是【被否定、被控制、被忽视】

### 2.3 微型决策练习

**练习一：72小时延迟决策记录**
当你做一个重要决定时，记录：
1. 触发事件：
2. 第一反应：
3. 延迟后最终决定：
4. 验证结果：

**练习二：把直觉写成可验证条件**
当你说"我感觉..."时，试着把它翻译成"如果...我就..."

---

## 📚 第三章：缺失数/提升策略

${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth.map((m, i) => `
### 3.${i+1} 缺失数：${m}

#### 3.${i+1}.1 你天然不擅长的区域

数字 **${m}** 代表你人生某个需要"补课"的能力区。这不是缺点，而是你天生不那么依赖的解题思路。

#### 3.${i+1}.2 偏离时的典型表现

当你偏离时，你容易在【协作和情感连接】上耗能，表现为：
- 在团队中感到不自在
- 倾向于独自解决问题
- 可能忽视他人的情感需求

#### 3.${i+1}.3 它造成的常见代价

- 你可能会【错过重要的合作机会】，导致【事业天花板提前到来】
- 长期积累下来，你会发现【人际关系表面化】

#### 3.${i+1}.4 提升策略（3步法）

**Step A：识别触发条件**
→ 当出现【想要立刻自己干完】信号时，先暂停，不要立刻反应

**Step B：替代动作**
→ 用【主动询问他人意见】替代你本能的独立行动

**Step C：复盘指标**
→ 每周用【记录今天请了谁帮忙、谁帮了你】做一次复盘记录
`).join('') : `
你没有出生缺失数——这意味着你的人生没有明显的"天赋缺口"，可以更自由地发挥所长。
`}

---

## 🎯 第四章：${ageGroup}专项指南（${v.age}岁）

**阶段定位：** ${ageGroup === '黄金实战' ? '土星回归前的立身之本，是建立事业和关系的核心期。' : ageGroup === '天赋养育' ? '成长关键期，原生能量的保护比任何成就都重要。' : ageGroup === '赛道选择' ? '学业和早期职业探索的黄金期，试错成本最低。' : ageGroup === '天命整合' ? '从"为生存而战"转向"为使命而活"的关键转折。' : '从"被疗愈者"成为"疗愈者"。'}

**【A 阶段核心】** ${ageGroup === '黄金实战' ? '职业锚点 - 找到你稳定输出的核心能力区' : ageGroup === '天赋养育' ? '能量保护 - 保护孩子的原生能量' : ageGroup === '赛道选择' ? '恐惧选择识别 - 选专业是基于想要还是害怕' : ageGroup === '天命整合' ? '从生存到使命叙事' : '外部权威的建立方式'}

**【B 关键机制】** ${ageGroup === '黄金实战' ? '通道天赋最大化 - 找到你最高效的表达→行动路径' : ageGroup === '天赋养育' ? '学习节律 - 找到孩子的能量高峰期' : ageGroup === '赛道选择' ? '专业匹配与试错策略 - 100小时验证法' : ageGroup === '天命整合' ? '人生下半场方向检视' : '身体智慧与疗愈分享'}

**【C 偏离修正】** ${ageGroup === '黄金实战' ? '抗压机制 - 区分真实压力和想象的压力' : ageGroup === '天赋养育' ? '情绪疏导与边界 - 稳定回应 > 立即满足' : ageGroup === '赛道选择' ? '独立决策边界 - 独立 ≠ 冲动' : ageGroup === '天命整合' ? '去制约边界 - 识别"我应该"的声音' : '放下控制边界 - 区分帮助和控制'}

**【D 输出型策略】** ${ageGroup === '黄金实战' ? '关系能量管理 - 识别消耗型和滋养型关系' : ageGroup === '天赋养育' ? '亲子沟通句式 - "我理解你感到..."' : ageGroup === '赛道选择' ? '社交与资源积累 - 弱关系网络' : ageGroup === '天命整合' ? '影响力构建 - 用专业输出建立影响力' : '智慧传承 - 写下来/录下来'}

**【心理建设】**
- ${ageGroup === '黄金实战' ? '你的价值不取决于职位或收入' : ageGroup === '天赋养育' ? '学习是为了理解世界，不是为了比较' : ageGroup === '赛道选择' ? '选择没有对错，只有适合和成长' : ageGroup === '天命整合' ? '你不需要向任何人证明自己' : '你的经验是宝贵的传承资产'}
- ${ageGroup === '黄金实战' ? '休息不是懒惰，是战略投资' : ageGroup === '天赋养育' ? '失败是探索的一部分，不是能力的定义' : ageGroup === '赛道选择' ? '大学是探索期，不是定型期' : ageGroup === '天命整合' ? '后半生可以跟前半生完全不同' : '帮助他人的同时也是在疗愈自己'}
- ${ageGroup === '黄金实战' ? '可以追求成功，但不要用健康换' : ageGroup === '天赋养育' ? '你的价值不取决于成绩或表现' : ageGroup === '赛道选择' ? '你不需要现在就确定一生的事业' : ageGroup === '天命整合' ? '真正的成熟是接纳自己的全部' : '年龄带给你的是智慧，不是限制'}

---

## 🚀 第五章：本流年战略

### 5.1 流年主题总宣言

**【${v.personalYear} 流年】核心主题：${getYearTheme(v.personalYear).type}】**

- **机会窗口：** ${getYearTheme(v.personalYear).opportunity}
- **风险预警：** ${getYearTheme(v.personalYear).risk}
- **今年关键词：** ${getYearTheme(v.personalYear).keywords.join(' / ')}

### 5.2 今年的行动原则（5条）

| 原则 | 内容 |
|------|------|
| 原则1 | 用 **${v.lifePath}** 的方式启动——做事前先找到你的核心动力 |
| 原则2 | 用 **${v.attitude}** 处理触发——被激惹时先暂停再反应 |
| 原则3 | 用 **${v.birthDay}** 做验证——让行动可衡量、可复盘 |
| 原则4 | 把缺失数 **【${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth.join('、') : '无'}】** 当作训练清单 |
| 原则5 | 每次重大决策后做一次复盘 |

### 5.3 本流年行动清单（7-12条）

${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth.map((m, i) => `- ☐ ${i+1}. 针对缺失数 **${m}** 的具体练习（见第三章训练法）`).join('\n') : '- ☐ 今年没有缺失数绑定，专注于发挥优势'}

- ☐ 至少完成1次"阶段核心"相关的深度反思
- ☐ 建立/优化你的"关键机制"执行路径
- ☐ 遇到偏离时，使用"偏离修正"策略而不是自责
- ☐ 每月末做一次月度复盘
- ☐ 找到一个可以互相监督的伙伴或社群
- ☐ 把今年最突破的一件事记录下来

### 5.4 偏离纠偏机制（Not-Self复位5步）

| 步骤 | 动作 | 操作 |
|------|------|------|
| 1 | 命名 | 识别"Not-Self"状态 |
| 2 | 暂停窗口 | 30秒-3分钟冷静期 |
| 3 | 替代动作 | 深呼吸/散步/喝水 |
| 4 | 补能 | 回到内在权威 |
| 5 | 复盘记录 | 记录事件+反应+结果 |

### 5.5 未来365天行动方案

**【第一周：校准期】**
- ☐ 理解自己的核心数字含义
- ☐ 写下对缺失数的初步观察
- ☐ 确定一个最简单的"每日小练习"

**【第一个月：建立习惯期】**
- ☐ 缺失数训练变成每日流程（10-15分钟）
- ☐ 建立复盘习惯（每日睡前3分钟）
- ☐ 完成第1次Not-Self复位记录

**【半年：验证迭代期】**
- ☐ 6个月后重新评估缺失数影响
- ☐ 调整策略，优化"升级路径"
- ☐ 提炼1-2个可复用的"成长心法"

---

## 🌟 结语

你的 **${v.lifePath}** 主轨决定了你终将走向【创造和引领】；你的 **${v.attitude}** 触发机制决定了你会在【被否定】时变得强或失控；你的 **${v.birthDay}** 行动方式决定了你要用【独立验证】来确认选择。

**${v.personalYear}** 流年把重点落在【${getYearTheme(v.personalYear).type}】。

而缺失数 **【${v.missingNumbersBirth.length > 0 ? v.missingNumbersBirth.join('、') : '无'}】** 就是你今年要用训练完成的"升级钥匙"。

今年的升级钥匙不是【完美主义】，而是【允许自己不完美但持续前进】。当你真正理解了这个课题，你会发现：所有的缺失，都是伪装的礼物。

---

*报告生成：Life Numerology | lifenumerology.shop*`;
  }

  /**
   * 获取流年主题
   */
  function getYearTheme(personalYear) {
    const themes = {
      1: { type: '破局与独立', opportunity: '新的开始、突破瓶颈、建立个人品牌', risk: '过于自我、忽视他人、冲动决策', keywords: ['新生', '突破', '主导'] },
      2: { type: '合作与平衡', opportunity: '建立深度关系、合伙项目、直觉增强', risk: '犹豫不决、过度妥协、被动等待', keywords: ['合作', '耐心', '直觉'] },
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
  }

  // ============ 渲染 ============
  function renderReport(content) {
    const container = document.getElementById('reportContent');
    
    // 简单处理Markdown（转换为HTML）
    let html = content
      // 标题
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      // 粗体
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // 斜体
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // 引用
      .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
      // 列表
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      // 换行
      .replace(/\n\n/g, '</p><p>')
      // 表格（简单处理）
      .replace(/\|(.+)\|/g, (match) => {
        const cells = match.split('|').filter(c => c.trim());
        if (cells.some(c => c.includes('---'))) return '';
        const isHeader = cells.some(c => c.includes('**') || c.match(/参数|值|说明|数字|出现|次数/));
        const tag = isHeader ? 'th' : 'td';
        return `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
      });
    
    // 包装列表
    html = html.replace(/(<li>.*?<\/li>)+/g, '<ul>$&</ul>');
    // 包装表格
    html = html.replace(/(<tr>.*?<\/tr>)+/g, '<table>$&</table>');
    
    container.innerHTML = `<p>${html}</p>`;
  }

  // ============ 事件绑定 ============
  document.getElementById('langSwitch').addEventListener('click', async () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    await generateReport();
  });

  // ============ 启动 ============
  init();

})();
