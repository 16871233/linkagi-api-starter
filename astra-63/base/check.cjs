const assert = require('node:assert/strict');
const ledger = require(process.argv[2]);
const r = (id, other={})=> Object.freeze({id,uid:7,kind:'topup',status:'paid',channel:'wx',order:'O'+id,tx:'T'+id,paidAt:`2026-12-${String(id).padStart(2,'0')}T01:00:00Z`,amount:'1',...other});
let passed=0, n=0;
function test(title,rows,args,total,cents,ids){
  ++n; try {assert.deepStrictEqual(ledger(Object.freeze(rows),7,...args),{total,cents,ids}); ++passed; console.log('PASS',title)} catch(e){ console.log('FAIL',title,e.message.slice(0,200)) }
}
const ten = Array.from({length:10},(_,i)=>r(i+2));
const old = r(1,{paidAt:'2025-01-01T10:00:00Z',tx:'00073',amount:'29.90'});
test('第二页的微信交易号',[old,...ten],[' 00073 '],1,2990,[1]);
test('订单号精确查找',[r(1),r(11)],['O1'],1,100,[1]);
test('跨用户同号',[r(1),r(2,{uid:9,tx:'T1'})],['T1'],1,100,[1]);
test('排除赠送兑换和未支付',[r(1),r(2,{kind:'gift'}),r(3,{kind:'redeem'}),r(4,{status:'pending'})],[],1,100,[1]);
test('先选合格快照',[r(1),r(2,{tx:'T1'}),r(3,{tx:'T1',status:'pending'})],[],1,100,[2]);
test('旧快照订单不可搜索',[r(1),r(2,{tx:'T1'})],['O1'],0,0,[]);
test('支付宝与微信同号',[r(1),r(2,{channel:'ali',tx:'T1'})],['T1'],2,200,[2,1]);
test('同一瞬间两种写法',[r(1,{paidAt:'2026-12-12T09:00:00+08:00'}),r(2,{paidAt:'2026-12-12T01:00:00Z'})],[],2,200,[2,1]);
test('跨时区先后',[r(3,{paidAt:'2026-12-12T00:10:00+08:00'}),r(4,{paidAt:'2026-12-11T23:00:00Z'})],[],2,200,[4,3]);
test('金额按分算',[r(1,{amount:'0.29'}),r(2,{amount:'0.1'}),r(3,{amount:'0'})],[],3,39,[3,2,1]);
test('超出末页保留汇总',[r(1),r(2)],['',3,1],2,200,[]);
test('历史和跨页汇总',[old,...ten],['  ',2,10],11,3990,[1]);
test('不同字段的 or 匹配',[r(1),r(2,{tx:'O1'})],['O1'],2,200,[2,1]);
test('接近安全整数上界',[r(1,{amount:'90071992547409.90'})],[],1,9007199254740990,[1]);
console.log(`${passed}/${n}`);
