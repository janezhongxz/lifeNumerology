/**
 * 生命数字计算器 - 核心算法
 * 规格: 数字生命（毕达哥拉斯生命数字）铁计算规范 v1.0
 * 方案B: 保留 11/22/33
 */

// ============ 字母映射表（毕达哥拉斯）============
const LETTER_MAP = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9
};

// 元音集合（Y为辅音）
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

// ============ 核心函数 ================

/**
 * DR9: 数字化简到 1-9（不保留11/22/33）
 */
function DR9(x) {
  if (x < 10) return x;
  let sum = digitSum(x);
  while (sum >= 10) {
    sum = digitSum(sum);
  }
  return sum;
}

/**
 * DR11223: 数字化简到 1-9/11/22/33（保留卓越数）
 */
function DR11223(x) {
  if (x === 11 || x === 22 || x === 33) return x;
  if (x < 10) return x;
  let sum = digitSum(x);
  while (sum >= 10) {
    if (sum === 11 || sum === 22 || sum === 33) return sum;
    sum = digitSum(sum);
  }
  return sum;
}

/**
 * 数字各位求和
 */
function digitSum(n) {
  return String(n).split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
}

/**
 * 校验日期有效性
 */
function isValidDate(yyyy, mm, dd) {
  const date = new Date(yyyy, mm - 1, dd);
  return date.getFullYear() === parseInt(yyyy) &&
         date.getMonth() === parseInt(mm) - 1 &&
         date.getDate() === parseInt(dd);
}

// ============ 拼音处理 ================

/**
 * 姓名转拼音（标准化）
 * 注意：这里需要接入拼音库，暂用占位
 * 实际使用时用 pinyin-pro 或 chinese-to-pinyin
 */
async function nameToPinyin(nameCn) {
  // 动态加载拼音库
  if (typeof window === 'undefined') {
    // Node.js 环境
    try {
      const { default: pinyin } = await import('pinyin');
      const py = pinyin(nameCn, { style: 'normal' });
      return py.map(p => p[0]).join(' ');
    } catch (e) {
      console.error('拼音库加载失败', e);
      return nameCn;
    }
  } else {
    // 浏览器环境 - 使用CDN加载
    if (!window.pinyinLite) {
      await loadPinyinLib();
    }
    return window.pinyinLite(nameCn);
  }
}

function loadPinyinLib() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/pinyin@2.11.2/dist/pinyin.min.js';
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

/**
 * 标准化拼音: ü→V, 大写, 去除非字母
 * 注意: pinyin库对"吕"输出"lv"，对"刘"输出"liu"
 * 只有原拼音中包含ü（含lv形式）才需要处理V
 */
function normalizePinyin(pinyinRaw) {
  // 先把无声调拼音中的ü（含小写ü或大写Ü）统一处理
  // 拼音库对"吕"的输出可能是"lv"或"lu"，对"刘"是"liu"
  let normalized = pinyinRaw
    .replace(/ü/g, 'V')   // 小写ü → V
    .replace(/Ü/g, 'V');  // 大写Ü → V
  
  // 转为大写
  normalized = normalized.toUpperCase();
  
  // 去除所有非字母字符
  return normalized.replace(/[^A-Z]/g, '');
}

// ============ 主计算函数 ================

/**
 * 完整生命数字计算
 * @param {string} birthDate - YYYY-MM-DD 格式
 * @param {string} nameCn - 中文姓名
 * @param {number} queryYear - 流年计算年份（可选）
 */
