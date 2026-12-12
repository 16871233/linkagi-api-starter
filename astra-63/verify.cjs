const {execFileSync} = require('node:child_process');
const path = require('node:path');
for (const id of ['62','62-b','62-c','63','63-b','63-c','63-repair']) {
  const run = (name) => execFileSync(process.execPath, [path.join(__dirname, 'base', name+'.cjs'), path.join(__dirname,'results',id+'.cjs')], {encoding:'utf8'}).trim().split('\n').at(-1);
  console.log(id, run('check'), run('extra'));
}
