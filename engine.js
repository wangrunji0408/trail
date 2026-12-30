// Grid indices run across rows. Body: head to tail. Memory: oldest to newest.
const Engine = (() => {
  const dirs = 'URDL'
  function parse({ map, ...spec }) {
    const rows = map.split('/'), w = rows[0].length, tiles = [...rows.join('')]
    const find = c => tiles.flatMap((t,i) => t === c ? [i] : [])
    const body = [...'@12345'].map(t => tiles.indexOf(t)).filter(i => i >= 0)
    const fruits = tiles.flatMap((t,i) => 'rby'.includes(t) ? [i] : [])
    const plates = find('*')
    const near = tiles.map((_,i) => [i-w, i%w === w-1 ? -1 : i+1, i+w, i%w ? i-1 : -1])
    if (rows.some(r => r.length !== w) || find('@').length !== 1 || find('E').length !== 1 ||
        body.some((p,i) => i && !near[p].includes(body[i-1])) || body.length-1 > spec.cap ||
        fruits.length > 30 || spec.goal.length > spec.cap) throw Error(spec.title)
    return { ...spec, w, h: rows.length, tiles, near, plates, exit: tiles.indexOf('E'),
      bit: tiles.map((_,i) => fruits.includes(i) ? 1 << fruits.indexOf(i) : 0),
      start: { body, memory: '_'.repeat(body.length-1), eaten: 0, cache: '' } }
  }
  function matches(level, s) { return s.memory.replace(/^_+/, '') === level.goal }
  function lit(level, s) { return level.plates.every(i => s.body.includes(i)) }
  function won(level, s) { return s.body[0] === level.exit }
  // The exit checks the body *after* following the head. A growing tail stays put.
  function step(level, s, dir, feedback) {
    const p = level.near[s.body[0]][dirs.indexOf(dir)], tile = level.tiles[p]
    if (!tile || tile === '#' || p === s.body[1] || won(level,s)) return null
    let { memory, eaten, cache } = s, add = ''
    if (level.bit[p] & ~eaten) {
      add = tile
      eaten |= level.bit[p]
    } else if (tile === 'o') {
      if (cache) add = cache
      else cache = memory.at(-1).replace('_','')
    } else if (tile === '~') memory = memory.slice(-1)
    memory = (memory + add).slice(-level.cap)
    const follow = s.body.slice(0, memory.length)
    if (follow.includes(p)) {
      if (feedback) feedback.reason = '蛇身挡住了去路'
      return null
    }
    const next = {body: [p, ...follow], memory, eaten, cache}
    if (tile === 'E' && (!matches(level,next) || !lit(level,next))) {
      if (feedback) feedback.reason = matches(level,next) ? '进门这一步，蛇身还得压住所有花印' : '记忆和门上的图案不一致'
      return null
    }
    return next
  }
  function key(s) { return s.body.join('.')+'|'+s.memory+'|'+s.eaten+'|'+s.cache }
  // Breadth-first search; caller distinguishes a budget limit from a dead end.
  function solve(level, start = level.start, limit = 120000) {
    const seen = new Set([key(start)])
    let queue = [[start,'']]
    while (queue.length) {
      const next = []
      for (const [s, path] of queue) {
        if (won(level,s)) return {path, size:seen.size}
        for (const d of dirs) {
          const n = step(level,s,d)
          if (!n) continue
          const k = key(n)
          if (seen.has(k)) continue
          seen.add(k)
          if (seen.size > limit) return {limit:true}
          next.push([n,path+d])
        }
      }
      queue = next
    }
    return {size:seen.size}
  }
  return {parse, dirs, matches, lit, won, step, key, solve}
})()
if (typeof module !== 'undefined') module.exports = Engine
