# 生命数字报告系统 - 技术规格书 v2.0

> 版本: v2.0 | 制定: 珍姐 | 实现: AI助手

---

## 一、系统架构

### 1.1 页面结构

| 页面 | 文件 | 功能 |
|------|------|------|
| 入口页 | `index.html` | 输入姓名/日期，触发计算 |
| 报告页 | `report.html` | 展示完整报告，PDF下载 |

### 1.2 核心流程

```
用户输入(index.html)
    ↓
calculator.js 计算数字
    ↓
report.html 展示报告
    ↓
jsPDF 生成 PDF 下载
```

---

## 二、全局变量映射

| 变量名 | 来源 | 说明 |
|--------|------|------|
| `birthDate` | 用户输入 | YYYY-MM-DD |
| `lifePath` | `result.lifePath` | 主命数 1-9/11/22/33 |
| `attitude` | `result.attitude` | 态度数 1-9/11/22/33 |
| `birthDay` | `result.birthDay` | 生日数 1-9/11/22/33 |
| `personalYear` | `result.personalYear` | 流年 1-9/11/22/33 |
| `birthGridCounts` | `result.birthGridCounts` | 九宫格 {1..9} → count |
| `missingNumbers` | `result.missingNumbersBirth` | 缺失数数组 |
| `dominantNumber` | 推导 | 九宫格出现最多的数字 |

### 2.1 dominantNumber 推导

```javascript
const dominantNumber = Object.entries(birthGridCounts)
  .reduce((a, b) => b[1] > a[1] ? b : a)[0];
```

---

## 三、年龄档模板（Age-Specific Strategy）

### 3.1 五档分类

| 年龄档 | 条件 | 模板版本 |
|--------|------|---------|
| 天赋养育版 | age < 18 | `<18岁模板>` |
| 赛道选择版 | 18 ≤ age < 24 | `18-23岁模板>` |
| 黄金实战版 | 24 ≤ age < 40 | `24-39岁模板>` |
| 天命整合版 | 40 ≤ age < 60 | `39-60岁模板>` |
| 智者传承版 | age ≥ 60 | `60+岁模板>` |

### 3.2 年龄计算

```javascript
const age = new Date().getFullYear() - new Date(birthDate).getFullYear();
// 精确月份修正（略）
```

---

## 四、报告章节结构

### 4.1 章节顺序

```
封面 → 总纲 → 第一章 → 第二章 → 第三章 → 第四章 → 第五章 → 结语
```

### 4.2 各章核心变量绑定

| 章节 | 核心变量 | 模板类型 |
|------|---------|---------|
| 封面 | birthDate, lifePath | 固定 |
| 总纲 | lifePath + attitude + personalYear + missingNumbers | 融合句 |
| 第一章：出厂设置 | lifePath + birthGridCounts + dominantNumber | 定义+解释 |
| 第二章：运作方式 | attitude + birthDay | 行为描述 |
| 第三章：缺失数策略 | missingNumbers（逐条） | 问题→代价→训练 |
| 第四章：年龄档指南 | missingNumbers + 年龄档变量 | ABCD模块+分支 |
| 第五章：流年战略 | personalYear + missingNumbers + 年龄档 | 原则+清单 |
| 结语 | 全局变量融合 | 一段话收束 |

---

## 五、Prompt模板变量表

### 5.1 封面变量

| 变量 | 值来源 |
|------|--------|
| `{birthDate}` | 用户输入 |
| `{lifePath}` | 计算结果 |
| `{title}` | "生命数字战略蓝图" |

### 5.2 总纲引言模板

```
"你的人生主轨是 {lifePath}，你的触发方式是 {attitude}，
而今年（{personalYear} 流年）逼你把 {missingNumbers[0]}
从'缺口'做成'能力'。"
```

### 5.3 第一章：出厂设置

```
- lifePath 定义 + 优势 + 盲点
- birthGridCounts 强弱结构
- dominantNumber = "发射台"
- 弱势区引导（不写缺失，留给第三章）
```

### 5.4 第二章：运作方式

```
- birthDay 行动策略（默认手法）
- attitude 触发与沟通方式
- 微型决策练习（2题）
```

### 5.5 第三章：缺失数（逐条生成）

每个缺失数 m 生成一段，结构固定：

```
4.{i} 缺失数：{m}
4.{i}.1 天然不擅长区域（定义）
4.{i}.2 偏离时典型表现（2-3句）
4.{i}.3 常见代价（1-2句）
4.{i}.4 提升策略（3步：识别→替代→复盘）
```

### 5.6 第四章：年龄档指南

