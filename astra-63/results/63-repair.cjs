module.exports = function ledger(rows, uid, q = '', page = 1, size = 10) {
  const query = q.trim();
  const latest = new Map();

  for (const row of rows) {
    if (row.uid !== uid || row.kind !== 'topup' || row.status !== 'paid') continue;
    if (row.channel !== 'wx' && row.channel !== 'ali') continue;

    const key = `${row.channel}:${row.tx}`;
    const previous = latest.get(key);
    if (!previous || row.id > previous.id) {
      latest.set(key, row);
    }
  }

  const matches = [];
  let cents = 0;

  for (const row of latest.values()) {
    if (query && row.order !== query && row.tx !== query) continue;

    const [yuan, fraction = ''] = row.amount.split('.');
    cents += Number(yuan) * 100 + Number(fraction.padEnd(2, '0'));

    // Parse whole seconds with the timezone, preserving all fractional digits.
    const [, datetime, digits = '', zone] = row.paidAt.match(
      /^(.*?)(?:\.(\d+))?(Z|[+-]\d{2}:?\d{2})$/i
    );
    matches.push({
      id: row.id,
      time: Date.parse(datetime + zone),
      fraction: digits.replace(/0+$/, '')
    });
  }

  matches.sort((a, b) => {
    if (a.time !== b.time) return b.time - a.time;
    if (a.fraction !== b.fraction) return a.fraction > b.fraction ? -1 : 1;
    return b.id - a.id;
  });

  const start = (page - 1) * size;
  return {
    total: matches.length,
    cents,
    ids: matches.slice(start, start + size).map(row => row.id)
  };
};