async function calculate(birthDate, nameCn, queryYear = null) {
  // 1. 解析日期
  const [yyyy, mm, dd] = birthDate.split('-');
  const Y4 = String(yyyy);
  const M2 = String(mm).padStart(2, '0');
  const D2 = String(dd).padStart(2, '0');

  if (!isValidDate(yyyy, mm, dd)) {
    throw new Error('Invalid date');
  }

  // 2. 姓名处理
  const namePinyinRaw = await nameToPinyin(nameCn);
  const namePinyinLetters = normalizePinyin(namePinyinRaw);

  // 3. 出生数字串（移除0）
  const birthDigitString = Y4 + M2 + D2;
  const birthDigitStringNoZero = birthDigitString.replace(/0/g, '');

  // ============ 4. 核心计算 ============

  // 4.1 生命路径数 Life Path
  const lifePathSum = digitSum(Y4) + digitSum(M2) + digitSum(D2);
  const lifePath = DR11223(lifePathSum);

  // 4.2 生日数 Birth Day
  const birthDay = DR11223(parseInt(D2, 10));

  // 4.3 态度数 Attitude
  const attitudeSum = digitSum(M2) + digitSum(D2);
  const attitude = DR11223(attitudeSum);

  // 4.4 流年运势 Personal Year
  let personalYear = null;
  if (queryYear) {
    const qy = String(queryYear);
    const personalYearSum = digitSum(qy) + digitSum(M2) + digitSum(D2);
    personalYear = DR11223(personalYearSum);
  }

  // ============ 5. 姓名数字 ============

  // 5.1 表达数 Expression
  const expressionSum = namePinyinLetters.split('').reduce((sum, c) => {
    return sum + (LETTER_MAP[c] || 0);
  }, 0);
  const expression = DR11223(expressionSum);

  // 5.2 灵魂数 Soul Urge（元音和）
  const soulVowels = namePinyinLetters.split('').filter(c => VOWELS.has(c));
  const soulUrgeSum = soulVowels.reduce((sum, c) => {
    return sum + (LETTER_MAP[c] || 0);
  }, 0);
  const soulUrge = soulVowels.length > 0 ? DR11223(soulUrgeSum) : 0;

  // 5.3 外在人格数 Personality（辅音和）
  const personalityConsonants = namePinyinLetters.split('').filter(c => !VOWELS.has(c));
  const personalitySum = personalityConsonants.reduce((sum, c) => {
    return sum + (LETTER_MAP[c] || 0);
  }, 0);
  const personality = DR11223(personalitySum);

  // 5.4 成熟数 Maturity
  const maturity = DR11223(lifePath + expression);

  // ============ 6. 九宫格统计 ============
  const birthGridCounts = {};
  for (let n = 1; n <= 9; n++) {
    birthGridCounts[n] = 0;
  }
  for (const ch of birthDigitStringNoZero) {
    const num = parseInt(ch, 10);
    if (num >= 1 && num <= 9) {
      birthGridCounts[num]++;
    }
  }

  // 6.2 缺失数
  const missingNumbersBirth = [];
  for (let n = 1; n <= 9; n++) {
    if (birthGridCounts[n] === 0) {
      missingNumbersBirth.push(n);
    }
  }

  // ============ 7. 黑洞数（业力缺失）============
  const nameDigitSeq = namePinyinLetters.split('').map(c => LETTER_MAP[c] || 0).filter(d => d > 0);
  const countName = {};
  for (let n = 1; n <= 9; n++) {
    countName[n] = 0;
  }
  for (const d of nameDigitSeq) {
    countName[d]++;
  }

  const karmicLessons = [];
  for (let n = 1; n <= 9; n++) {
    if (birthGridCounts[n] === 0 && countName[n] === 0) {
      karmicLessons.push(n);
    }
  }

  // ============ 8. 推导 dominantNumber ============
  const entries = Object.entries(birthGridCounts);
  const dominant = entries.reduce((a, b) => b[1] > a[1] ? b : a);
  const dominantNumber = parseInt(dominant[0]);

  // ============ 返回结果 ============
  return {
    lifePath,
    birthDay,
    attitude,
    personalYear,
    expression,
    soulUrge,
    personality,
    maturity,
    birthGridCounts,
    missingNumbersBirth,
    karmicLessons,
    dominantNumber,
    debug: {
      namePinyinRaw,
      namePinyinLetters,
      birthDigitString,
      birthDigitStringNoZero
    }
  };
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { calculate, DR9, DR11223, normalizePinyin };
}