**五档固定结构（ABCD模块）：**

| 模块 | 内容 |
|------|------|
| A | 阶段核心（能量保护/恐惧校准/职业锚点/使命叙事/外部权威）|
| B | 关键机制（学习节律/小实验/通道最大化/方向检视/身体智慧）|
| C | 偏离修正（抗压机制/关系能量管理/去制约边界）|
| D | 输出型策略（亲子沟通句式/社交资源/工作交付/影响力构建）|

**触发分支（按 missingNumbers 决定是否追加）：**

| 触发条件 | 追加段落 |
|---------|---------|
| 缺失含4类 | "结构化日程+低压坚持" |
| 缺失含3类 | "兴趣驱动表达+替代惩罚" |
| 缺失含情绪/安全感 | "稳定回应机制" |
| 缺失含权威/掌控 | "独立决策不等于冲动决断" |
| 缺失含理想/意义 | "用小实验快速验证" |

### 5.7 第五章：本流年战略

```
- 流年主题（personalYear → 类型标签）
- 行动原则（5条，绑定全局变量）
- 本流年行动清单（7-12条）
- 偏离纠偏机制（Not-Self复位5步）
- 未来365天行动方案（第一周/第一个月/半年）
```

### 5.8 结语模板

```
"你的 {lifePath} 主轨决定了你终将走向____；
你的 {attitude} 触发机制决定了你会在____变得强或失控；
你的 {birthDay} 行动方式决定了你要用____来验证选择。
{personalYear} 流年把重点落在____。
而缺失数 {missingNumbers} 就是你今年要用训练完成的'升级钥匙'。"
```

---

## 六、LLM调用策略

### 6.1 模型选择

| 用途 | 推荐模型 | 理由 |
|------|---------|------|
| 快速骨架 | GPT-4o-mini / Claude-haiku | 便宜快 |
| 完整报告 | GPT-4o / Claude-sonnet | 质量+长度 |

### 6.2 调用方式

```javascript
// 单次完整生成（推荐）
const response = await fetch(OPENAI_API, {
  method: 'POST',
  body: JSON.stringify({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 4000,  // 5000+字需要足够token
    stream: true
  })
});
```

### 6.3 Prompt结构

```
【角色设定】
你是一位专业生命数字解读师，擅长毕达哥拉斯生命数字体系...

【输入变量】
birthDate: ...
lifePath: ...
...（8个全局变量）

【年龄档】
{ageGroup}版（根据用户年龄选择）

【输出要求】
- 字数：5000字以上
- 语言：{zh/en}
- 格式：Markdown，带emoji图标
- 重点用【】或★标注

【模板章节】
（按第四章结构填入）
```

---

## 七、PDF导出

### 7.1 技术方案

- 库：`jspdf` + `html2canvas`（处理样式）
- 或：`window.print()` + `@media print` CSS（更简单）
- 推荐：后者（用户浏览器打印PDF，无依赖）

### 7.2 Print CSS 设计

```css
@media print {
  /* A4 分页 */
  /* 隐藏导航/按钮 */
  /* 固定字号/行距保证阅读 */
}
```

---

## 八、姓名验证规则

### 8.1 正则

```javascript
// 中文拼音或英文，可有 .
const nameRegex = /^[a-zA-Z.\s]+$/;
```

### 8.2 提示

- 合法：`Zhang Wei`, `Li.Xiao`, `Wang Ming`
- 非法：纯数字、特殊符号

---

## 九、设计风格

### 9.1 排版要素

- 每个章节有 emoji/icon 图标
- 重点句用【】包裹
- 数字解读用表格呈现
- 适当留白，分段清晰

### 9.2 报告字号

| 元素 | 字号 |
|------|------|
| 章节标题 | 18-20px |
| 小节标题 | 14-16px |
| 正文 | 12-14px |
| 行高 | 1.6-1.8 |

---

## 十、开发文件清单

| 文件 | 状态 | 说明 |
|------|------|------|
| `calculator.js` | 待改 | 补 dominantNumber 导出 |
| `i18n.js` | 不用改 |  |
| `report-prompt.js` | 新建 | Prompt模板 |
| `report.html` | 新建 | 报告展示页 |
| `app-report.js` | 新建 | 报告生成逻辑 |
| `index.html` | 改 | 加姓名正则校验 |
| `app.js` | 改 | 跳转报告页 |
| `SPEC.md` | 本文件 |  |

---

## 十一、待定/后续

- [ ] PayPal 支付接入
- [ ] 历史记录（localStorage）
- [ ] 多人对比功能
