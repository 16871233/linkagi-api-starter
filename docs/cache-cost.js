'use strict';

// Prices per million, in tenths of a yuan before the group multiplier.
function estimate(model, group, total, out, share) {
  const long = total >= 272000;
  const sol = model === 'sol';
  const prices = sol ? (long ? [40, 2, 200] : [20, 1, 100]) :
    (long ? [160, 8, 600] : [80, 4, 400]);
  const cached = Math.round(total * share / 100);
  const counts = [total - cached, cached, out];
  const units = prices.map(rate => rate * group);
  const pieces = counts.map((v,i) => v * units[i]);
  const sum = pieces[0] + pieces[1] + pieces[2];
  const baseline = total * units[0] + pieces[2];
  return {long, counts, units, pieces, sum, baseline};
}

function mount() {
  const byId = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const locale = en ? 'en-US' : 'zh-CN';
  const money = n => '¥' + (n/1e9).toLocaleString(locale, {minimumFractionDigits: 2, maximumFractionDigits: 9});
  const bars = byId('result').querySelectorAll('.meter i');
  const types = en ? ['Uncached input', 'Cached input', 'Output'] : ['普通输入', '读缓存', '输出'];
  function update() {
    const share = Number(byId('share').value);
    byId('percent').textContent = share + '%';
    const raw = ['total','out'].map(id => byId(id).value.trim());
    const invalid = raw.some(v => !/^\d+$/.test(v) || Number(v)>1000000) || Number(raw[0])===0;
    byId('result').hidden = invalid;
    byId('problem').hidden = !invalid;
    if (invalid) {
      byId('problem').textContent = en
        ? 'Enter whole numbers without commas. Input must be 1 to 1,000,000 and output 0 to 1,000,000.'
        : '总输入填 1 至 1,000,000 的整数，输出填 0 至 1,000,000 的整数。请直接填数字，不加逗号。';
      return;
    }
    const calc = estimate(byId('model').value, Number(byId('group').value), Number(raw[0]), Number(raw[1]), share);
    byId('tier').textContent = calc.long ? (en ? 'Long context' : '超长文本档') : (en ? 'Standard' : '标准档');
    byId('amount').textContent = money(calc.sum);
    const saved = ((1-calc.sum/calc.baseline)*100).toFixed(1) + '%';
    byId('diff').textContent = en
      ? 'Without cache reads ' + money(calc.baseline) + ' · ' + saved + ' saved'
      : '不读缓存 ' + money(calc.baseline) + '，节省 ' + saved;
    byId('pieces').replaceChildren();
    types.forEach((label, i) => {
      bars[i].style.width = 100*calc.pieces[i]/calc.sum + '%';
      const term = document.createElement('dt');
      const sub = document.createElement('small');
      const value = document.createElement('dd');
      term.textContent = label + ' · ' + calc.counts[i].toLocaleString(locale);
      sub.textContent = '¥' + calc.units[i]/1000 + (en ? ' / 1M tokens' : ' / 百万 Token');
      term.append(sub);
      value.textContent = money(calc.pieces[i]);
      byId('pieces').append(term, value);
    });
  }
  byId('sheet').addEventListener('input', update);
  byId('more').addEventListener('click', () => {
    byId('out').value = '10000';
    update();
  });
  byId('reset').addEventListener('click', () => {
    for (const el of byId('sheet').querySelectorAll('input,select')) {
      if (el.tagName === 'SELECT') el.selectedIndex=0;
      else el.value = el.defaultValue;
    }
    update();
  });
  update();
  byId('sheet').hidden = false;
}

if (typeof document !== 'undefined') mount();
if (typeof module !== 'undefined') module.exports = {estimate};
