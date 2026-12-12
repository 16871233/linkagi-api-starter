module.exports = function ledger(rows, uid, q = '', page = 1, size = 10) {
  const latest = new Map();
  for (const row of rows) {
    if (row.uid !== uid || row.kind !== 'topup' || row.status !== 'paid') continue;
    if (row.channel !== 'wx' && row.channel !== 'ali') continue;
    const key = `${row.channel}:${row.tx}`;
    const previous = latest.get(key);
    if (!previous || row.id > previous.id) latest.set(key, row);
  }

  const query = q.trim();
  const matches = [];
  let cents = 0;
  for (const row of latest.values()) {
    if (query && row.order !== query && row.tx !== query) continue;
    const [yuan, fraction = ''] = row.amount.split('.');
    cents += Number(yuan + fraction.padEnd(2, '0'));

    // Date.parse retains milliseconds; keep any finer precision for ties.
    const tail = (row.paidAt.match(/\.\d{3}(\d+)/)?.[1] ?? '').replace(/0+$/, '');
    matches.push({ id: row.id, time: Date.parse(row.paidAt), tail });
  }

  matches.sort((a, b) => b.time - a.time ||
    (a.tail < b.tail ? 1 : a.tail > b.tail ? -1 : b.id - a.id));
  const start = (page - 1) * size;
  return { total: matches.length, cents, ids: matches.slice(start, start + size).map(r => r.id) };
};