// Where the stone people of the Matenadaran stand, who they are and who made them. Only
// numbers and words, no picture code. All places are in the frame of the court (see
// matenadaranPlan.js): u to the right of a visitor who looks at the museum, v towards the
// avenue, y up from the datum of the court.

// The ground these places were measured for. "shift" moves a whole group for a terrace
// that stands elsewhere; with the measured terrace every shift is zero.
export const terrace = 0.21
export const stageTop = -6.08
export const wallFront = 15.6
export const shift = { monument: [0, 0, 0], scholars: [0, 0, 0] }

// Seen from the avenue: the slab with the letters behind the raised hand, the seat, Koryun
// on his knees beside it. "size" of a figure is metres for one unit of its recipe.
export const slab = { u: -1.26, w: 1.58, deep: 0.52, top: 0.4, joints: [0.94, 2.88, 4.03], letters: { top: 0.19, row: 0.39, high: 0.335, at: [0.145, 0.49, 0.81, 1.16] } }
export const seat = { u: 0.39, w: 2.72, high: 1.0, from: 0, to: 2.48 }
export const mashtots = {
  figure: 'mashtots', u: 0.87, v: 0.98, size: 3.36, yaw: 0,
  name: ['Mesrop Mashtots', 'Մեսրոպ Մաշտոց'], by: ['Ghukas Chubaryan', 'Ղուկաս Չուբարյան'], year: 1967,
}
export const koryun = {
  figure: 'koryun', u: 2.24, v: 3.05, size: 2.5, yaw: -1.66,
  name: ['Koryun', 'Կորյուն'], by: ['Ghukas Chubaryan', 'Ղուկաս Չուբարյան'], year: 1967,
}
export const eagle = { figure: 'eagle', u: 5.86, y: -1.17, size: 1, name: ['Eagle, sword and shield', 'Արծիվ, սուր և վահան'] }
// The first sentence that was written with Armenian letters (Proverbs 1:2).
export const words = {
  lines: ['ՃԱՆԱՉԵԼ ԶԻՄԱՍՏՈՒԹԻՒՆ ԵՒ', 'ԶԽՐԱՏ ԻՄԱՆԱԼ ԶԲԱՆՍ ՀԱՆՃԱՐՈՅ'],
  en: 'To know wisdom and instruction; to perceive the words of understanding.',
  u: [-8.0, -2.6], y: [-0.76, -1.12], high: 0.28,
}

// The six scholars before the front of the museum, from left to right.
// The block breaks forward from the sill of the great frame, v is the middle of the figure.
export const pedestal = { v: -2.46, foot: 3.31, from: 2.26, w: 1.09, front: -2.06, out: 0.08, cap: 0.115, neck: 0.2, sole: [0.84, 0.12, 0.8], letter: 0.115 }
export const tall = 3.3
const half = [12.2, 8.5, 4.77]
export const scholars = [
  { figure: 'roslin', u: -half[0], name: ['Toros Roslin', 'Թորոս Ռոսլին'], carved: 'ԹՈՐՈՍ ՌՈՍԼԻՆ', by: ['Arsham Shahinyan', 'Արշամ Շահինյան'], year: 1967 },
  { figure: 'tatevatsi', u: -half[1], name: ['Grigor Tatevatsi', 'Գրիգոր Տաթևացի'], carved: 'ԳՐԻԳՈՐ ՏԱԹԵՒԱՑԻ', by: ['Adibek Grigoryan', 'Ադիբեկ Գրիգորյան'], year: 1967 },
  { figure: 'shirakatsi', u: -half[2], name: ['Anania Shirakatsi', 'Անանիա Շիրակացի'], carved: 'ԱՆԱՆԻԱ ՇԻՐԱԿԱՑԻ', by: ['Grigor Badalyan', 'Գրիգոր Բադալյան'], year: 1963 },
  { figure: 'khorenatsi', u: half[2], name: ['Movses Khorenatsi', 'Մովսես Խորենացի'], carved: 'ՄՈՎՍԵՍ ԽՈՐԵՆԱՑԻ', by: ['Yerem Vardanyan', 'Երեմ Վարդանյան'], year: 1964 },
  { figure: 'gosh', u: half[1], name: ['Mkhitar Gosh', 'Մխիթար Գոշ'], carved: 'ՄԽԻԹԱՐ ԳՈՇ', by: ['Ghukas Chubaryan', 'Ղուկաս Չուբարյան'], year: 1967 },
  { figure: 'frik', u: half[0], name: ['Frik', 'Ֆրիկ'], carved: 'ՖՐԻԿ', by: ['Suren Nazaryan', 'Սուրեն Նազարյան'], year: 1967 },
]
// Where a visitor stands before a statue and which one it is, or null.
export function statueAt(u, v) {
  const near = scholars.find((q) => Math.abs(u - q.u - shift.scholars[0]) < 1.7 && v > pedestal.v + shift.scholars[2] && v < pedestal.v + shift.scholars[2] + 7)
  if (near) return near
  const front = wallFront + shift.monument[2]
  return Math.abs(u - shift.monument[0] - 0.8) < 3.6 && v > front && v < front + 9 ? mashtots : null
}
