/**
 * 国际化 - 中英双语
 */
const I18N = {
  currentLang: 'zh',

  translations: {
    zh: {
      // 标题
      title: '生命数字计算器',
      subtitle: 'Life Numerology Calculator',

      // 表单
      nameLabel: '姓名（中文）',
      namePlaceholder: '请输入您的姓名',
      birthLabel: '出生日期',
      yearLabel: '查询年份（流年）',
      yearPlaceholder: '留空则不计算流年',
      calculate: '立即计算',

      // 结果标题
      resultTitle: '您的生命数字报告',
      resultSubtitle: 'Life Numerology Report',

      // 核心数字
      coreNumbers: '核心数字',
      lifePath: '生命路径数',
      lifePathDesc: 'Life Path Number',
      birthDay: '生日数',
      birthDayDesc: 'Birth Day Number',
      attitude: '态度数',
      attitudeDesc: 'Attitude Number',
      personalYear: '流年数字',
      personalYearDesc: 'Personal Year',
      expression: '表达数',
      expressionDesc: 'Expression Number',
      soulUrge: '灵魂数',
      soulUrgeDesc: 'Soul Urge Number',
      personality: '外在人格数',
      personalityDesc: 'Personality Number',
      maturity: '成熟数',
      maturityDesc: 'Maturity Number',

      // 九宫格
      birthGrid: '天赋九宫格',
      birthGridDesc: 'Birth Grid（数字出现次数）',
      missingNumbers: '出生缺失数',
      missingNumbersDesc: 'Missing Numbers（天赋课题）',
      karmicLessons: '黑洞数/业力数',
      karmicLessonsDesc: 'Karmic Lessons',

      // 解读提示
      soulNote: '（元音不足时为0）',

      // 按钮
      recalculate: '重新计算',
      shareResult: '分享结果',

      // 语言切换
      langSwitch: 'EN / 中文',

      // 错误
      errorName: '请输入姓名',
      errorDate: '请选择有效日期',
      nameError: '姓名只支持中文、英文、拼音和点号（.）',

      // 底部
      footer: 'Life Numerology'
    },

    en: {
      title: 'Life Numerology Calculator',
      subtitle: 'Numerology Report',

      nameLabel: 'Name（Chinese）',
      namePlaceholder: 'Enter your name',
      birthLabel: 'Birth Date',
      yearLabel: 'Query Year（Personal Year）',
      yearPlaceholder: 'Leave empty to skip',
      calculate: 'Calculate',

      resultTitle: 'Your Life Numerology Report',
      resultSubtitle: 'Numerology Analysis',

      coreNumbers: 'Core Numbers',
      lifePath: 'Life Path',
      lifePathDesc: 'Life Path Number',
      birthDay: 'Birth Day',
      birthDayDesc: 'Birth Day Number',
      attitude: 'Attitude',
      attitudeDesc: 'Attitude Number',
      personalYear: 'Personal Year',
      personalYearDesc: 'Personal Year Number',
      expression: 'Expression',
      expressionDesc: 'Expression Number',
      soulUrge: 'Soul Urge',
      soulUrgeDesc: 'Soul Urge Number',
      personality: 'Personality',
      personalityDesc: 'Personality Number',
      maturity: 'Maturity',
      maturityDesc: 'Maturity Number',

      birthGrid: 'Birth Grid',
      birthGridDesc: 'Number Occurrences',
      missingNumbers: 'Missing Numbers',
      missingNumbersDesc: 'Birth Lessons',
      karmicLessons: 'Karmic Lessons',
      karmicLessonsDesc: 'Soul Lessons',

      soulNote: '(0 means insufficient vowels)',

      recalculate: 'Recalculate',
      shareResult: 'Share',

      langSwitch: '中文 / EN',

      errorName: 'Please enter your name',
      errorDate: 'Please select a valid date',
      nameError: 'Name only supports Chinese, English, Pinyin and dots (.)',

      footer: 'Life Numerology'
    }
  },

  t(key) {
    return this.translations[this.currentLang][key] || key;
  },

  setLang(lang) {
    this.currentLang = lang;
    this.updateUI();
  },

  toggleLang() {
    this.currentLang = this.currentLang === 'zh' ? 'en' : 'zh';
    this.updateUI();
  },

  updateUI() {
    // 更新所有带 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (this.translations[this.currentLang][key]) {
        el.textContent = this.translations[this.currentLang][key];
      }
    });

    // 更新所有带 data-i18n-placeholder 属性的元素
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (this.translations[this.currentLang][key]) {
        el.placeholder = this.translations[this.currentLang][key];
      }
    });

    // 更新 html lang 属性
    document.documentElement.lang = this.currentLang;
  }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = I18N;
}
