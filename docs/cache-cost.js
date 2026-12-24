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
  const money = n => '¥' + (n/1e9).toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 9});
  const bars = byId('result').querySelectorAll('.meter i');
  const types = ['普通输入', '读缓存', '输出'];
  function update() {
    const share = Number(byId('share').value);
    byId('percent').textContent = share + '%';
    const raw = ['total','out'].map(id => byId(id).value.trim());
    const invalid = raw.some(v => !/^\d+$/.test(v) || Number(v)>1000000) || Number(raw[0])===0;
    byId('result').hidden = invalid;
    byId('problem').hidden = !invalid;
    if (invalid) {
      byId('problem').textContent = '总输入填 1 至 1,000,000 的整数，输出可以为 0。请直接填数字，不加逗号。';
      return;
    }
    const calc = estimate(byId('model').value, Number(byId('group').value), Number(raw[0]), Number(raw[1]), share);
    byId('tier').textContent = calc.long ? '超长文本档' : '标准档';
    byId('amount').textContent = money(calc.sum);
    byId('diff').textContent = '不读缓存 ' + money(calc.baseline) + '，节省 ' + ((1-calc.sum/calc.baseline)*100).toFixed(1) + '%';
    byId('pieces').replaceChildren();
    types.forEach((label, i) => {
      bars[i].style.width = 100*calc.pieces[i]/calc.sum + '%';
      const term = document.createElement('dt');
      const sub = document.createElement('small');
      const value = document.createElement('dd');
      term.textContent = label + ' · ' + calc.counts[i].toLocaleString('zh-CN');
      sub.textContent = '¥' + calc.units[i]/1000 + ' / 百万 Token';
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
