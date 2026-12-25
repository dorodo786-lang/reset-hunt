import assert from 'node:assert/strict'
globalThis.document = {
  createElement() {
    return {
      getContext() {
        return {
          createRadialGradient() {
            return { addColorStop() {} }
          },
          fillRect() {},
          fillText() {},
        }
      },
    }
  },
}
const { house, garage } = await import('../src/house.js')
const { yard } = await import('../src/yard.js')
const { interior } = await import('../src/inside.js')
const { spots, route, walk } = await import('../src/space.js')
const { flush } = await import('../src/art.js')
yard()
house()
garage()
interior()
flush()
assert.equal(spots.length, 26)
assert.equal(new Set(spots.map((s) => s.name)).size, spots.length)
let missing = 0
for (const s of spots) {
  const r = route({ x: 0, y: 0, z: 17.73 }, s)
  if (!r.length) missing++
  else {
    assert.ok(route(r.at(-1), spots[0]).length, 'No return route from ' + s.name)
    assert.ok(route({ x: 0, y: 0, z: 21.6 }, s).length, 'Portrait spawn unreachable ' + s.name)
  }
  console.log(s.name, r.length)
  for (let i = 1; i < r.length; i++) {
    for (let j = 1; j <= 5; j++) {
      const x = r[i - 1].x + ((r[i].x - r[i - 1].x) * j) / 5,
        z = r[i - 1].z + ((r[i].z - r[i - 1].z) * j) / 5
      assert.notEqual(walk(x, z, r[i - 1].y), null)
    }
  }
}
console.log(spots.length, missing)
assert.equal(missing, 0)
