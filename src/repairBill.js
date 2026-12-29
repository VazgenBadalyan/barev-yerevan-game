// What a wild drive would cost the city, for the card in repairCard.js. The prices are made
// up and nobody pays: breaking things earns nothing here and costs nothing.
export const prices = {
  lamp: ['Street lamp', 180000],
  signal: ['Traffic light', 350000],
  sign: ['Road sign', 35000],
  bench: ['Bench', 90000],
  bin: ['Litter bin', 25000],
  container: ['Waste container', 120000],
  planter: ['Flower pot', 40000],
  flowers: ['Flower bed', 80000],
  scooter: ['Electric scooter', 150000],
  rack: ['Bicycle rack', 60000],
  parasol: ['Parasol', 45000],
  bollard: ['Bollard', 15000],
  chain: ['Chain post', 12000],
  table: ['Café furniture', 20000],
  tree: ['Tree', 100000],
  coffee: ['Coffee machine', 1200000],
  cabinet: ['Electric box', 250000],
  poster: ['Poster stand', 300000],
}
export const dram = (n) => '֏' + n.toLocaleString('en-US')

// A bin or two happen to everybody. The card is for more than that.
const many = 6,
  dear = 400000
export function repairBill() {
  const broken = new Map()
  const lines = () =>
    [...broken].map(([what, n]) => ({ name: prices[what][0], n, cost: n * prices[what][1] })).sort((a, b) => b.cost - a.cost)
  const total = () => lines().reduce((sum, q) => sum + q.cost, 0)
  return {
    add(what) {
      if (prices[what]) broken.set(what, (broken.get(what) ?? 0) + 1)
    },
    get wild() {
      return [...broken.values()].reduce((a, b) => a + b, 0) >= many || total() >= dear
    },
    // The dearest first, and the rest as one line, so the card stays small.
    close(most = 5) {
      const all = lines(),
        sum = total(),
        rest = all.splice(all.length > most ? most - 1 : most)
      broken.clear()
      if (rest.length) all.push({ name: 'Other things', n: rest.reduce((a, q) => a + q.n, 0), cost: rest.reduce((a, q) => a + q.cost, 0) })
      return { lines: all, total: sum }
    },
  }
}
