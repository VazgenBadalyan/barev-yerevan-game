import { BackSide, BufferGeometry, DoubleSide, FrontSide, InstancedMesh, Mesh, Scene, ShaderMaterial, WebGLRenderTarget } from 'three'

// Most of what lies ahead when the city opens stands behind the first row of houses.
// Every kind of surface needs a graphics program, and some computers take half a second
// for each. So the city is drawn once as plain shapes first, onto a small sheet nobody
// sees, and the graphics chip is asked which of them show. The city opens when those are
// ready. The others are left out of the picture until they are ready too, see opening.js.
//
// A wrong answer does no harm: that thing comes a moment later.
const wide = 1280 // dots across the sheet. What is smaller than such a dot can wait.
const coarse = 160 // On this one only what is as large as a thumbnail shows.
const enough = 1000 // milliseconds without an answer, and the thing counts as seen

// Only says where a shape is. That is ready long before any other program.
const vertexShader = `void main() {
  vec4 at = vec4(position, 1.);
  #ifdef USE_INSTANCING
  at = instanceMatrix * at;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * at;
}`
const fragmentShader = 'void main() { gl_FragColor = vec4(1.); }'
export const plain = (more) => new ShaderMaterial({ name: 'Plain shape', vertexShader, fragmentShader, colorWrite: false, ...more })

const surfaces = (q) => [q.material].flat()
// Shapes that this can draw where they really stand.
export const drawable = (q) => q.isMesh && !q.isSkinnedMesh && !q.isBatchedMesh && !q.morphTargetInfluences && !!q.geometry?.attributes?.position
// Small programs, and whatever says itself where it is, are not worth a question.
export const worthAsking = (q) => drawable(q) && !surfaces(q).some((m) => m.isShaderMaterial || !m.depthTest)
// Nobody sees through these.
export const solid = (q) => surfaces(q).every((m) => !m.transparent && !m.alphaTest && !m.alphaHash && !m.alphaToCoverage && !m.alphaMap && !(m.transmission > 0) && m.depthWrite)
const side = (q) => {
  const sides = surfaces(q).map((m) => m.side)
  return sides.every((s) => s === sides[0]) ? sides[0] : DoubleSide
}

export function firstSight(renderer, now = () => performance.now()) {
  // The side is part of the program, so there is one paper for each.
  const papers = (more) => Object.fromEntries([FrontSide, BackSide, DoubleSide].map((s) => [s, plain({ side: s, forceSinglePass: true, ...more })]))
  const walls = papers({}),
    // A little nearer than it is. Paint lies on the road, and it shows.
    asked = papers({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })
  const stage = new Scene(),
    gl = renderer.getContext?.()
  stage.matrixWorldAutoUpdate = false
  let sheet = null
  const like = (q, papers, more = {}) =>
    Object.create(q, {
      material: { value: papers[side(q)] },
      children: { value: [] },
      layers: { value: { test: () => true } },
      instanceColor: { value: null },
      onBeforeRender: { value: more.before ?? (() => {}) },
      onAfterRender: { value: more.after ?? (() => {}) },
    })
  function draw(list, camera) {
    const target = renderer.getRenderTarget(),
      clears = renderer.autoClear
    stage.children = list
    renderer.setRenderTarget(sheet)
    renderer.autoClear = false
    try {
      renderer.render(stage, camera)
    } finally {
      renderer.autoClear = clears
      renderer.setRenderTarget(target)
      stage.children = []
    }
  }
  return {
    get can() {
      return !!gl?.createQuery && !gl.isContextLost()
    },
    // One of each kind that it draws with, to have their programs made early.
    samples: () => [FrontSide, DoubleSide].flatMap((s) => [new Mesh(new BufferGeometry(), walls[s]), new InstancedMesh(new BufferGeometry(), walls[s], 1)]),
    // Which of these things show from there, with "all" around them, and which of those
    // are large. Works for "share" milliseconds at a time. sent hears of every shape
    // that has reached the graphics chip on the way.
    *look(things, camera, share, { all = things, sent = () => {} } = {}) {
      const ratio = camera.aspect || 1,
        questions = [],
        seen = new Set(),
        large = new Set(),
        sheets = []
      let start = now()
      const ask = (q, found) => {
        const question = gl.createQuery()
        return like(q, asked, {
          // Things beside the picture are never asked about.
          before() {
            questions.push({ q, question, found })
            gl.beginQuery(gl.ANY_SAMPLES_PASSED, question)
          },
          after: () => gl.endQuery(gl.ANY_SAMPLES_PASSED),
        })
      }
      try {
        for (const [across, found] of [[wide, seen], [coarse, large]]) {
          const w = Math.max(1, Math.round(ratio > 1 ? across : across * ratio))
          sheet = new WebGLRenderTarget(w, Math.max(1, Math.round(w / ratio)), { generateMipmaps: false })
          sheets.push(sheet)
          const target = renderer.getRenderTarget()
          renderer.setRenderTarget(sheet)
          renderer.clear()
          renderer.setRenderTarget(target)
          for (const [list, use] of [[all.filter(solid), (q) => like(q, walls)], [things, (q) => ask(q, found)]])
            for (let i = 0; i < list.length; i += 8) {
              const some = list.slice(i, i + 8)
              draw(some.map(use), camera)
              some.forEach(sent)
              if (now() - start < share) continue
              yield
              start = now()
            }
        }
        yield
        for (start = now(); ; ) {
          const late = now() - start > enough
          for (let i = questions.length; i--; ) {
            const { q, question, found } = questions[i]
            if (!late && !gl.getQueryParameter(question, gl.QUERY_RESULT_AVAILABLE)) continue
            if (late || gl.getQueryParameter(question, gl.QUERY_RESULT)) found.add(q)
            gl.deleteQuery(question)
            questions.splice(i, 1)
          }
          if (!questions.length) return { seen, large }
          yield
        }
      } finally {
        for (const one of sheets) one.dispose()
        sheet = null
      }
    },
  }
}
