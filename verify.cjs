// Run with node verify.cjs. --record updates the route fixtures after edits.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const E = require('./engine.js')
const levels = require('./levels.js')
const path = __dirname + '/routes.json'
const record = process.argv.includes('--record')
const routes = record ? [] : JSON.parse(fs.readFileSync(path, 'utf8'))

for (const [i,spec] of levels.entries()) {
  const result = E.solve(E.parse(spec))
  assert.ok(result.path, spec.title)
  if (record) routes.push(result.path)
  assert.equal(routes[i].length, result.path.length, spec.title)

  const level = E.parse(spec)
  let s = level.start
  const history = []
  for (const d of routes[i]) {
    history.push([s, E.key(s)])
    s = E.step(level, s, d)
    assert.ok(s, spec.title + ' blocked at ' + history.length)
    assert.equal(s.body.length, s.memory.length + 1)
    assert.equal(new Set(s.body).size, s.body.length)
    assert.ok(s.body.every((p,j) => !j || level.near[p].includes(s.body[j-1])))
    assert.ok(s.memory.length <= level.cap)
  }
  assert.ok(E.won(level,s) && E.matches(level,s) && E.lit(level,s))
  for (const [state,key] of history.reverse()) assert.equal(E.key(state),key)

  // Removing access must make the objective impossible, not just more expensive.
  for (const t of ['~','o']) {
    if (!spec.map.includes(t)) continue
    const blocked = E.solve(E.parse({...spec,map:spec.map.replaceAll(t,'#')}))
    assert.ok(!blocked.limit && !blocked.path, spec.title + ' bypassed ' + t)
  }
  console.log(i+1, spec.title, routes[i].length, 'steps,', result.size, 'states')
}
assert.equal(routes.length,levels.length)
if (record) fs.writeFileSync(path, JSON.stringify(routes, null, 2) + '\n')
