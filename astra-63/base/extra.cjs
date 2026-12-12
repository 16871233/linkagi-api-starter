const ledger = require(process.argv[2]);
const rows = [[101,'123900'], [102,'123100']].map(([id,t]) => ({id, uid:7, order:`O${id}`, tx:`T${id}`, paidAt:`2026-12-12T12:00:00.${t}Z`, status:'paid', kind:'topup', amount:'1.00', channel:'wx'}));
for (const {id,paidAt} of rows) console.log(id,paidAt,Date.parse(paidAt));
const ids = ledger(rows,7).ids;
console.log('expected: [101, 102] actual:',ids,ids.join(',')==='101,102'?'PASS':'FAIL');
