'use strict';
const el = id => document.getElementById(id);
const catalog = JSON.parse(el('catalog').textContent);
const ids = Object.keys(catalog);
const t = (zh,en) => document.documentElement.lang === 'en' ? en : zh;
const pickers = [el('sel0'),el('sel1')];
const filters = [el('find0'),el('find1')];
const examples = [...document.querySelectorAll('[data-models]')];
const defaults = examples[0].dataset.models.split(',');
const otherLang = el('lang').getAttribute('href');
const order = ['Codex | Sale号池','Codex | Plus号池','Codex | Pro号池','Codex | Pro+号池'];
function part(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function fill(i,selected) {
  const needle = filters[i].value.trim().toLowerCase();
  const found = ids.filter(id=>id.toLowerCase().includes(needle));
  const picker = pickers[i];
  picker.replaceChildren();
  if(i === 1 && !needle) picker.add(new Option(t('只查一个模型','One model only'),''));
  for(const name of found) picker.add(new Option(name,name));
  picker.disabled = !found.length;
  if(!found.length) picker.add(new Option(t('没有匹配项','No matches'),''));
  if(found.includes(selected) || (i===1 && !needle && !selected)) picker.value=selected;
  else if(found.includes(needle)) picker.value=needle;
}
function list(groups){
  const ul = part('ul','');
  for(const group of [...groups].sort((a,b)=>order.indexOf(a)-order.indexOf(b))){
    ul.append(part('li',group));
  }
  return ul;
}
function update() {
  const out = el('result');
  out.replaceChildren();
  el('feedback').replaceChildren();
  const [a,b] = pickers.map(s=>s.value);
  const valid = Boolean(a) && pickers.every(s=>!s.disabled);
  el('share').disabled = !valid;
  const encoded = valid ? '#'+a+(b?','+b:''):'';
  el('lang').setAttribute('href',otherLang+encoded);
  for(const sample of examples) sample.setAttribute('aria-pressed',String(valid&&sample.dataset.models===[a,b].join(',')));
  if(!valid) {
    out.append(part('h2',t('没找到这个模型','No matching model')),part('p',t('缩短关键词再试试，或去模型广场查看新上架的模型。','Try fewer characters or check the live catalog.')));
    return;
  }
  const both = Boolean(b && a!==b);
  const groups = catalog[a].filter(group=>!both||catalog[b].includes(group));
  if(groups.length) {
    out.append(part('h2',both?t('有 '+groups.length+' 个共同分组',groups.length+' shared group'+(groups.length===1?'':'s')):t('有 '+groups.length+' 个可选分组',groups.length+' available group'+(groups.length===1?'':'s'))));
    out.append(part('code',both?a+' + '+b:a),list(groups));
    out.append(part('p',both?t('选其中一个，确认这把 Key 允许调用两个模型。','Pick one group and allow both models on the key.'):t('建 Key 时选其中一个分组。','Choose one of these groups for your key.')));
  } else {
    out.append(part('h2',t('没有共同分组','No shared group')),part('p',t('按当前列表，两个模型需要分别建 Key。','Use a separate key for each model.')));
    for (const name of [a,b]) out.append(part('code',name),list(catalog[name]));
  }
}
function show(pair){
  filters.forEach((input,i)=>{input.value='';fill(i,pair[i]||'');});
  update();
}
function fromLink(){
  const pair=location.hash.slice(1).split(',');
  if(!location.hash){show(defaults);return;}
  if(pair.length<=2&&pair.every(id=>ids.includes(id))) show(pair);
  else {show(defaults); el('feedback').textContent=t('链接中的模型未收录，已显示示例。','Unknown model in link. Showing an example.');}
}
filters.forEach((input,i)=>{
  input.addEventListener('input',()=>{fill(i,input.value.trim()?pickers[i].value:'');update();});
  pickers[i].addEventListener('change',update);
});
for(const sample of examples) sample.addEventListener('click',()=>show(sample.dataset.models.split(',')));
el('reset').addEventListener('click',()=>show(defaults));
el('share').addEventListener('click',async()=>{
  const url=new URL(location.pathname.split('/').pop(),'https://16871233.github.io/linkagi-api-starter/');
  url.hash=pickers.map(s=>s.value).filter(Boolean).join(',');
  try{
    await navigator.clipboard.writeText(url.href);
    el('feedback').textContent=t('查询链接已复制。','Link copied.');
  }catch{
    const field=part('input','');
    field.readOnly=true;
    field.value=url.href;
    field.setAttribute('aria-label',t('请手动复制查询链接','Copy this link manually'));
    el('feedback').replaceChildren(field);
    field.select();
  }
});
window.addEventListener('hashchange',fromLink);
fromLink();
