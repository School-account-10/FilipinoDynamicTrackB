// Run "node make-fallback.js" after editing db.json.
// It rewrites db-fallback.js so the activity still works when index.html is opened by double-click.
const fs = require('fs')
const data = JSON.parse(fs.readFileSync(__dirname + '/db.json', 'utf8'))
fs.writeFileSync(
  __dirname + '/db-fallback.js',
  '// Generated from db.json by make-fallback.js. Do not edit by hand.\nwindow.OEC_DB = ' + JSON.stringify(data, null, 2) + ';\n'
)
console.log('db-fallback.js updated')
