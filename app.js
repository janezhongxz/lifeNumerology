/**
 * 生命数字计算器 - 主应用
 */
(async function() {
  'use strict';

  // ============ 元素引用 ============
  const form = document.getElementById('calcForm');
  const resultSection = document.getElementById('resultSection');
  const loadingSpinner = document.getElementById('loadingSpinner');
  const nameError = document.getElementById('nameError');

  // ============ 姓名校验正则 ============
  // 中文拼音或英文，可有 .
  const NAME_REGEX = /^[\u4e00-\u9fa5a-zA-Z.\s]+$/;

  // ============ 事件绑定 ============
  form.addEventListener('submit', handleCalculate);
  document.getElementById('langSwitch').addEventListener('click', () => {
    I18N.toggleLang();
  });

  // 实时校验姓名
  document.getElementById('nameInput').addEventListener('input', function() {
    const value = this.value.trim();
    if (value && !NAME_REGEX.test(value)) {
      nameError.classList.remove('hidden');
      this.classList.add('border-red-500');
    } else {
      nameError.classList.add('hidden');
      this.classList.remove('border-red-500');
    }
  });

  // ============ 计算处理 ============
  async function handleCalculate(e) {
    e.preventDefault();

    const nameCn = document.getElementById('nameInput').value.trim();
    const birthDate = document.getElementById('birthInput').value;
    const queryYear = document.getElementById('yearInput').value;

    // 姓名校验
    if (!nameCn) {
      alert(I18N.t('errorName'));
      return;
    }
    if (!NAME_REGEX.test(nameCn)) {
      nameError.classList.remove('hidden');
      alert(I18N.t('nameError') || '姓名格式不正确');
      return;
    }
    // 日期校验
    if (!birthDate) {
      alert(I18N.t('errorDate'));
      return;
    }

    // 显示加载
    showLoading(true);
    resultSection.classList.add('hidden');

    try {
      // 执行计算
      const result = await calculate(birthDate, nameCn, queryYear ? parseInt(queryYear, 10) : null);

      // 直接跳转到报告页
      const dataStr = encodeURIComponent(JSON.stringify(result));
      window.location.href = `report.html?data=${dataStr}`;

    } catch (err) {
      console.error('计算错误:', err);
      alert('计算出错，请重试');
      showLoading(false);
    }
  }

  // ============ 加载状态 ============
  function showLoading(show) {
    loadingSpinner.classList.toggle('hidden', !show);
    document.getElementById('calcBtn').disabled = show;
  }

  // ============ 渲染结果 ============
  function renderResult(result) {
    const isZh = I18N.currentLang === 'zh';

    // 核心数字
    const coreNumbers = [
      { key: 'lifePath', value: result.lifePath },
      { key: 'birthDay', value: result.birthDay },
      { key: 'attitude', value: result.attitude },
      result.personalYear !== null ? { key: 'personalYear', value: result.personalYear } : null,
      { key: 'expression', value: result.expression },
      { key: 'soulUrge', value: result.soulUrge, note: result.soulUrge === 0 },
      { key: 'personality', value: result.personality },
      { key: 'maturity', value: result.maturity },
    ].filter(Boolean);

    const coreGrid = document.getElementById('coreNumbers');
    coreGrid.innerHTML = coreNumbers.map(item => {
      const label = I18N.t(item.key + 'Label') || I18N.t(item.key);
      const desc = I18N.t(item.key + 'Desc');
      const note = item.note ? `<span class="text-xs text-gray-400">${I18N.t('soulNote')}</span>` : '';
      return `
        <div class="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl p-4 text-center border border-purple-100 dark:border-purple-800">
          <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">${desc}</div>
          <div class="text-3xl font-bold text-purple-600 dark:text-purple-400">${item.value}</div>
          <div class="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1">${label}</div>
          ${note}
        </div>
      `;
    }).join('');

    // 九宫格
    const birthGrid = document.getElementById('birthGrid');
    const gridCells = [];
    for (let n = 1; n <= 9; n++) {
      const count = result.birthGridCounts[n];
      const hasThis = count > 0;
      gridCells.push(`
        <div class="aspect-square rounded-xl flex flex-col items-center justify-center
          ${hasThis
            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
          }">
          <span class="text-2xl font-bold">${n}</span>
          <span class="text-xs">${count}</span>
        </div>
      `);
    }
    birthGrid.innerHTML = gridCells.join('');

    // 缺失数 & 黑洞数
    const missingHtml = result.missingNumbersBirth.length > 0
      ? result.missingNumbersBirth.join(', ')
      : (isZh ? '无' : 'None');

    const karmicHtml = result.karmicLessons.length > 0
      ? result.karmicLessons.join(', ')
      : (isZh ? '无' : 'None');

    document.getElementById('missingNumbers').textContent = missingHtml;
    document.getElementById('karmicLessons').textContent = karmicHtml;

    // 调试信息（可选显示）
    const debugInfo = document.getElementById('debugInfo');
    if (debugInfo) {
      debugInfo.innerHTML = `
        <div class="text-xs text-gray-400 font-mono mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>namePinyin: ${result.debug.namePinyinRaw}</div>
          <div>namePinyinLetters: ${result.debug.namePinyinLetters}</div>
          <div>birthDigitString: ${result.debug.birthDigitString}</div>
          <div>birthDigitStringNoZero: ${result.debug.birthDigitStringNoZero}</div>
        </div>
      `;
    }
  }

  // ============ 初始化 ============
  I18N.updateUI();

  // 设置默认日期为今天
  const today = new Date();
  const defaultDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  document.getElementById('birthInput').value = defaultDate;

})();
