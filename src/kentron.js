import { lanePlanting } from './moskovyanLane.js'
import isakovTrees from './isakovTrees.json' with { type: 'json' }
import avenueTrees from './avenueTrees.json' with { type: 'json' }
import { firdusDetail, pavedYard } from './firdusCourt.js'
import { campusTrees, clearCampus, paveCampus } from './campusPlan.js'
import { paveArch } from './prospectPlan.js'
import { collegePaths, courtDetails } from './campusCourt.js'
import { gardenTrees as terraceTrees, gardenPavers, kitchen, dining } from './greenGarden.js'
import { laneCrossing, abovyanPaving, abovyanFurniture, shadeId } from './abovyanWalk.js'
import { frontPaving, frontPlanting } from './moskovyanGardens.js'
import { writersGarden, writersPaving } from './writersCourt.js'
import { bloomFurniture, bloomPaving } from './bloomCourt.js'
import { furnishGarden, paveGarden } from './lettersGarden.js'
import { furnishTowers } from './saryanSouth.js'
import { furnishWineLane, paveWineLane } from './sarianYards.js'
import { buildLane, paintLane } from './buzandLane.js'
import { eminKerb, paveEmin } from './eminStreet.js'
import { sarmenKerb } from './sarmenKerb.js'
import {
  lampHeads,
  streetHalos,
  bindLamps,
  lightsChanged,
  lightFieldGLSL,
  updateLights,
} from './streetLighting.js'
import { vegetation, treeHeight } from './vegetation.js'
import { pitGround } from './cascadePitPlan.js'
import { bindCover, coverGLSL, meadowGLSL, groundPixelGLSL, surfaceGLSL, surfaceNormalsGLSL, paintSurfaces } from './groundCover.js'
import { ringPaving } from './ringPlan.js'
import { vinePaving } from './vineCourtPlan.js'
import { schoolPaving } from './rustaveliPlan.js'
import { nalPaving } from './nalbandyanPlan.js'
import { squareAsphalt } from './sakharovPlan.js'
import { paveHillside } from './hillsidePlan.js'
import { parkPaving } from './khachkarPlan.js'
import { sportsGround } from './pyunikPlan.js'
import { byPitch } from './academyPlan.js'
import { quarterPaving } from './marketQuarter.js'
import { observatoryID } from './observatory.js'
import { paveLane18 } from './isahakyanPlan.js'
import { fieldPaint, ayasTrees, ayasBounds } from './ayasField.js'
import { terrainTiles } from './terrainTiles.js'
import { atTheStart } from './roofRange.js'
import { nextBlocks, blockRest, closePlanes, selectPlaneDetail, treeBuckets, distantPavement, pavementUpgrade } from './streaming.js'
import { winter, treeActive } from './season.js'
import { smoothGraphics } from './engine.js'
import { churchPaving } from './pushkinPlan.js'
import { trimCells, detailCount } from './streetDetail.js'
import { trimStone } from './trimStone.js'
import { teryanPaving } from './teryanPlan.js'
import { signalHeads } from './signalHeads.js'
import { standing, trunks } from './standing.js'
import { carWall } from './carWalls.js'
import { roomForTree } from './treeSites.js'
import { signalPosts, walkSignals } from './walkSignals.js'
import { fallenLeaves } from './fallenLeaves.js'
import { pigeons } from './pigeons.js'
import { litterBins } from './litterBins.js'
import { drains } from './drains.js'
import { pianoPaving } from './babajanyanPlan.js'
import { nearFlight } from './khanjyanBridge.js'
import { courtPavers } from './abovyanCourt.js'
import { yardTrees as sayatYardTrees } from './sayatYards.js'
import { courtTrees } from './pushkinPlan.js'
import { paintPushkinCourt, pushkinTrees } from './pushkinCourt.js'
import { paintYeraz } from './yerazPaint.js'
import { onPaving, yardLane, inGarden } from './yerazPlan.js'
import { aramTrees, paintAramCourts } from './aramCourts.js'
import { avenuePaving, avenuePlanting } from './avenueYards.js'
import { zavaryanTrees, paveZavaryan } from './zavaryanFronts.js'
import { narPaving, chapel, churchTrees } from './narDosPlan.js'
import { railPaving, rails, insideRailYard } from './railwayPlan.js'
import { nearHill, westPaving } from './westHill.js'
import { printPaving } from './printPlan.js'
import { terminal } from './kilikiaPlan.js'
import { paving } from './aznavourPlan.js'
import { courtBounds, church } from './cathedralPlan.js'
import { gardenPlanting } from './tamanyanHomes.js'
import { riverTrees, showTreeCard, treeKinds } from './riverTrees.js'
import { davtashen } from './davtashenPlan.js'
import { inGorge, raisedRoad, landing, slope as factorySlope } from './gorgePlan.js'
import { gardenStone } from './shahumyan.js'
import { metroPaving } from './metroFountain.js'
import { metroOpening, libraryId } from './metroCourt.js'
import { stationPaving } from './david.js'
import { market } from './vernissagePlan.js'
import { isakovStops } from './noragyughPlan.js'
import { eastGardens } from './norkPlan.js'
import noragyughTrees from './noragyughTrees.json' with { type: 'json' }
import { metronomeId, upperSites, upperPlazas } from './upperPlan.js'
import { court } from './matenadaranPlan.js'
import { plots } from './baghramyanPlan.js'
import { gallery } from './tashir.js'
import { paintLanes } from './roadMarkings.js'
import { wornMarking } from './roadCondition.js'
import { streetConditions, paintAsphaltRepairs, shapeAsphaltRepairs } from './asphaltRepairs.js'
import { coverGeometry, manholeSites, paintCover } from './manholes.js'
import { gardenPaving } from './gardens.js'
import { clearGarden } from './gardenPlan.js'
import { curbDetails } from './curbSites.js'
import { furniture } from './streetFurniture.js'
import { openBuzand, buzandTrees, buzandCourt } from './buzandFronts.js'
import { distantWall, skylineRoof } from './skyline.js'
import { homes, character } from './housefronts.js'
import { civicIds, reserve, gardenTrees } from './civicPlan.js'
import { lavash } from './sites.js'
import { places } from './places.js'
import { insidePolygon } from './streets.js'
import deghatanTrees from './deghatanTrees.json' with { type: 'json' }
import kondGardens from './kondGardens.json' with { type: 'json' }
import { elevation, touchesKond, touchesNoragyugh, touchesNork } from './elevation.js'
import { shopBatches } from './storefronts.js'
import { yard, inCourt, neighbourCourt, hill, arcadeBlock, onSteps } from './sites.js'
import { streetArt } from './streetArt.js'
import { swanLake } from './swanLake.js'
import { avenueCoords, northBuildings } from './northPlan.js'
import { northernFacades } from './northBuildings.js'
import { paveNorth, northCrossings, promenadeStreet, openings } from './northStreet.js'
import { plazaDetails } from './squareDetails.js'
import { evening } from './squareShow.js'
import { westWing } from './kentronWorksPlan.js'
import { buildKentronWorks } from './kentronWorks.js'
import { squareBuildings } from './republicBuildings.js'
import { ornaments, underlay, plaza } from './squareGround.js'
import { squareWater } from './squareWater.js'
import { abovyan } from './abovyan.js'
import { facades, centre, plazaPoint, abovyanHeights } from './republicPlan.js'
import * as T from 'three'
import { scene, textures, mat, models, trees, mesh, phone, std, label, paint, camera, V, vegetation as planted } from './engine.js'
import { lanterns } from './oldStreet.js'
import { groundDetail } from './groundDetail.js'
import { noteGrass } from './turf.js'
import { pavingSlabs, shapeSlabs } from './pavingSlabs.js'
import { treePits } from './treePits.js'
import { breeze, windShade } from './wind.js'
import { streets, east, south, size, inCentre, distance, historic } from './streets.js'
import teryanTrees from './teryanTrees.json' with { type: 'json' }
import { metroTrees } from './metroFronts.js'
import { courtBasin, courtPaving, gorgeTrees, pool } from './dzorapiCourt.js'
import { upperLaneTrees } from './upperLaneFronts.js'
import wineTrees from './wineTrees.json' with { type: 'json' }
import { landmarks } from './landmarks.js'

const southTrees = [...noragyughTrees, ...isakovTrees]
function yardTrees(x, z) {
  if (x < east - 275 && x + size > east - 390 && z < south + 528 && z + size > south + 415) return buzandTrees
  if (x + size > east + 1449 && x < east + 2750 && z < south - 745 && z + size > south - 1300)
    return avenueTrees
  if (x < east - 1280 && x + size > east - 2400 && z < south + 2360 && z + size > south + 1290)
    return southTrees
  if (x < east + 1645 && x + size > east + 932 && z < south + 1190 && z + size > south - 622)
    return eastGardens
  return []
}

function random(n) {
  const x = Math.sin(n * 217.17 + 4.35) * 43321.79
  return x - Math.floor(x)
}
function trace(c, pts, closed = false) {
  c.beginPath()
  for (const p of pts) c.lineTo(p.x, p.z)
  if (closed) c.closePath()
}
function laneCovers(c, pts) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      l = distance(a, b)
    if (l < 5.9) continue
    c.save()
    c.translate(a.x, a.z)
    c.rotate(Math.atan2(b.z - a.z, b.x - a.x))
    const r = random(a.x + a.z)
    const side = r < 0.5 ? 1 : -1
    if (l > 8.4) {
      const x = l * (0.6 + 0.12 * r)
      c.fillStyle = '#4d4c4e'
      c.beginPath()
      c.arc(x, 0.59 * side, 0.394, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#706c69'
      c.beginPath()
      c.arc(x, 0.59 * side, 0.291, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#383534'
      for (let j = -1; j <= 1; j++) c.fillRect(x - 0.187, 0.59 * side + j * 0.135 - 0.027, 0.375, 0.061)
    }
    c.restore()
  }
}
// Rasterize continuous road surfaces in metre coordinates. Neighbouring tiles
// cover identical margins. Near asphalt and pavement detail remain in world units.
const border = 2
// The round pit and the river below Victory Bridge. Grass leaves them out too.
const groundCuts = `
      if(length(streetUV-vec2(-8080.71,2916.))<14.71)discard;
      vec2 bridge=streetUV-vec2(-5070.,711.);
      float along=dot(bridge,vec2(.591923,-.805994));
      if(abs(dot(bridge,vec2(.805994,.591923))-1.52)<9.22 && abs(along-1.)>18.46 && abs(along)<105.9)discard;
`
function pavement(i, j, items, condition, remote = false, maskOnly = false) {
  const x = i * size,
    z = j * size
  const crossings = streets.fixtures(i, j).filter((p) => p.kind === 'crossing')
  const repairs = []
  for (const road of items) {
    if (road.type !== 'road' || (road.w < 5 && yardLane(road.pts))) continue
    for (const repair of condition(road).repairs) {
      if (repair.points.some((p) => p.x >= x - border && p.x <= x + size + border &&
          p.z >= z - border && p.z <= z + size + border)) repairs.push(repair)
    }
  }
  const special = Math.hypot(x + size / 2 - centre.x, z + size / 2 - centre.z) < 265
  const [lateral, along] = avenueCoords({ x: x + size / 2, z: z + size / 2 })
  const north = Math.abs(lateral) < 148 && along > -155 && along < 654
  const decorative = Math.hypot(x + size / 2 - east + 645, z + size / 2 - south - 1075) < 190
  const station = Math.hypot(x + size / 2 - east + 468, z + size / 2 - south - 3302) < size * 0.72 + 105
  const westSide = touchesKond(x + size / 2, z + size / 2, size / 2)
  const metro = Math.hypot(x + size / 2 + 5913.12, z + size / 2 - 3705.82) < size * 0.71 + 95
  const res = remote ? 384 : metro || westSide || station || special || north || decorative ? 1536 : 768
  const tex = paint(res, res, (c, w, h) => {
    c.fillStyle = '#709947'
    c.fillRect(0, 0, w, h)
    c.scale(w / (size + border * 2), h / (size + border * 2))
    c.translate(border - x, border - z)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    if (ayasBounds(x - east - border, z - south - border, size + 2 * border))
      fieldPaint(c, east, south, x - east - border, z - south - border, size + 2 * border)
    // The summer raster sees the elevated deck, not the dry banks
    // underneath. Use the open-ground mask before drawing the river road.
    // Beyond the raster's northern edge avoid extending a paved pixel
    // through the whole hillside.
    if (z < south - 4750 + border) {
      c.fillStyle = '#169f68'
      c.fillRect(x - border, z - border, size + 2 * border, south - 4750 - z + border)
    }
    const crossing = davtashen.origin
    if (Math.abs(x + size/2 - crossing.x) < size/2 + 190 && Math.abs(z + size/2 - crossing.z) < size/2 + 250) {
      c.save()
      c.translate(crossing.x, crossing.z)
      c.rotate(davtashen.angle)
      c.fillStyle = '#169f68'
      c.beginPath()
      c.ellipse(0, 0, 238, 51, 0, 0, 2 * Math.PI)
      c.fill()
      c.restore()
    }
    paintSurfaces(c, items, true)
    c.fillStyle = c.strokeStyle = '#beb7ad'
    c.lineWidth = 14
    for (const b of items)
      if (b.type === 'block') {
        const yard =
          (b.profile?.laneParcel ||
            b.profile?.courtEdges ||
            b.profile?.core ||
            b.profile?.southwest ||
            b.profile?.downtown ||
            b.profile?.aygestan ||
            b.profile?.noragyugh ||
            b.profile?.ridge ||
            b.profile?.southPlot) &&
          b.h < 11
        c.lineWidth = yard ? 5.13 : 14
        c.fillStyle = c.strokeStyle = yard ? '#a8a092' : '#beb7ad'
        trace(c, b.pts, true)
        c.fill()
        c.stroke()
      }
    c.fillStyle = c.strokeStyle = '#beb7ad'
    c.save()
    c.translate(yard.origin.x, yard.origin.z)
    c.rotate(yard.angle)
    c.fillRect(160, 9, 96, 110)
    c.restore()
    for (const f of items)
      if (f.type === 'park' && f.w !== 2) {
        trace(c, f.pts, true)
        c.fillStyle = '#6a987b'
        c.fill()
      }
    paintSurfaces(c, items, false)
    paintYeraz(c, x + size / 2, z + size / 2, size)
    if (x < east + 118 && x + size > east - 9 && z < south - 878 && z + size > south - 1018) {
      // Weeds and soil in the unfinished pit at the top of the Cascade.
      trace(c, pitGround.map(([u, v]) => ({ x: east + u, z: south + v })), true)
      c.fillStyle = '#04a030'
      c.fill()
    }
    for (const f of items)
      if (f.type === 'park' && f.w === 2) {
        trace(c, f.pts, true)
        c.fillStyle = '#4397a4'
        c.fill()
      }
    railPaving(c, x + size / 2, z + size / 2, size * 0.71 + 42)
    for (const plot of plots) {
      const { x: u, z: v, angle, width, depth, gap } = plot
      if (Math.abs(x + size / 2 - east - u) > 106 || Math.abs(z + size / 2 - south - v) > 106) continue
      c.save()
      c.translate(east + u, south + v)
      c.rotate(angle)
      c.fillStyle = '#74894d'
      c.fillRect(-width / 2, 0, width, depth)
      c.fillStyle = '#beb0a1'
      c.fillRect(-gap / 2, -0.1, gap, depth + 4.43)
      c.fillStyle = '#847467'
      for (let j = 0; j < depth + 4.43; j += 1.07) c.fillRect(-gap / 2, j, gap, 0.064)
      for (const k of [-1, 1]) c.fillRect(k * (gap / 2 - 0.23), 0, 0.12, depth)
      c.restore()
    }
    // Approaches, garden walks and the paving of Charles Aznavour Square.
    for (const [u, v, angle, width, depth] of [
      [-486, -598, -2.984, 16, 120],
      [-592.6, 374.55, -0.83, 5.43, 20.1],
      [-205.5, -38.85, -0.82, 11.39, 16.5],
      [-804.5, 625.35, -0.76, 7.5, 9.3],
      [-541.85, -789.9, 0.169, 32.3, 36.2],
      [-263.55, -694.75, 0.649, 22, 28],
      [-174.25, -601.2, 0.975, 19, 23],
      [-361, -676.3, -2.711, 9, 19],
      [-164.08, -484.5, -2.17, 7.8, 15],
      [-764.9, -749, -3.003, 28, 28],
      [-896.2, -893.8, 0.087, 29, 24],
      [356, 65, 1.57, 30, 54],
      [501.75, -781.6, 0.768, 52, 53],
      [-803, 785.4, Math.PI, 10, 66],
    ]) {
      c.save()
      c.translate(east + u, south + v)
      c.rotate(angle)
      c.fillStyle = '#c2b5a7'
      c.fillRect(-width / 2, -1, width, depth)
      c.fillStyle = '#938779'
      for (const k of [-1, 1]) c.fillRect(k * (width / 2 - 1), 0, 0.36, depth)
      c.restore()
    }
    if (Math.hypot(x + size / 2 - east - 161, z + size / 2 - south - 356) < 171) {
      c.save()
      c.translate(east, south)
      c.beginPath()
      for (const [u, v] of paving) c.lineTo(u, v)
      // Join the mapped plaza to the full width of the Abovyan sidewalk.
      c.closePath()
      c.fillStyle = '#b7ab98'
      c.strokeStyle = '#bab0a1'
      c.lineWidth = 12.69
      c.stroke()
      c.fill()
      c.fillRect(164, 371, 32, 35)
      c.beginPath()
      for (const [u, v] of paving) c.lineTo(u, v)
      c.closePath()
      c.clip()
      c.translate(180.88, 351.59)
      c.rotate(0.725)
      const step = 2.897
      for (let j = -21; j <= 22; j++)
        for (let i = -24; i <= 14; i++) {
          const tile = (w, color) => {
            c.fillStyle = color
            c.fillRect(i * step - w / 2, j * step - w / 2, w + 0.012, w + 0.012)
          }
          tile(step, '#736761')
          tile(2.74, '#c9b696')
          tile(2.57, '#988779')
          tile(2.23, (i + j) % 2 ? '#c4b9a7' : '#c9bda8')
          tile(1.66, '#aba094')
          tile(1.55, '#c1b4a2')
        }
      c.restore()
    }
    if (Math.hypot(x + size / 2 - terminal.origin.x, z + size / 2 - terminal.origin.z) < 175) {
      c.save()
      c.translate(terminal.origin.x, terminal.origin.z)
      c.rotate(terminal.angle)
      c.fillStyle = '#ada696'
      c.fillRect(-20, -9, 40, 65)
      for (let side of [-1, 1]) {
        c.fillStyle = '#555455'
        c.fillRect(side < 0 ? -19 : 13, 1, 6, 29)
        c.fillStyle = '#ddd5be'
        for (let j = 0; j < 4; j++) c.fillRect(16 * side - 2.71, 1 + j * 9, 5.423, 0.147)
        c.fillStyle = '#7c9249'
        c.fillRect(side < 0 ? -12.1 : 4.9, 24, 7.2, 27)
      }
      c.restore()
    }
    if (Math.hypot(x + size / 2 + 4977, z + size / 2 - 2897) < 150) {
      c.save()
      c.translate(-4977.4, 2897.14)
      c.rotate(-0.102)
      c.fillStyle = '#a89e94'
      c.fillRect(-18.1, -11.3, 35.6, 23.21)
      c.fillStyle = '#807972'
      for (let i = 0; i < 4; i++) c.fillRect(-17, -2.55 + i * 1.7, 15.05, 0.11)
      c.restore()
    }
    // Forecourt of the Victory Park gateway and museum parade ground.
    for (const [x, z, a, w, d] of [
      [187, -1210, 2.2, 59, 53],
      [824, -1128, 0.792, 66, 98],
    ]) {
      c.save()
      c.translate(east + x, south + z)
      c.rotate(a)
      c.fillStyle = '#bfb4a3'
      c.fillRect(-w / 2, -d * 0.32, w, d)
      c.restore()
    }
    c.save()
    c.translate(hill.origin.x, hill.origin.z)
    c.rotate(hill.angle)
    c.fillStyle = '#b8afa3'
    c.fillRect(-29, -5, 58, 201)
    c.fillStyle = '#aca298'
    for (let j = 0; j < 198; j += 4) c.fillRect(-28, j, 56, 0.12)
    c.restore()
    if (yardTrees(x, z) === buzandTrees) buzandCourt(c, east, south)
    // The planting beds sit below the mapped paving and driveways.
    for (const [u, v, h] of yardTrees(x, z)) {
      const a = east + u,
        b = south + v
      if (a < x - border - 3 || a > x + size + border + 3 || b < z - border - 3 || b > z + size + border + 3)
        continue
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.ellipse(
          a + i * 0.189,
          b - i * 0.123,
          h * 0.322 - i * 0.403,
          h * 0.252 - i * 0.337,
          u * 0.49,
          0,
          2 * Math.PI,
        )
        c.fillStyle = ['#999269', '#818845', '#7b7548'][i]
        c.fill()
      }
    }
    for (const f of items)
      if ((f.type === 'path' && !onPaving(f.pts)) || f.type === 'driveway') {
        trace(c, f.pts)
        c.strokeStyle = f.type === 'driveway' ? '#b1a598' : f.w >= 5 ? '#b4a79b' : '#c9bfb0'
        c.lineWidth = f.w
        c.stroke()
      }
    // Abovyan 41/2. The glass shop is set back inside the planted strip.
    // Bake the inferred walk and apron into the existing ground tile.
    if (Math.hypot(x + size / 2 - east - 881, z + size / 2 - south + 522) < size * 0.72 + border + 27) {
      c.save()
      c.translate(east, south)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      for (const [width, tint] of [[3.05, '#9e9487'], [2.77, '#c4b6a6']]) {
        c.beginPath()
        c.moveTo(882.5, -520)
        c.lineTo(889.3, -516.3)
        c.lineTo(895.7, -506.4)
        c.lineWidth = width
        c.strokeStyle = tint
        c.stroke()
        c.beginPath()
        c.moveTo(872.3, -525.3)
        c.lineTo(877.2, -515.6)
        c.lineTo(884.4, -521.1)
        c.lineTo(885.1, -525.9)
        c.lineTo(879.3, -530.5)
        c.stroke()
      }
      c.restore()
    }
    if (x - border < east + 649 && x + size + border > east + 618 &&
        z - border < south - 267 && z + size + border > south - 305) writersPaving(c)
    pavedYard(c, x + size / 2, z + size / 2, size * 0.72 + border)
    paveCampus(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (westSide) vinePaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (westSide) schoolPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    ringPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    nalPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (x - border < east + 634 && x + size + border > east + 570 &&
        z - border < south - 81 && z + size + border > south - 150) abovyanPaving(c)
    if (x - border < east - 194 && x + size + border > east - 358 &&
        z - border < south - 350 && z + size + border > south - 407) frontPaving(c)
    if (x - border < east - 424 && x + size + border > east - 500 &&
        z - border < south + 499 && z + size + border > south + 418) paintLane(c)
    if (x - border < east - 135 && x + size + border > east - 181 &&
        z - border < south + 72 && z + size + border > south + 24) bloomPaving(c)
    if (x - border < east - 419 && x + size + border > east - 462 &&
        z - border < south - 163 && z + size + border > south - 204) paveGarden(c)
    if (x - border < east - 456 && x + size + border > east - 528 &&
        z - border < south - 182 && z + size + border > south - 265) paveWineLane(c)
    paveEmin(c, x + size / 2, z + size / 2, size * 0.72 + border)
    paveHillside(c, x + size / 2, z + size / 2, size * 0.72 + border)
    paveLane18(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (station) stationPaving(c)
    gardenPaving(c, x + size / 2, z + size / 2)
    c.fillStyle = '#b0a89f'
    c.fillRect(east - 2202, south - 121, 156, 69)
    if (special) underlay(c)
    westPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (x < east + 371 && x + size > east + 190 && z < south + 1925 && z + size > south + 1786)
      paveZavaryan(c, east, south)
    narPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    printPaving(c, x + size / 2, z + size / 2, size * 0.72 + border)
    if (x < east + 1440 && x + size > east + 1260 && z < south - 732 && z + size > south - 958)
      avenuePaving(c, east, south, true)
    if (x < east - 557 && x + size > east - 622 && z < south + 1595 && z + size > south + 1529)
      avenuePaving(c, east, south, false)
    if (x < east + 1051 && x + size > east + 817 && z < south - 342 && z + size > south - 574) collegePaths(c)
    if (x < east + 931 && x + size > east + 843 && z < south - 472 && z + size > south - 559) gardenPavers(c)
    // Lay out the market apron and park paths before the road margins.
    // Rasterising them here keeps the pavers flush with the slope.
    for (const q of [...upperSites, ...upperPlazas]) {
      if (
        Math.hypot(x + size / 2 - east - q.x, z + size / 2 - south - q.z) >
        size * 0.72 + (q.key === 'chamber' ? 50 : 30)
      )
        continue
      c.save()
      c.translate(east + q.x, south + q.z)
      c.rotate(q.angle)
      if (q.key === 'author') {
        for (let i = 0; i < 4; i++) {
          c.fillStyle = '#bca892'
          c.fillRect(-1.89, 0, 3.78, 26)
          c.fillStyle = '#927d67'
          for (const k of [-1, 1]) c.fillRect(k * 1.731, 0, 0.128, 26)
          c.rotate(Math.PI / 2)
        }
        for (const [r, tint] of [
          [8.6, '#95806f'],
          [8.39, '#c8b49e'],
          [6.17, '#ad9182'],
          [5.804, '#d4bca4'],
          [3.64, '#728248'],
        ]) {
          c.fillStyle = tint
          c.beginPath()
          c.arc(0, 0, r, 0, Math.PI * 2)
          c.fill()
        }
      } else if (q.key === 'portal') {
        c.fillStyle = '#bcaea1'
        c.fillRect(-1.771, -4.679, 3.542, 9.358)
      } else {
        const apron = {
          chamber: [34, 46],
          abovyanSchool: [43, 7],
          metro: [32, 10],
          books: [21, 8],
          sas: [22, 11],
          poet: [14, 4],
          museum: [9, 5],
        }[q.key]
        if (apron) {
          const [width, depth] = apron
          c.fillStyle = '#a09384'
          c.fillRect(-width / 2, -2, width, depth + 2)
          for (let i = 0; i < width; i++)
            for (let j = -2; j < depth; j++) {
              const accent = i === 1 || i === width - 2 || j === depth - 2
              c.fillStyle = accent ? '#ad9077' : (i + j) % 2 ? '#cbbdae' : '#c5b6a6'
              c.fillRect(i - width / 2, j, 0.958, 0.958)
            }
        }
      }
      c.restore()
    }
    const fair = market.local(x + size / 2, z + size / 2)
    if (Math.abs(fair.x) < size * 0.72 + 100 && fair.z > -146 - size * 0.72 && fair.z < 343 + size * 0.72) {
      c.save()
      c.translate(market.origin.x, market.origin.z)
      c.rotate(market.angle)
      quarterPaving(c)
      parkPaving(c)
      c.fillStyle = '#b9a69b'
      c.fillRect(-18.67, 11, 37.34, 331)
      c.fillStyle = '#c7b9ae'
      for (const u of [-9.68, 0, 9.68]) {
        c.fillRect(u - 2.39, 12, 4.78, 329)
        c.fillStyle = '#96857c'
        for (const k of [-1, 1]) c.fillRect(u + k * 2.25, 11, 0.18, 330)
        c.fillStyle = '#c7b9ae'
      }
      for (const z of [39, 80.5, 119, 153, 191, 218.5, 248.5, 267.5, 297.5, 325]) {
        c.fillRect(-28, z - 1.64, 52, 3.28)
        c.fillStyle = '#a58578'
        for (const side of [-1, 1]) c.fillRect(-18.67, z + side * 1.716, 37.34, 0.292)
        c.fillStyle = '#c7b9ae'
      }
      c.fillStyle = '#926d6066'
      for (let j = 0; j < 331; j++) c.fillRect(-18.67, j + 11, 37.34, 0.055)
      for (let i = -18; i < 19; i++) c.fillRect(i, 11, 0.059, 331)
      c.restore()
    }
    if (westSide) {
      // Lay the two aprons into the landscape mesh. A flat box intersects
      // the drive as the road falls away towards Paronyan.
      for (const [u, v, angle, w, d] of [
        [-1135.9, 107.2, 2.45, 64, 39],
        [-1076.05, 141.55, -0.72, 84, 29],
      ]) {
        c.save()
        c.translate(east + u, south + v)
        c.rotate(angle)
        c.fillStyle = '#b1a69a'
        c.fillRect(-w / 2, -2, w, d + 2)
        c.fillStyle = '#81776d'
        for (let j = -w / 2; j <= w / 2; j += 2) c.fillRect(j, -2, 0.075, d + 2)
        for (let j = 0; j < d; j += 2) c.fillRect(-w / 2, j, w, 0.08)
        for (const side of [-1, 1]) {
          c.fillStyle = '#786254'
          c.fillRect(side * 11.6 - 0.33, 0, 0.66, d)
          c.fillStyle = '#667237'
          c.fillRect(side * 19.3 - 3, 2.2, 6, d - 5.2)
        }
        c.restore()
      }
    }
    if (Math.hypot(x + size / 2 + 6360, z + size / 2 - 3920) < size * 0.71 + 154) gardenStone(c)
    if (x < -5890 && x + size > -5950 && z < 3560 && z + size > 3510) courtPavers(c)
    if (x < -6440 && x + size > -6550 && z < 2970 && z + size > 2850) churchPaving(c)
    if (x < -5150 && x + size > -5910 && z < 3150 && z + size > 2260) teryanPaving(c)
    if (metro) metroPaving(c)
    if (x < -7410 && x + size > -7483 && z < 3494 && z + size > 3446) courtPaving(c, east, south)
    if (north) {
      paveNorth(c)
      pianoPaving(c)
    }
    for (const [offset, color] of [
      [4.6, '#b8afa7'],
      [0.53, '#ebded0'],
      [0.2, '#383b41'],
      [0, '#686b72'],
    ]) {
      for (const f of items)
        if (f.type === 'road' && !(f.w < 5 && yardLane(f.pts))) {
          trace(c, f.pts)
          const lane = f.en === 'Simeon Yerevantsi Street'
          c.lineWidth = (lane && offset < 1 ? f.w - 1.25 : f.w) + offset
          c.strokeStyle = color
          if (offset === 0) c.strokeStyle = condition(f).color
          else if (f.en === 'Noragyugh Street') c.strokeStyle = offset < 1 ? '#777571' : '#a49c91'
          else if (lane || /^(Kond|Rustaveli)/.test(f.en))
            c.strokeStyle = offset === 0.2 ? '#73675b' : offset === 0.53 ? '#a59986' : '#b2a392'
          c.stroke()
        }
    }
    paintAsphaltRepairs(c, repairs, x - border, z - border, size + 2 * border)
    paintPushkinCourt(c, x + size / 2, z + size / 2, size / 2 + border)
    paintAramCourts(c, x + size / 2, z + size / 2, size / 2 + border)
    c.lineCap = 'butt'
    for (const f of items) if (f.type === 'road' && f.en === 'Simeon Yerevantsi Street') laneCovers(c, f.pts)
    for (const f of items)
      if (
        f.type === 'road' &&
        f.w >= 6 &&
        f.en !== 'Simeon Yerevantsi Street' &&
        f.en !== 'Noragyugh Street' &&
        f.en !== 'Republic Square'
      ) {
        const pts = f.pts
        const paint = wornMarking(c, condition(f).wear)
        paintLanes(c, f, paint)
        if (f.w < 9) continue
        for (let k = 0; k < pts.length - 1; k++) {
          const a = pts[k],
            b = pts[k + 1],
            l = distance(a, b)
          if (l < 13) continue
          c.save()
          c.translate(a.x, a.z)
          c.rotate(Math.atan2(b.z - a.z, b.x - a.x))
          c.fillStyle = paint ?? '#e5ddc9'
          const edge = f.w * 0.5
          for (const [node, t] of [
            [a, 7.4],
            [b, l - 10.6],
          ]) {
            if (node.links.length < 3 || l < 22 || crossings.some((q) => distance(q, node) < 17)) continue
            if (special) {
              const [u, v] = plazaPoint(node)
              if (Math.abs(u) < 118 && Math.abs(v) < 83) continue
            }
            for (let k = -edge + 0.6; k < edge - 0.5; k += 1) c.fillRect(t, k, 3.2, 0.46)
          }
          c.restore()
        }
      }
    for (const { x, z, angle, value } of crossings) {
      const [u, v] = plazaPoint({ x, z })
      if (Math.abs(u) < 119 && Math.abs(v) < 85) continue
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      const street = streets.nearest(x, z)?.edge.street
      c.fillStyle = (street && wornMarking(c, condition(street).wear)) ?? '#e2ddcf'
      for (let k = -value * 0.05 + 0.49; k < value * 0.05 - 0.43; k += 0.92) c.fillRect(-1.62, k, 3.24, 0.44)
      c.restore()
    }
    squareAsphalt(c, x + size / 2, z + size / 2, size / 2 + border)
    // Pedestrian priority at the market gate between the taxi queues.
    if (Math.abs(fair.x) < size * 0.72 + 16 && Math.abs(fair.z) < size * 0.72 + 16) {
      c.save()
      c.translate(market.origin.x, market.origin.z)
      c.rotate(market.angle)
      c.translate(-4, -2.046)
      c.rotate(Math.atan2(23.256, 67.277))
      c.fillStyle = '#e1dbce'
      for (let j = -3; j <= 3; j++) c.fillRect(-1.86, j * 0.95 - 0.218, 3.72, 0.436)
      c.fillRect(2.43, -3.3, 0.23, 6.6)
      c.restore()
    }
    if (x - border < east + 704 && x + size + border > east + 680 &&
        z - border < south - 282 && z + size + border > south - 308) laneCrossing(c)
    // Mapped Aram crossings on the two approaches to Vernissage.
    if (Math.abs(fair.x - 34) < size * 0.72 + 6 && fair.z > -size * 0.72 && fair.z < 300 + size * 0.72) {
      c.save()
      c.translate(market.origin.x, market.origin.z)
      c.rotate(market.angle)
      c.fillStyle = '#e4dfd2'
      for (const [u, v] of [
        [35, 21.2],
        [33.9, 296.5],
      ]) {
        for (let j = -2; j <= 2; j++) c.fillRect(u + j * 0.86 - 0.202, v - 1.5, 0.404, 3)
        c.fillRect(u - 2.1, v + 3.16, 4.2, 0.274)
      }
      c.restore()
    }
    // Parallel parking, red bay limits and painted crossings. Keep the
    // sidewalk to the door and through the court continuous.
    for (const frame of [hill, yard]) {
      if (Math.abs(frame.origin.x - x) > 350 || Math.abs(frame.origin.z - z) > 350) continue
      c.save()
      c.translate(frame.origin.x, frame.origin.z)
      c.rotate(frame.angle)
      c.fillStyle = '#686b72'
      if (frame === hill) {
        for (const k of [-1, 1])
          for (const [lo, hi] of [
            [17, 87],
            [105, 185],
          ]) {
            const u = k * (k === 1 && lo > 100 ? 18.1 : 18.95)
            c.fillStyle = '#686b72'
            c.fillRect(k < 0 ? u - 2.5 : u - 1.32, lo, 3.82, hi - lo)
            c.fillStyle = '#b75248'
            c.fillRect(u - 1.16 * k, lo, 0.144, hi - lo)
            c.fillStyle = '#e0d7c9'
            for (let j = lo; j < hi; j += 6.8) c.fillRect(u - 0.98, j, 1.96, 0.1)
          }
        c.fillStyle = '#ebe4d2'
        for (let j = 0; j < 7; j++) c.fillRect(-11.4, 8.21 + j * 1.11, 4.6, 0.54)
        for (let j = 0; j < 7; j++) c.fillRect(6.8, 8.21 + j * 1.11, 4.6, 0.54)
        for (let j = 0; j < 8; j++) c.fillRect(-7.2, 92 + j * 1.08, 14.4, 0.52)
      } else {
        for (let a of [166, 216]) {
          c.fillStyle = '#686b72'
          c.fillRect(a, 98.6, 34, 3.9)
          c.fillStyle = '#d9d2bd'
          for (let j = a; j <= a + 34; j += 6.8) c.fillRect(j, 98.8, 0.101, 2.4)
          c.fillStyle = '#b85144'
          c.fillRect(a, 98.66, 34, 0.14)
        }
        c.fillStyle = '#ede7d8'
        for (let j = 0; j < 12; j++) c.fillRect(205.3, 102 + j * 0.95, 5.4, 0.44)
      }
      c.restore()
    }
    if (special) plaza(c)
    if (courtBounds(x + size / 2, z + size / 2, size / 2)) {
      c.save()
      c.translate(church.origin.x, church.origin.z)
      c.rotate(church.angle)
      c.fillStyle = '#cbbfb0'
      c.fillRect(-9.11, 28.15, 18.22, 147.86)
      c.fillRect(-28.71, -10.38, 57.42, 31.94)
      c.fillRect(-11.33, 21.49, 22.66, 1.07)
      for (const k of [-1, 1]) {
        c.fillStyle = '#70685c'
        c.fillRect(k * 8.96 - 0.139, 28.15, 0.278, 147.86)
        c.fillRect(k * 5.55 - 0.124, 28.15, 0.248, 147.86)
        c.fillStyle = '#4f6931'
        c.fillRect(k * 11.26 - 1.44, 28.15, 2.88, 143.99)
      }
      c.restore()
    }
    if (north) northCrossings(c)
    if (
      Math.abs(x + size / 2 - landing.x) < size / 2 + 12 &&
      Math.abs(z + size / 2 - landing.z) < size / 2 + 12
    ) {
      c.save()
      c.translate(landing.x, landing.z)
      c.rotate(factorySlope.angle)
      c.fillStyle = '#e6e1cc'
      for (const side of [-1, 1]) {
        for (let j = -3; j <= 3; j++) c.fillRect(side * 5.21 - 1.62, j * 0.89 - 0.242, 3.24, 0.484)
        c.fillRect(side * 10.7 - 0.16, side === 1 ? -3.17 : 0.11, 0.32, 3.08)
      }
      c.restore()
    }
    for (const b of items)
      if (b.type === 'block') {
        const q = b.profile?.prospect
        if (q?.arch) paveArch(c, q)
        trace(c, b.pts, true)
        for (const [width, tint] of [
          [3.6, '#2b211908'],
          [2.6, '#2b21190c'],
          [1.8, '#241a1610'],
          [1.15, '#241a1617'],
          [0.62, '#1d17131c'],
          [0.31, '#1d171324'],
        ]) {
          c.strokeStyle = tint
          c.lineWidth = width
          c.stroke()
        }
      }
    // The one thing kept from a painted tile. Turf waits for it, so it may come late.
    noteGrass(tex, c.canvas, border)
  })
  if (maskOnly) return tex
  const m = std(0xffffff, { map: tex, normalMap: textures.concrete_pavement_02_n, roughness: 0.94 })
  m.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.uniforms.winter = winter
    s.uniforms.treeActive = treeActive
    bindCover(s, east, south)
    bindLamps(s)
    for (const key of ['asphalt_02', 'concrete_pavement_02', 'leafy_grass', 'grass_ground', 'leafy_grass_n', 'grass_ground_n'])
      s.uniforms[key] = { value: textures[key] }
    s.vertexShader =
      'varying vec2 streetUV;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n streetUV=(modelMatrix*vec4(transformed,1.)).xz; vNormalMapUv=streetUV*.30;',
      )
    if (s.defines.PAVING_SLABS) shapeSlabs(s, border)
    s.fragmentShader =
      coverGLSL +
      meadowGLSL +
      groundPixelGLSL +
      lightFieldGLSL +
      'uniform float dusk, winter, treeActive; varying vec2 streetUV; uniform sampler2D asphalt_02,concrete_pavement_02,leafy_grass,grass_ground,leafy_grass_n,grass_ground_n;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      ${openings}
      ${Math.hypot(x + size / 2 + 5913.12, z + size / 2 - 3705.82) < size * 0.71 + 65 ? metroOpening : ''}
      ${groundCuts}
      vec3 base=texture2D(map,vMapUv).rgb;
      #ifdef PAVING_SLABS
        // Clip the raised layer to warm stone, excluding grass, road paint and asphalt.
        if(base.r<=base.b || base.g>base.r*1.25 || base.r<.06 || base.r>.72) discard;
      #endif
      vec3 detail=texture2D(concrete_pavement_02,vNormalMapUv).rgb*2.72;
      ${surfaceGLSL}
      vec2 local=streetUV-vec2(-6207.,3815.);
      vec2 plaza=vec2(dot(local,vec2(.708,.706)),dot(local,vec2(-.706,.708)));
      if(winter>0.){
        // Parks collect the most snow. Keep road paint and the oval's mosaic legible.
        float turf=step(max(base.r*1.25,base.b),base.g);
        float paving=smoothstep(.14,.36,base.r)*(1.-step(base.r,base.b));
        float snow=max(turf*.91,paving*.46)*clamp(.66+.45*detail.r,.43,1.);
        vec3 ice=vec3(.72,.83,.96)*clamp(.67+.38*detail.g,.56,1.18);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.91,1.,1.11),ice,snow);
        if(treeActive>0.){
          float radius=length(local);
          diffuseColor.rgb*=.47+.53*smoothstep(8.,11.,radius);
          totalEmissiveRadiance+=dusk*vec3(.64,.29,.065)*(1.-smoothstep(8.,19.,radius));
        }
      }
      float span=abs(plaza.x-8.);
      float spill=exp(-abs(plaza.y+88.)*.12)*step(span,36.);
      if(dusk>0.){
        float lamps=streetLight(streetUV);
        float road=1.-smoothstep(.055,.21,max(base.r,max(base.g,base.b)));
        vec3 warm=vec3(.92,.65,.36)*lamps;
        totalEmissiveRadiance+=dusk*diffuseColor.rgb*(spill*vec3(.16,.18,.32)+warm*(.67+road*.87)+vec3(.39,.348,.31)*road);
      }
    `,
      )
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', surfaceNormalsGLSL)
  }
  const byCourt =
    Math.abs(x + size / 2 - court.origin.x) < size / 2 + 46 &&
    Math.abs(z + size / 2 - court.origin.z) < size / 2 + 46
  const cuts = courtBounds(x + size / 2, z + size / 2, size / 2)
    ? 96
    : inGorge(x + size / 2, z + size / 2, size / 2)
      ? 72
      : byCourt
        ? 144
        : z < 2820 ||
            nearHill(x + size / 2, z + size / 2, size / 2) ||
            touchesNork(x + size / 2, z + size / 2, size / 2) ||
            touchesNoragyugh(x + size / 2, z + size / 2, size / 2) ||
            touchesKond(x + size / 2, z + size / 2, size / 2)
          ? 48
          : 1
  const geo = new T.PlaneGeometry(size, size, cuts, cuts)
  if (cuts > 1) {
    const pos = geo.attributes.position
    for (let n = 0; n < pos.count; n++) {
      const u = x + size / 2 + pos.getX(n),
        v = z + size / 2 - pos.getY(n)
      const h = elevation(u, v)
      const local = hill.local(u, v)
      const underSteps = Math.abs(local.x) < 26.5 && local.z < 1 && local.z > -304
      pos.setZ(n, underSteps ? Math.min(h, Math.max(0, (-local.z - 50) * 0.231)) : h)
    }
    geo.computeVertexNormals()
  }
  const uv = geo.attributes.uv
  for (let n = 0; n < uv.count; n++)
    uv.setXY(
      n,
      (border + uv.getX(n) * size) / (size + 2 * border),
      (border + uv.getY(n) * size) / (size + 2 * border),
    )
  if (repairs.length) shapeAsphaltRepairs(geo, repairs, x, z, size, border)
  const plane = new T.Mesh(geo, m)
  plane.position.set(x + size / 2, -0.012, z + size / 2)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  return plane
}

function panoramaMaterial() {
  const m = std(0xffffff, { map: textures.tuff, vertexColors: true, side: T.DoubleSide, roughness: 0.82 })
  m.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader =
      'attribute vec2 style; flat varying vec2 wallCodes;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wallCodes=style;')
    s.fragmentShader =
      'uniform float dusk; flat varying vec2 wallCodes;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 bay = vMapUv;
        int column = clamp(int(floor(bay.x)),0,21);
        int bits = column < 11 ? int(wallCodes.x) : int(wallCodes.y);
        int type = (bits >> ((column % 11)*2)) & 3;
        bool shop = bay.y < 1. && wallCodes.y >= 4194304.;
        // Choose individual bays from the tuff atlas. Derive the mip level
        // from continuous wall coordinates, never across a tile boundary.
        vec2 tile = shop ? vec2(0.) : type == 2 ? vec2(0.,.5)
          : type == 3 ? vec2(.5,0.) : vec2(.5,.5);
        float row = shop || (type == 1 && bay.y < 1.) ? 0. : 1.;
        vec2 atlas = tile + .125*vec2(mod(bay.x,4.),row+mod(bay.y-row,4.-row));
        vec3 sampleRGB = textureGrad(map,atlas,dFdx(bay)*.125,dFdy(bay)*.125).rgb;
        float light = dot(sampleRGB,vec3(.3,.55,.15));
        float gain = shop ? 3.4 : type == 3 ? 1.82 : type == 2 ? 2.9 : 1.62;
        float value = type==0 ? .89 : min(1.31,light*gain+.041);
        float pane = type==0 ? 0. : 1.-smoothstep(.09,.45,value);
        vec3 surface = mix(diffuseColor.rgb,vec3(.39,.48,.55),pane*.75);
        diffuseColor.rgb = surface*value*(.57+.43*smoothstep(0.,1.15,bay.y));
        // Interior lights stay fixed to the facade as the camera pans.
        float lamp = fract(dot(floor(bay),vec2(.313,.417)) + fract(wallCodes.x*.00073));
        totalEmissiveRadiance += vec3(.98,.62,.32)*pane*dusk*(shop ? .48 : step(.68,lamp)*.29);
      `,
      )
  }
  return m
}
function facadeMaterial() {
  const m = std(0xffffff, { map: textures.tuff, vertexColors: true, side: T.DoubleSide, roughness: 0.82 })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec2 style;varying vec2 styleUV;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n styleUV=style;')
    s.fragmentShader =
      'varying vec2 styleUV;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec2 p=vMapUv;
      float v=p.y<1. ? p.y : 1.+mod(p.y-1.,3.);
      vec2 u=vec2(fract(p.x),v*.25);
      vec3 stone=texture2D(map,styleUV+mix(vec2(.003),vec2(.497),u)).rgb;
      diffuseColor.rgb*=stone*(.52+.48*smoothstep(0.,.45,p.y));
    `,
      )
  }
  return m
}
const reusableBox = new T.BoxGeometry()
// The same roof sheet and colour must survive transitions between nearby
// tiles and the panoramic mesh above the Cascade. One atlas, no extra draws.
const roofMetal = [0x945340, 0xa46048, 0x816660, 0x75635e, 0x827775, 0x96604c, 0x8c827a]
const roofFlat = [0x83776d, 0x9b9488, 0x625e5c, 0x837774, 0x7a7270, 0x8e847c]
function roofCover() {
  const map = paint(512, 512, (c, w, h) => {
    c.fillStyle = '#ededed'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 12; i++) {
      const x = (i * w) / 12
      c.fillStyle = i % 3 === 0 ? '#918982' : '#b3aba4'
      c.fillRect(x, 0, 2, h)
      c.fillStyle = '#fff'
      c.fillRect(x + 2, 0, 2, h)
      for (let j = 0; j < 70; j++) {
        c.fillStyle = j % 3 ? '#72544510' : '#ffffff38'
        c.fillRect(
          x + random(j * 6 + i) * 42,
          random(j * 77 + i) * h,
          1 + random(j + i) * 6,
          random(j * 13 + i) * 94,
        )
      }
    }
    for (let i = 0; i < 2; i++) {
      c.fillStyle = '#999793'
      c.fillRect(0, i * 256, w, 2)
      c.fillStyle = '#fff'
      c.fillRect(0, i * 256 + 2, w, 2)
    }
  })
  map.wrapT = map.wrapS = T.RepeatWrapping
  const roof = std(0xffffff, { map, vertexColors: true, side: T.DoubleSide })
  roof.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.fragmentShader = 'uniform float winter;\n' + s.fragmentShader.replace(
      '#include <color_fragment>',
      `vec3 frost=diffuseColor.rgb*vec3(.71,.79,.91);
       #include <color_fragment>
       diffuseColor.rgb=mix(diffuseColor.rgb,frost,winter*.72);`,
    )
  }
  return roof
}
function shell(items, material, roofs, group, far = false) {
  const walls = [],
    uv = [],
    styles = [],
    colors = [],
    tops = [],
    roofUV = [],
    roofRGB = [],
    roofTint = new T.Color(),
    trim = []
  const fronts = far ? null : homes(group, trim)
  for (const original of items) {
    const b = original.upperWing
      ? {
          ...original,
          h: original.upperWing.base,
          profile: { ...original.profile, floors: original.upperWing.floors ?? 5 },
        }
      : original.watch && !far
        ? { ...original, h: 10.6 }
        : original
    const { id, h, pts } = b
    if (
      id === westWing ||
      id === libraryId ||
      id === metronomeId ||
      civicIds.has(id) ||
      id === 446861635 ||
      id === 1267677 ||
      id === 15806889 ||
      facades.has(id) ||
      abovyanHeights.has(id) ||
      northBuildings.has(id)
    )
      continue
    const topY = Math.max(...pts.map((p) => elevation(p.x, p.z))) + h
    const detailed = fronts && b.profile && id !== 32804175 && id !== arcadeBlock
    if (detailed && id === observatoryID) {
      fronts.observatory(topY - h)
      continue
    }
    if (b.yardUse?.pavilion) {
      if (detailed) fronts.shelter(b.yardUse.pavilion)
      continue
    }
    const design = detailed ? character(b) : null

    // Only the two legacy close-range upper shells use the original texture layout.
    const style = far ? 0 : id % 4
    const q =
      b.profile?.cascade ??
      b.profile?.prospect ??
      b.profile?.campus ??
      b.profile?.southeast ??
      b.profile?.plaza ??
      b.profile?.noragyugh ??
      b.profile?.aygestan ??
      b.profile?.core ??
      b.profile?.downtown ??
      b.profile?.southwest

    const tint = far ? 1 : 0.74 + random(id) * 0.38
    const levels = Math.max(1, Math.round(h / 3.45))
    const survey =
      far && !b.upperWing && id !== 1278603831 && id !== 1556397989 && id !== 375365229 && id !== 375365230
        ? (b.roofSurvey ?? b.earlierRoof)
        : null
    const shape = survey ? null : pts.map((p) => new T.Vector2(p.x, p.z))
    const holes = b.courts?.map((c) => c.pts.map((p) => new T.Vector2(p.x, p.z))) ?? []
    const triangles = survey ? [] : T.ShapeUtils.triangulateShape(shape, holes)
    if (survey)
      skylineRoof(survey, pts[0], topY, tops, roofUV, roofRGB, roofTint, id === 133142441 ? 0.26 : 1)
    const deck = b.courts ? pts.concat(...b.courts.map((c) => c.pts)) : pts
    if (design && b.courts) fronts.court(b, design, topY)
    // Two empty shells near Koghbatsi have no continuous roof deck.
    const open = design && openBuzand(id)
    if (design && !open && !shadeId(id) && id !== kitchen && id !== dining && id !== 612348940) fronts.roofline(b, design, topY, triangles)
    if (fronts && b.footway) fronts.interior(b, design ?? character(b))
    const palette =
      b.profile?.roof === 'flat' || h > 20 || b.profile?.use === 'commercial' ? roofFlat : roofMetal
    roofTint.setHex(
      b.roofSurvey?.[1] ??
        b.earlierRoof?.[1] ??
        b.profile?.roofColor ??
        q?.roof ??
        (q ? 0x706c65 : palette[id % palette.length]),
    )
    const dir = Math.atan2(pts[1].z - pts[0].z, pts[1].x - pts[0].x)
    const cos = Math.cos(dir),
      sin = Math.sin(dir)
    for (const triangle of open ? [] : triangles) {
      for (const n of triangle) {
        const { x, z } = deck[n],
          u = x - pts[0].x,
          v = z - pts[0].z
        tops.push(x, topY, z)
        roofUV.push((u * cos + v * sin) / 7, (v * cos - u * sin) / 9)
        roofRGB.push(roofTint.r, roofTint.g, roofTint.b)
      }
    }
    if (b.upperWing) {
      // The white membrane ends at the step above the red lower roof.
      roofTint.setHex(b.upperWing.tint)
      const high = b.upperWing.pts,
        peak = topY + original.h - h
      const topRings = T.ShapeUtils.triangulateShape(
        high.map((p) => new T.Vector2(p.x, p.z)),
        [],
      )
      for (const tri of topRings)
        for (const n of tri) {
          const p = high[n]
          tops.push(p.x, peak, p.z)
          roofUV.push((p.x - high[0].x) / 7, (p.z - high[0].z) / 9)
          roofRGB.push(roofTint.r, roofTint.g, roofTint.b)
        }
      if (!design) {
        for (const [i, a] of high.entries()) {
          const d = high[(i + 1) % high.length]
          for (const [p, y] of [
            [a, topY],
            [d, topY],
            [d, peak],
            [a, topY],
            [d, peak],
            [a, peak],
          ]) {
            walls.push(p.x, y, p.z)
            if (far) {
              uv.push(
                p === a ? 0 : Math.max(1, Math.round(distance(a, d) / 3.7)),
                y === topY ? 0 : Math.max(1, Math.round((peak - topY) / 3.45)),
              )
              styles.push(0x155555, 0x155555)
            } else {
              uv.push(p === a ? 0 : distance(a, d) / 16, y === topY ? 0 : 4)
              styles.push((style % 2) * 0.5, style < 2 ? 0.5 : 0)
            }
            colors.push(0.823, 0.665, 0.485)
          }
        }
      }
    }
    const proxy = far
      ? q
        ? {
            floors: q.floors,
            tint: b.profile.wallColor ?? q.wall,
            shop: b.profile.use === 'retail' || b.profile.use === 'commercial',
          }
        : character(b)
      : null
    if (proxy) roofTint.setHex(proxy.tint)
    for (let j = -1; j < (!design && b.courts ? b.courts.length : 0); j++) {
      const ring = j < 0 ? pts : b.courts[j].pts
      for (let k = 0; k < ring.length; k++) {
        const a = ring[k],
          d = ring[(k + 1) % ring.length],
          l = distance(a, d)
        if (l < 0.05) continue
        if (design || (fronts && b.footway?.openings.has(k))) {
          fronts.render(b, design ?? character(b), k, topY)
          continue
        }
        const restaurant = id === 32804175 && l > 30 && lavash.local(a.x, a.z).z > -0.25
        if (restaurant && fronts) {
          fronts.render(b, character(b), k, topY)
          continue
        }
        const passage = id === arcadeBlock && hill.local(a.x, a.z).x > -30 && hill.local(d.x, d.z).x > -30
        if (proxy) {
          const floor = (p) =>
            restaurant ? 8.88 : passage ? 4.68 : elevation(p.x, p.z) - (topY > h ? 0.75 : 0)
          const floorA = floor(a),
            floorD = floor(d)
          const startLevel = restaurant ? 3 : passage ? 1 : 0
          distantWall(b, proxy, j < 0 ? k : -1, l, (from, to, count, low, high) => {
            const put = (f, u, upper) => {
              const bottom = floorA + (floorD - floorA) * f
              walls.push(a.x + (d.x - a.x) * f, upper ? topY : bottom, a.z + (d.z - a.z) * f)
              uv.push(u, upper ? proxy.floors : startLevel)
              styles.push(low, high)
              colors.push(roofTint.r, roofTint.g, roofTint.b)
            }
            put(from, 0, false)
            put(to, count, false)
            put(to, count, true)
            put(from, 0, false)
            put(to, count, true)
            put(from, 0, true)
          })
          continue
        }
        const span = Math.max(1, Math.round(l / 3.98)) / 4
        for (const [point, y] of [
          [a, 0],
          [d, 0],
          [d, h],
          [a, 0],
          [d, h],
          [a, h],
        ]) {
          walls.push(
            point.x,
            y
              ? topY
              : restaurant
                ? 8.88
                : passage
                  ? 4.68
                  : elevation(point.x, point.z) - (topY > h ? 0.75 : 0),
            point.z,
          )
          uv.push(point === a ? 0 : span, y ? levels : restaurant ? 3 : passage ? 1 : 0)
          styles.push((style % 2) * 0.5, style < 2 ? 0.5 : 0)
          if (q) colors.push(roofTint.r, roofTint.g, roofTint.b)
          else colors.push(tint, tint * (0.92 + random(id + 7) * 0.11), tint * (0.86 + random(id + 3) * 0.16))
        }
        if (!far && l > 3) {
          const ang = -Math.atan2(d.z - a.z, d.x - a.x)
          const x = (a.x + d.x) / 2,
            z = (a.z + d.z) / 2
          trim.push([x, topY + 0.06, z, l + 0.3, 0.29, 0.56, ang, 0x8e7769])
          if (h > 7 && !restaurant && !passage)
            trim.push([x, elevation(x, z) + h / levels + 0.07, z, l + 0.1, 0.17, 0.32, ang, 0xc6a88f])
          if (h > 10 && l > 9 && style !== 3) {
            for (let floor = restaurant ? 4 : 2; floor < Math.min(7, levels); floor += 2) {
              for (let bay = 1; bay < span * 4; bay += 3) {
                const f = (bay + 0.5) / (span * 4)
                trim.push([
                  a.x + f * (d.x - a.x),
                  elevation(a.x + f * (d.x - a.x), a.z + f * (d.z - a.z)) + (floor * h) / levels + 0.14,
                  a.z + f * (d.z - a.z),
                  2.47,
                  0.19,
                  1.33,
                  ang,
                  0xb7997d,
                ])
              }
            }
          }
        }
      }
    }
  }
  for (const [pos, m] of [
    [walls, material],
    [tops, roofs],
  ]) {
    if (!pos.length) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    if (pos === walls) {
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setAttribute('style', new T.Float32BufferAttribute(styles, 2))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    } else {
      g.setAttribute('uv', new T.Float32BufferAttribute(roofUV, 2))
      g.setAttribute('color', new T.Float32BufferAttribute(roofRGB, 3))
    }
    g.computeVertexNormals()
    const building = new T.Mesh(g, m)
    building.castShadow = building.receiveShadow = !far
    group.add(building)
  }
  fronts?.finish()
  if (!trim.length) return
  const cells = (group.userData.fittings = [])
  for (const { x, z, tiers } of trimCells(trim)) {
    const rows = tiers[0].concat(tiers[1], tiers[2])
    const batch = boxes(group, rows, true, (trimMaterial ??= trimStone(phone)))
    batch.computeBoundingSphere()
    cells.push({
      batch,
      x,
      z,
      all: rows.length,
      middle: rows.length - tiers[2].length,
      large: tiers[0].length,
    })
  }
}
let trimMaterial
function boxes(group, list, absolute = false, material = mat.plain) {
  if (!list.length) return
  const batch = new T.InstancedMesh(reusableBox, material, list.length)
  const t = new T.Object3D(),
    color = new T.Color()
  for (let k = 0; k < list.length; k++) {
    const [x, y, z, w, h, d, angle, rgb, roll = 0] = list[k]
    t.position.set(x, absolute ? y : y + elevation(x, z), z)
    t.scale.set(w, h, d)
    t.rotation.set(0, angle, roll, 'YXZ')
    t.updateMatrix()
    batch.setMatrixAt(k, t.matrix)
    batch.setColorAt(k, color.setHex(rgb))
  }
  batch.castShadow = batch.receiveShadow = true
  group.add(batch)
  // Cars stop at these, see create() and standing.js.
  if (!absolute) {
    batch.userData.stopsCars = true
    ;(group.userData.boxes ??= []).push(list)
  }
  return batch
}

// Reuse the three small sign textures and the one glass material on
// repeated visits. Tile disposal already handles the plane geometries.
const curbSigns = new Map()
let shelterGlass
function drawCurbSite(b, group, lamps) {
  const { site, level } = b.curb
  function sheet(material, x, y, z, width, height, angle = 0) {
    const p = site.world(x,z)
    const plane = mesh(new T.PlaneGeometry(width,height), material, p.x, level+y, p.z, false, group)
    plane.rotation.y = angle - site.angle
  }
  function sign(text, x, y, z, width, height, bg) {
    if (!curbSigns.has(text)) curbSigns.set(text, label(text, bg, '#fff8da', width/height))
    sheet(curbSigns.get(text), x, y, z, width, height)
  }
  function glass(...args) {
    shelterGlass ??= std(0x739798, { transparent: true, opacity: 0.28,
      depthWrite: false, roughness: 0.24, side: T.DoubleSide })
    sheet(shelterGlass, ...args)
  }
  const masonry = []
  curbDetails(b, lamps, elevation, sign, glass, masonry)
  boxes(group, masonry, false, mat.wall)
}

function treesAndLights(i, j, group, poles) {
  const treesHere = [],
    baghramyanTrees = [],
    lamps = [],
    shadows = []
  const items = streets.features(i, j)
  const entries = items.flatMap(
    (b) =>
      b.profile?.entrances ?? (b.profile?.number && b.profile.door ? [b.profile.gate ?? b.profile.door] : []),
  )
  const recorded = streets.fixtures(i, j)
  const crossings = recorded.filter((q) => q.kind === 'crossing')
  const owns = (x, z) => Math.floor(x / size) === i && Math.floor(z / size) === j
  const oldQuarter = (x, z) => x > east - 50 && x < east + 448 && z > south + 44 && z < south + 554
  const positions = recorded.filter((q) => q.kind === 'tree' || q.kind === 'street_lamp')
  const paved = items.filter((f) => f.type === 'surface' && f.kind !== 'campus')
  function place(x, z, h, kind, source = 'street') {
    const record = source === 'measured' || source === 'mapped' || source === 'garden'
    if (
      !record &&
      x < east - 1850 &&
      z > south + 1360 &&
      z < south + 1540 &&
      isakovStops.some((q) => q.entrance && Math.hypot(x - q.entrance.x, z - q.entrance.z) < 3.15)
    )
      return
    if (!record && nearFlight(x, z)) return
    if (byPitch(x, z, 1.2) || sportsGround(x, z, 1.322)) return
    if (kind !== -1) {
      if (!record && clearCampus(x - east, z - south)) return
      h = treeHeight(vegetation(x - east, z - south), h, source, random(x * 0.541 + z * 0.827))
      if (!h) return
      if (
        !record &&
        paved.some(
          (f) => insidePolygon(f.pts, x, z) && !f.rings.slice(1).some((hole) => insidePolygon(hole, x, z)),
        )
      )
        return
    }
    if (
      oldQuarter(x, z) &&
      historic.some(
        (p) =>
          Math.hypot(x - p.x, z - p.z) < 3.1 || (p.cafe && Math.hypot(x - p.cafe.x, z - p.cafe.z) < 3.24),
      )
    )
      return
    // Preserve the mapped trees. Don't plant the procedural row across
    // the two paved entries on Moskovyan and by the churchyard.
    if (
      !record &&
      ((Math.abs(x + 5971) < 9 && Math.abs(z - 2631) < 11) ||
        (Math.abs(x + 5696) < 20 && Math.abs(z - 3115) < 19 && Math.abs(x + z + 2579) < 11))
    )
      return
    // The southern frontage of Sarmen 92 faces an open kerb. Preserve
    // real tree nodes and leave out just the synthetic avenue planting.
    if (!record && Math.abs(x - east + 657) < 31 && Math.abs(z - south + 895) < 8.5) return
    if (!record && positions.some((q) => Math.abs(q.x - x) < 3.8 && Math.abs(q.z - z) < 3.8)) return
    if (
      clearGarden(x - east, z - south) ||
      (Math.abs(x - east + 2110) < 93 && Math.abs(z - south + 85) < 37) ||
      (Math.abs(x - east + 669) < 15 && Math.abs(z - south - 918) < 21) ||
      (Math.abs(x - east + 63) < 7 && Math.abs(z - south + 240) < 17) ||
      (Math.abs(x - east - 105) < 5 && Math.abs(z - south + 235) < 16) ||
      streets.gardens.some((q) => Math.abs(q.x - x) < 4 && Math.abs(q.z - z) < 4) ||
      reserve(x - east, z - south) ||
      Math.hypot(x - east - 682, z - south + 1139) < 21 ||
      Math.hypot(x - east - 110, z - south - 212) < 10 ||
      Math.hypot(x - east - 824, z - south + 1128) < 46 ||
      Math.hypot(x - east - 187, z - south + 1210) < 42 ||
      (Math.abs(x + 5070) < 95 &&
        Math.abs(z - 711) < 97 &&
        Math.abs(0.806 * (x + 5070) + 0.592 * (z - 711) - 1.5) < 15)
    )
      return
    const local = hill.local(x, z)
    if (local.x > 69 && local.x < 103 && local.z > 103 && local.z < 129) return
    if ((source !== 'garden' && (inCourt({ x, z }) || neighbourCourt({ x, z }) || inGarden({ x, z }))) || (Math.abs(local.x) < 32 && local.z > -345 && local.z < 194)) return
    for (const entry of entries) {
      const dx = x - entry.x,
        dz = z - entry.z
      if (
        Math.abs(dx * entry.nz - dz * entry.nx) < (record ? 1.1 : 1.65) &&
        Math.abs(dx * entry.nx + dz * entry.nz - 9.3) < 9.6
      )
        return
    }
    const [cross, along] = avenueCoords({ x, z })
    if (Math.abs(cross) < 13 && along > 0 && along < 549) return
    const [u, v] = plazaPoint({ x, z })
    if (Math.abs(u) < 121 && v < 77 && v > -151) return
    if (u < -39 && u > -77 && v < -140 && v > -216) return
    if (Math.floor(x / size) !== i || Math.floor(z / size) !== j || streets.solid(x, z)) return
    const limits = streets.near(x, z)
    for (const e of limits) {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      if (Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) < e.street.w * 0.5 + 0.53) return
    }
    if (kind === -1) {
      poles.push({ x, z })
      if (oldQuarter(x, z)) {
        const { edge } = streets.nearest(x, z)
        if (edge.street.en === 'Abovyan Street') return lanterns(lamps, x, z, -Math.atan2(edge.nz, edge.nx))
      }
      lamps.push(
        [x, 3.33, z, 0.117, 6.66, 0.117, 0, 0x343c42],
        [x, 0.44, z, 0.25, 0.88, 0.25, 0, 0x343236],
        [x, 6.68, z, 0.75, 0.16, 0.41, 0, 0x404043],
        [x, 6.61, z, 0.68, 0.08, 0.33, 0, 0xfdeac7],
      )
    } else treesHere.push([x, z, h, kind])
  }
  for (const q of recorded) {
    if (q.shelter) continue
    if (q.kind === 'tree' || q.kind === 'street_lamp') {
      let { x, z } = q
      // The first of two unmeasured hotel trees on the map lands in
      // the centre of the mapped doorway. Flank the stone entrance
      // with both, leaving the source fixture coordinates untouched.
      if (q.kind === 'tree' && !q.value) {
        if (Math.abs(x - east - 389.4) < 0.06 && Math.abs(z - south - 188.3) < 0.06) {
          x = east + 383.82
          z = south + 185.76
        } else if (Math.abs(x - east - 393.3) < 0.06 && Math.abs(z - south - 191.7) < 0.06) {
          x = east + 393.62
          z = south + 196.09
        }
      }
      if (oldQuarter(x, z)) {
        const r = streets.nearest(x, z)
        if (r.edge.street.en === 'Abovyan Street' && r.d > 3 && r.d < r.edge.street.w * 0.5 + 0.77) {
          const k = (r.edge.street.w * 0.5 + 0.792) / r.d
          x = r.x + (x - r.x) * k
          z = r.z + (z - r.z) * k
        }
      }
      place(
        x,
        z,
        q.value || 6.3 + random(x + z) * 6.9,
        q.kind === 'street_lamp' ? -1 : random(z) < 0.14 ? 2 : 1,
        q.garden ? 'garden' : q.value ? 'measured' : 'mapped',
      )
    } else if (q.kind !== 'crossing' && !reserve(q.x - east, q.z - south)) {
      const [x, z] = plazaPoint(q),
        [u, v] = avenueCoords(q)
      if ((Math.abs(x) < 121 && z < 77 && z > -151) || (Math.abs(u) < 15 && v > 0 && v < 549)) continue
      if (!onSteps(q.x, q.z) && !inCourt(q) && !neighbourCourt(q)) furniture(lamps, q)
    }
  }
  for (const item of items) {
    if (item.curb) {
      const { x, z } = item.curb.site.origin
      if (owns(x,z)) drawCurbSite(item, group, lamps)
      continue
    }
    if (item.type === 'park' && item.w === 1) {
      for (let k = 0; k < item.pts.length; k += 5) {
        const p = item.pts[k]
        if (Math.abs(p.x - east - 7) < 50 && Math.abs(p.z - south + 40) < 60) continue
        place(p.x, p.z, 8 + random(p.x) * 7, random(p.z) < 0.25 ? 2 : 1, 'park')
      }
    }
    if (item.type !== 'road' || item.w < 6.6 || item.en === 'Davtashen bridge') continue
    for (let k = 1; k < item.pts.length; k++) {
      const a = item.pts[k - 1],
        b = item.pts[k],
        len = distance(a, b)
      if (len < 1) continue
      const dx = (b.x - a.x) / len,
        dz = (b.z - a.z) / len
      if (len < 11) continue
      // Trees line the outside pavements at the villas and on the climb.
      // Work only when the street cell is built. The same crosswalk and
      // entrance checks as the other surveyed streets run in shadeRow.
      if (item.en === 'Marshal Baghramyan Avenue' && item.one) {
        const offset = item.w / 2 + 1.94
        const spacing = a.x < east - 1310 ? 13.68 : 10.37
        for (let d = 5.64; d < len - 2.2; d += spacing) {
          const x = a.x + dx * d - dz * offset,
            z = a.z + dz * d + dx * offset
          if (
            !owns(x, z) ||
            reserve(x - east, z - south) ||
            streets.contact(x, z, 0.63) ||
            streets.solid(x, z)
          )
            continue
          const near = streets.nearest(x, z)
          if (near.d < near.edge.street.w / 2 + 1.08) continue
          baghramyanTrees.push([x - east, z - south, 9.91 + random(x) * 3.56, 1])
        }
      }
      const komitas = item.en === 'Komitas Avenue'
      for (const side of [-1, 1]) {
        // The two one-way carriageways meet in the middle. Keep the
        // planted strips along the outside pavements only.
        if (komitas && side < 0) continue
        let n = 0
        for (let u = 7 + random(a.x + side) * 5; u < len - 3; u += komitas ? 8.9 : 13) {
          const dst = (item.w * 0.5 + (komitas ? 2.28 : 1.27)) * side
          const x = a.x + u * dx - dz * dst,
            z = a.z + u * dz + dx * dst
          place(x, z, 8.8 + random(x) * 4.8, n++ % 3 === 2 ? -1 : random(a.x) < 0.16 ? 2 : 1)
        }
      }
    }
  }
  // Fill gaps between mapped streets with seeded woodland. Reject water,
  // paved paths and building lots, including those crossing tile borders.
  const parks = items.filter((f) => f.type === 'park'),
    paths = items.filter((f) => f.type === 'path')
  const garden = streets.gardens.some((p) => distance(p, { x: (i + 0.5) * size, z: (j + 0.5) * size }) < 244)
  const cascadeBank =
    Math.abs((i + 0.5) * size - hill.origin.x) < size / 2 + 90 &&
    Math.abs((j + 0.5) * size - hill.origin.z + 152) < size / 2 + 152
  const hillsidePlots =
    i * size - east > 883 && i * size - east < 1940 && j * size - south > -950 && j * size - south < 1280
  const ravine = inGorge((i + 0.5) * size, (j + 0.5) * size, size / 2)
  for (let n = 0; n < (cascadeBank ? 612 : garden ? 304 : ravine || hillsidePlots ? 247 : 108); n++) {
    const hash = i * 7421 + j * 953 + n
    const x = (i + random(hash)) * size,
      z = (j + random(hash + 0.1)) * size
    const park = parks.find((a) => insidePolygon(a.pts, x, z))
    // Keep stands on the banks, clear of the river centre and the factory approach.
    const spot = cascadeBank && hill.local(x, z)
    const bank = spot && spot.z < -18 && spot.z > -290 && Math.abs(spot.x) < 74 && Math.abs(spot.x) > 32.5
    const hillside =
      bank || (ravine && elevation(x, z) < -1.8 && elevation(x, z) > -29) || (hillsidePlots && n < 171)
    if (
      park?.w === 2 ||
      (!park && !hillside && n > 47) ||
      parks.some((a) => a.w === 2 && insidePolygon(a.pts, x, z))
    )
      continue
    if ((garden || hillside) && treesHere.some(([u, v]) => Math.hypot(u - x, v - z) < 4.9)) continue
    if (
      paths.some((path) =>
        path.pts.some((a, k) => {
          if (!k) return false
          const b = path.pts[k - 1],
            dx = b.x - a.x,
            dz = b.z - a.z
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
          return Math.hypot(x - a.x - t * dx, z - a.z - t * dz) < path.w * 0.5 + 1.2
        }),
      )
    )
      continue
    let safe = true
    for (const e of streets.near(x, z)) {
      const t = Math.max(0, Math.min(e.length, (x - e.a.x) * e.nx + (z - e.a.z) * e.nz))
      if (
        Math.hypot(x - e.a.x - t * e.nx, z - e.a.z - t * e.nz) <
        e.street.w * 0.5 + (hillsidePlots ? 3.15 : 6.3)
      ) {
        safe = false
        break
      }
    }
    if (!safe) continue
    if ((bank || hillsidePlots) && streets.contact(x, z, 1.19, elevation(x, z))) continue
    const height = bank
      ? 3.3 + random(hash + 0.31) * 5.71
      : hillsidePlots
        ? 4.65 + random(hash + 0.17) * 5.826
        : (garden && park ? 7.9 : hillside ? 7.3 : 4.5) + random(hash + 0.17) * 9.5
    place(x, z, height, random(hash + 0.5) < (bank ? 0.48 : 0.24) ? 2 : 1, park ? 'park' : 'infill')
  }
  if (i * size < -7110 && i * size + size > -7810 && j * size > 2400 && j * size < 3740) {
    for (let k = 0; k < rails.length; k += 2) {
      const p = rails[k]
      for (let side of [-1, 1])
        for (let row = 0; row < 2; row++) {
          let seed = k * 167 + 11 * side + row * 617
          const d = side * (7.7 + row * 9.5 + random(seed) * 6.4)
          const x = p.x + d * Math.cos(p.yaw),
            z = p.z + d * Math.sin(p.yaw)
          if (!owns(x, z) || insideRailYard(x, z)) continue
          place(x, z, 10 + random(seed + 1) * 9, random(seed + 2) > 0.33 ? 1 : 2, 'infill')
        }
    }
  }
  for (const [u, v, h] of [
    [-682, -706, 9.73],
    [-686, -705, 7.12],
    [-700, -705, 15],
    [-694, -713, 12],
    [-695, -693, 9.4],
    [-691, -685, 14],
    [-682, -675, 12],
    [-673, -676, 10],
    // Gaps for the shop doors and through passages on Tigran Mets.
    // Two street trees frame the exhibits at 7 Parpetsi.
    [-398.6, -6.53, 7.54],
    [-410.1, 5.42, 8.16],
    [-107, 990, 10],
    [-110, 1015, 12],
    [-86, 1044, 12],
    [-87, 1072, 11],
    [-88, 1098, 10],
    [-112, 1110, 11],
    [-90, 1147, 12],
    [-91, 1161, 10],
    [-91, 1193, 11],
    [-665, -686, 14],
    [-666, -702, 11],
    [-674, -717, 10],
    [-684, -723, 14],
    [-698, -718, 9],
    [-724, -650, 11],
    [-714, -663, 9],
  ]) {
    const x = east + u,
      z = south + v
    if (Math.floor(x / size) === i && Math.floor(z / size) === j) treesHere.push([x, z, h, 1])
  }
  // Keep entrances, signals and crossings clear in the surveyed areas.
  const shadeRow = (planting) => {
    for (const [u, v, h, species = 1] of planting) {
      const x = east + u,
        z = south + v
      if (
        !owns(x, z) ||
        treesHere.some(([a, b]) => Math.hypot(x - a, z - b) < 4.1) ||
        poles.some((p) => Math.hypot(x - p.x, z - p.z) < 1.28)
      )
        continue
      if (crossings.some((p) => Math.hypot(x - p.x, z - p.z) < 2.37)) continue
      if (
        entries.some(
          (p) => Math.abs((x - p.x) * p.nz - (z - p.z) * p.nx) < 1.36 && Math.hypot(x - p.x, z - p.z) < 9,
        )
      )
        continue
      treesHere.push([x, z, h, species])
    }
  }
  const intersects = (x0, z0, x1, z1) =>
    i * size < east + x1 && (i + 1) * size > east + x0 && j * size < south + z1 && (j + 1) * size > south + z0
  if (baghramyanTrees.length) shadeRow(baghramyanTrees)
  if (owns(pool.x, pool.z)) courtBasin(lamps)
  if (intersects(-1554, 346, -1126, 886)) shadeRow(gorgeTrees)
  if (intersects(-752, -1, -220, 491)) shadeRow(aramTrees)
  if (intersects(-168, 191, -82, 282)) shadeRow(pushkinTrees)
  if (intersects(502, 5, 638, 117)) shadeRow(lanePlanting)
  if (intersects(435, 92, 534, 198)) shadeRow(sayatYardTrees)
  if (intersects(-490, -163, -162, 191)) shadeRow(courtTrees)
  if (intersects(1270, -881, 1411, -745)) shadeRow(avenuePlanting)
  if (intersects(207, 1774, 379, 1928)) shadeRow(zavaryanTrees)
  if (intersects(-420, 925, -226, 1231)) shadeRow(deghatanTrees)
  if (intersects(-1460, -55, -740, 734)) shadeRow(kondGardens)
  if (intersects(473, -291, 596, -199)) shadeRow(metroTrees)
  if (intersects(-857, -776, -788, -736))
    shadeRow([
      [-840, -766.8, 7.4],
      [-829, -764.1, 9.3],
      [-817, -761.9, 6.4],
      [-806.9, -766.4, 7.1],
      [-789, -759.5, 8.4],
    ])
  if (intersects(-103, -1130, -10, -887)) shadeRow(upperLaneTrees)
  if (intersects(-752, -300, -390, 30)) shadeRow(wineTrees)
  if (intersects(665, -608, 679, -594))
    shadeRow([
      [668.6, -600.85, 9.8, 3],
      [670, -596.2, 7.6, 1],
    ])
  if (intersects(-80, -540, 680, 265)) shadeRow(teryanTrees)
  for (const [a, b, h] of churchTrees) {
    const { x, z } = chapel.world(a, b)
    if (owns(x, z)) treesHere.push([x, z, h, 1])
  }
  for (const [u, v, h] of yardTrees(i * size, j * size)) {
    const x = east + u,
      z = south + v
    if (
      owns(x, z) &&
      !treesHere.some(([a, b]) => Math.hypot(a - x, b - z) < 3.8) &&
      !positions.some((t) => Math.hypot(t.x - x, t.z - z) < 3.8)
    )
      treesHere.push([x, z, h, 1])
  }
  if (ayasBounds(i * size - east, j * size - south, size)) {
    for (const [u, v, h] of ayasTrees) {
      const x = east + u,
        z = south + v
      if (owns(x, z) && !treesHere.some(([a, b]) => Math.hypot(a - x, b - z) < 3.8))
        treesHere.push([x, z, h, 1])
    }
  }
  // Keep the gaps between trunks at the approaches and forecourts.
  if (i >= -39 && i <= -35 && j >= 17 && j <= 19)
    for (const [u, v, h, kind] of campusTrees) {
      const x = east + u,
        z = south + v
      if (
        owns(x, z) &&
        !treesHere.some(([a, b]) => Math.hypot(a - x, b - z) < 3.8) &&
        !positions.some((t) => Math.hypot(t.x - x, t.z - z) < 3.8)
      )
        treesHere.push([x, z, h, kind])
    }
  for (const [u, v, h, kind = 3] of gardenTrees) {
    const x = east + u,
      z = south + v
    if (owns(x, z)) treesHere.push([x, z, treeHeight(vegetation(u, v), h, 'designed'), kind])
  }
  for (const [u, v, h, kind] of gardenPlanting) {
    const { x, z } = hill.world(u, v)
    if (owns(x, z)) treesHere.push([x, z, h, kind])
  }
  // Open-sided sites pass the ordinary solidity test. Keep the procedural
  // trees out of their boarding area and the underpass.
  for (const b of items) if (b.curb?.clearance) {
    const { site, width, depth } = b.curb
    for (let k = treesHere.length - 1; k >= 0; k--) {
      const [x, z] = treesHere[k]
      const q = site.local(x, z)
      if (Math.abs(q.x) < width / 2 + 0.59 && Math.abs(q.z) < depth / 2 + 0.77)
        treesHere.splice(k, 1)
    }
  }
  if (intersects(817, -574, 1051, -342)) courtDetails(lamps, treesHere, owns)
  if (intersects(843, -559, 931, -472)) terraceTrees(treesHere, owns)
  if (intersects(570, -350, 706, -81)) abovyanFurniture(lamps, treesHere, owns)
  if (intersects(-445, -407, -194, -280)) frontPlanting(lamps, treesHere, owns)
  if (intersects(615, -328, 668, -267)) writersGarden(lamps, treesHere, owns)
  if (intersects(-181, 24, -135, 72)) bloomFurniture(lamps, treesHere, owns)
  if (intersects(-462, -204, -419, -163)) furnishGarden(lamps, treesHere, owns)
  if (intersects(-864, 352, -800, 513)) {
    const stone = []
    furnishTowers(lamps, stone, treesHere, owns)
    boxes(group, stone, false, mat.wall)
  }
  if (intersects(-528, -265, -456, -182)) {
    const stone = []
    furnishWineLane(lamps, stone, treesHere, owns)
    boxes(group, stone, false, mat.wall)
  }
  if (intersects(-500, 418, -424, 499)) {
    const stone = []
    buildLane(lamps, stone, treesHere, poles, owns)
    boxes(group, stone, false, mat.wall)
  }
  firdusDetail(lamps, treesHere, poles, owns)
  for (let k = treesHere.length - 1; k >= 0; k--)
    if (roomForTree(streets, treesHere[k][0], treesHere[k][1])) treesHere.splice(k, 1)
  riverTrees(group, treesHere, random)
  sarmenKerb(lamps, poles, owns)
  eminKerb(lamps, owns)
  signalHeads(group, lamps, owns)
  signalPosts(lamps, owns)
  // Last, so that trees, poles, doors and crossings keep their room.
  litterBins(lamps, streets, i, j, (x, z) => {
    const [cross, along] = avenueCoords({ x, z }), [u, v] = plazaPoint({ x, z })
    return treesHere.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.2) ||
      poles.some((q) => Math.hypot(q.x - x, q.z - z) < 0.7) ||
      crossings.some((q) => Math.hypot(q.x - x, q.z - z) < q.value * 0.05 + 2.4) ||
      entries.some((q) => Math.hypot(q.x - x, q.z - z) < 2.2) ||
      reserve(x - east, z - south) || onSteps(x, z) || inCourt({ x, z }) || neighbourCourt({ x, z }) ||
      (Math.abs(cross) < 15 && along > 0 && along < 549) || (Math.abs(u) < 121 && v < 77 && v > -151)
  })
  boxes(group, lamps)
  const heads = lampHeads(lamps, elevation)
  for (const b of items) if (b.curb?.lit) {
    const { x, z } = b.curb.site.origin
    if (owns(x,z)) {
      poles.push({ x, z })
      heads.push([x, b.curb.level + 2.62, z])
    }
  }
  return { wood: treesHere, heads }
}
// Shadow maps ask neither of these two, so the batch is empty in every picture.
function shadowOnly(batch) {
  let count = 0
  batch.onBeforeRender = () => {
    count = batch.count
    batch.count = 0
  }
  batch.onAfterRender = () => { batch.count = count }
}
function treePool() {
  const species = treeKinds.map((type) => {
    const source = models[trees[type]].scene
    const height = new T.Box3().setFromObject(source).getSize(V()).y
    source.updateMatrixWorld(true)
    const parts = []
    source.traverse((o) => {
      if (o.isMesh && !o.name.includes('autumn'))
        parts.push({ geometry: o.geometry, material: o.material, local: o.matrixWorld.clone() })
    })
    // The plane in full has far more leaves than a shadow can show, and every
    // shadow map draws it again. The small one of the same tree casts it instead.
    const small = models[trees[1]].scene
    if (type === 0 && source !== small) {
      const fit = new T.Matrix4().makeScale(...Array(3).fill(height / new T.Box3().setFromObject(small).getSize(V()).y))
      for (const part of parts) part.shade = false
      small.traverse((o) => {
        if (o.isMesh) parts.push({ geometry: o.geometry, material: o.material, local: fit.clone().multiply(o.matrixWorld), shade: true })
      })
    }
    return { type, height, parts, cells: new Map(), pool: [], limit: [closePlanes, 111 - closePlanes, 55, 76, 8][type] }
  })
  const t = new T.Object3D(),
    tmp = new T.Matrix4()
  const replaced = new Set()
  return (points) => {
    for (const card of replaced) showTreeCard(card, true)
    replaced.clear()
    for (const { type, height, parts, cells, pool, limit } of species) {
      treeBuckets(points, type, limit, cells)
      let k = 0
      for (const rows of cells.values()) {
        // Reuse a batch for each occupied patch and species. All bindings
        // have room for the full cap even if two patches merge into one.
        const meshes = (pool[k++] ??= parts.map(({ geometry, material, shade }) => {
          const m = new T.InstancedMesh(geometry, material, limit)
          m.receiveShadow = true
          m.castShadow = shade !== false
          if (!phone) m.customDepthMaterial = windShade(material)
          if (shade) shadowOnly(m)
          scene.add(m)
          return m
        }))
        for (let i = 0; i < rows.length; i++) {
          const [x, z, h, , , card] = rows[i]
          if (card) {
            showTreeCard(card, false)
            replaced.add(card)
          }
          t.position.set(x, elevation(x, z), z)
          t.rotation.y = card?.yaw ?? random(x) * Math.PI * 2
          const scale = h / height
          const width = scale * (card?.width ?? 1)
          t.scale.set(width, scale, width)
          t.updateMatrix()
          for (let j = 0; j < meshes.length; j++)
            meshes[j].setMatrixAt(i, tmp.multiplyMatrices(t.matrix, parts[j].local))
        }
        for (const m of meshes) {
          m.visible = true
          m.count = rows.length
          m.instanceMatrix.clearUpdateRanges()
          m.instanceMatrix.addUpdateRange(0, 16 * m.count)
          m.instanceMatrix.needsUpdate = true
          m.computeBoundingSphere()
        }
      }
      for (; k < pool.length; k++) for (const m of pool[k]) m.visible = false
    }
  }
}
// The climb opens up a much longer sight line than a street corner. Use
// untrimmed, mapped buildings and a coarse canopy past the detailed tiles.
function lookout(material, roofs) {
  const distant = new Map()
  const crowns = new Map()
  for (const b of streets.blocks) {
    if (b.curb) continue
    const a = b.pts[0]
    const { x, z } = hill.local(a.x, a.z)
    const nork = a.x > east - 312 && a.x < east + 2350 && a.z > south - 1070 && a.z < south + 1440
    if (!nork && (Math.abs(x) > 695 || z < -210 || z > 790)) continue
    const id = Math.floor(a.x / size) * 2000 + Math.floor(a.z / size)
    if (!distant.has(id)) distant.set(id, { group: new T.Group(), blocks: [] })
    distant.get(id).blocks.push(b)
  }
  const vista = new T.Group()
  scene.add(vista)
  for (const entry of distant.values()) {
    shell(entry.blocks, material, roofs, entry.group, true)
    vista.add(entry.group)
  }
  for (const e of streets.edges) {
    const a = e.a
    const { x, z } = hill.local(a.x, a.z)
    if (e.street.w < 6.3 || Math.abs(x) > 590 || z < -19 || z > 680) continue
    for (let t = 6; t < e.length - 4; t += 11.5) {
      for (let k of [-1, 1]) {
        const w = k * (e.street.w / 2 + 1.8)
        const u = a.x + e.nx * t - e.nz * w,
          v = a.z + e.nz * t + e.nx * w
        if (streets.solid(u, v)) continue
        const h = treeHeight(
          vegetation(u - east, v - south),
          6 + 6 * random(u),
          'street',
          random(u * 0.541 + v * 0.827),
        )
        if (!h) continue
        const tile = Math.floor(u / size) * 2000 + Math.floor(v / size)
        if (!crowns.has(tile)) crowns.set(tile, [])
        const group = crowns.get(tile)
        for (let j = 0; j < 4; j++) {
          const r = h * (0.2 + random(v + j) * 0.132)
          group.push([
            u + Math.cos(j * 1.74) * h * 0.151,
            h * (0.6 + random(u + j) * 0.29),
            v + Math.sin(j * 1.74) * h * 0.151,
            r,
          ])
        }
      }
    }
  }
  // Keep one draw call for the whole skyline. When a close tile loads,
  // hide the matching proxy crowns rather than layering both sets.
  const count = Array.from(crowns.values()).reduce((a, b) => a + b.length, 0)
  const mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mat.plain, count)
  const t = new T.Object3D(),
    color = new T.Color()
  const proxies = []
  let i = 0
  for (const [key, rows] of crowns) {
    proxies.push({ key, first: i, end: i + rows.length, visible: true })
    for (const [x, y, z, r] of rows) {
      t.position.set(x, y + elevation(x, z), z)
      t.scale.set(r, r * 1.13, r)
      t.rotation.y = x
      t.updateMatrix()
      mesh.setMatrixAt(i, t.matrix)
      mesh.setColorAt(i++, color.setHex(0x68703c).multiplyScalar(0.4 + random(x) * 0.68))
    }
  }
  mesh.computeBoundingSphere()
  const matrices = mesh.instanceMatrix.array.slice()
  vista.add(mesh)
  return (active, tiles) => {
    vista.visible = active
    if (!active) return
    for (const [key, entry] of distant) entry.group.visible = !tiles.has(key)
    for (const entry of proxies) {
      const visible = !tiles.has(entry.key)
      if (entry.visible === visible) continue
      const lo = entry.first * 16,
        hi = entry.end * 16
      if (visible) mesh.instanceMatrix.array.set(matrices.subarray(lo, hi), lo)
      else mesh.instanceMatrix.array.fill(0, lo, hi)
      mesh.instanceMatrix.needsUpdate = true
      entry.visible = visible
    }
  }
}
// pace(part): lets the page breathe, and says how much of the centre stands.
export async function centreWorld(pace) {
  const updatePlaces = await places((part) => pace(part * 0.8))
  landmarks()
  await pace(0.80)
  buildKentronWorks()
  await pace(0.82)
  const lights = squareBuildings(),
    water = squareWater(),
    details = plazaDetails()
  await pace(0.84)
  ornaments()
  await pace(0.86)
  abovyan()
  await pace(0.88)
  const updateDining = northernFacades()
  await pace(0.90)
  const updatePlanters = promenadeStreet()
  const underground = gallery()
  await pace(0.92)
  streetArt()
  await pace(0.94)
  const { update: lake, water: lakeSurface } = swanLake()
  await pace(0.96)
  const material = facadeMaterial(),
    roofs = roofCover()
  let panorama
  await pace(0.98)
  const retail = shopBatches()
  const halos = streetHalos(scene)
  const params = new URLSearchParams(location.search)
  const condition = streetConditions(streets, params.get('roadWear'))
  const covers = manholeSites(streets)
  const iron = std(0xffffff, {
    map: paint(256, 256, paintCover), vertexColors: true, alphaTest: 0.45,
    roughness: 0.78, metalness: 0.28, polygonOffset: true, polygonOffsetUnits: -1,
  })
  function addCovers(i, j, ground, group) {
    const sites = covers(i, j)
    if (!sites.length) return
    const lids = new T.Mesh(coverGeometry(ground, sites, condition), iron)
    lids.receiveShadow = true
    group.add(lids)
  }
  const tiles = new Map(),
    pool = treePool(),
    groundDetails = groundDetail(scene, streets, tiles, border, openings + metroOpening + groundCuts),
    slabs = pavingSlabs(scene, tiles),
    pits = treePits(scene, tiles, border, textures, planted, openings + metroOpening + groundCuts),
    walkLights = walkSignals(scene),
    leaves = fallenLeaves(scene, tiles),
    birds = pigeons(scene, tiles),
    gutters = drains(scene, streets)
  let firstSquare = !params.get('start')
  let lastSmooth = smoothGraphics,
    lastX = Infinity,
    lastZ = Infinity,
    rested = 0
  // Tiles whose roofs came with the game, and tiles that could not wait for theirs.
  const roofsHere = (m) =>
    atTheStart((m.i + 0.5) * size - east, (m.j + 0.5) * size - south, size * Math.SQRT1_2)
  const plain = new Set()
  function create(i, j, remote) {
    const group = new T.Group()
    const items = streets.features(i, j)
    const ground = pavement(
      i,
      j,
      items.filter((f) => !raisedRoad(f)),
      condition,
      remote,
    )
    group.add(ground)
    if (!remote) addCovers(i, j, ground, group)
    const buildings = items.filter(
      (b) =>
        b.type === 'block' &&
        !b.custom &&
        Math.floor(b.pts[0].x / size) === i &&
        Math.floor(b.pts[0].z / size) === j,
    )
    shell(buildings, material, roofs, group)
    retail(i, j, group)
    const lamps = []
    const { wood, heads } = treesAndLights(i, j, group, lamps)
    carWall.bring(i * 2000 + j, [...standing((group.userData.boxes ?? []).flat(), elevation), ...trunks(wood, elevation)])
    delete group.userData.boxes
    lightsChanged()
    scene.add(group)
    tiles.set(i * 2000 + j, { i, j, group, wood, ground, lamps, heads, remote })
  }
  function dispose(slot) {
    carWall.take(slot.i * 2000 + slot.j)
    lightsChanged()
    scene.remove(slot.group)
    for (const obj of slot.group.children) {
      if (obj.isInstancedMesh) obj.dispose()
      else obj.geometry.dispose()
    }
    const surface = slot.ground.material.map
    surface.dispose()
    slot.ground.material.dispose()
  }
  // Cover the northern ridge and the station approach with the same
  // number of distant terrain vertices as the original centre map.
  const farGround = new T.PlaneGeometry(9480, 11160, 288, 297).translate(0, 1310, 0)
  const terrain = farGround.attributes.position
  for (let n = 0; n < terrain.count; n++)
    terrain.setZ(n, elevation(east + terrain.getX(n), south - terrain.getY(n)) - 18)
  farGround.computeVertexNormals()
  const base = new T.Group(),
    baseMaterial = std(0xffffff)
  base.position.set(east, -0.08, south)
  base.rotation.x = -Math.PI / 2
  for (const tile of terrainTiles(farGround)) mesh(tile, baseMaterial, 0, 0, 0, false, base)
  scene.add(base)
  baseMaterial.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    bindCover(s, east, south)
    s.vertexShader =
      'varying vec2 streetUV;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n streetUV=(modelMatrix*vec4(position,1.)).xz;',
      )
    s.fragmentShader =
      coverGLSL +
      'uniform float winter; varying vec2 streetUV;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        openings +
          `
        float ndvi=summerIndex(streetUV);
        diffuseColor.rgb=mix(vec3(.297,.244,.182),vec3(.141,.181,.08),smoothstep(.17,.54,ndvi));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.74,.85),winter*(.68+.22*ndvi));
        `,
      )
  }
  return (p, t) => {
    breeze.value = t
    underground(p, t)
    updatePlanters(p)
    updateDining(p, t)
    updatePlaces(p, t, lakeSurface)
    water(p, t)
    lake(p, t)
    const nearbySquare = distance(p, centre) < 430
    lights(t, p, nearbySquare)
    if (nearbySquare) details(t)
    const active = inCentre(p.x)
    halos.visible = active
    base.visible = active
    const elevated = active && camera.far > 900
    if (elevated && !panorama && !streets.awaited) panorama = lookout(panoramaMaterial(), roofs)
    panorama?.(elevated, tiles)
    if (!active && !tiles.size) return
    if (!active) {
      for (const slot of tiles.values()) dispose(slot)
      tiles.clear()
      pool([])
      groundDetails(null)
      slabs(null)
      pits(null)
      walkLights(null)
      leaves(null, t)
      birds(null, t)
      gutters(null)
      lastX = Infinity
      return
    }
    for (const slot of tiles.values()) slot.group.userData.signals?.()
    const view = camera.matrixWorld.elements
    const compact = smoothGraphics && !elevated && scene.fog.density > 0.0051
    const wanted = nextBlocks(p.x, p.z, size, tiles, -view[8], -view[10], compact ? 432 : 484, firstSquare).filter(
      (m) => !streets.awaited || m.urgent || roofsHere(m),
    )
    // The ground nearby cannot wait. Blocks further away take turns with the
    // game, so a slower computer gets a few smooth frames after each of them.
    const missing = firstSquare || wanted[0]?.urgent || performance.now() >= rested ? wanted : []
    firstSquare = false
    const start = performance.now()
    for (const m of missing) {
      create(m.i, m.j, distantPavement(m.i, m.j, size, p))
      if (!streets.roofed && !roofsHere(m)) plain.add(m.i * 2000 + m.j)
    }
    // Built before all roofs were here, for somebody who was faster than the file.
    // One after another, so that no part of the city goes away meanwhile.
    if (streets.roofed && plain.size && !wanted.length && start >= rested) {
      const [key] = plain,
        slot = tiles.get(key)
      plain.delete(key)
      if (slot) {
        dispose(slot)
        tiles.delete(key)
        missing.push(slot)
        create(slot.i, slot.j, distantPavement(slot.i, slot.j, size, p))
      }
    }
    if (missing.length) rested = blockRest(start, performance.now())
    const upgrade = pavementUpgrade(tiles, size, p, wanted.length > 0)
    if (upgrade) {
      const { i, j, ground } = upgrade
      const previous = ground.material.map
      const items = streets.features(i, j).filter((f) => !raisedRoad(f))
      ground.material.map = pavement(i, j, items, condition, false, true)
      addCovers(i, j, ground, upgrade.group)
      upgrade.remote = false
      previous.dispose()
    }
    groundDetails(p, smoothGraphics, winter.value, t)
    slabs(p, smoothGraphics)
    pits(p, smoothGraphics)
    walkLights(p)
    leaves(p, t, smoothGraphics)
    birds(p, t, smoothGraphics)
    gutters(p)
    updateLights(p, tiles, halos)
    if (Math.hypot(lastX - p.x, lastZ - p.z) < 7 && !missing.length && smoothGraphics === lastSmooth) return
    lastSmooth = smoothGraphics
    const treeRange = smoothGraphics ? 53 : 85
    const nearby = []
    for (const [key, slot] of tiles) {
      const r = Math.hypot((slot.i + 0.5) * size - p.x, (slot.j + 0.5) * size - p.z)
      if (r > (compact ? 506 : 572)) {
        dispose(slot)
        tiles.delete(key)
        continue
      }
      const panels = slot.group.userData.panels
      if (panels) {
        const { geometry, count } = panels
        const bounds = geometry.boundingSphere
        const near =
          Math.hypot(p.x - bounds.center.x, p.z - bounds.center.z) <
          bounds.radius + (smoothGraphics ? 82 : 119)
        geometry.setDrawRange(0, near ? geometry.index.count : count)
      }
      for (const cell of slot.group.userData.fittings || []) {
        cell.batch.count = detailCount(cell, p, smoothGraphics)
        cell.batch.visible = cell.batch.count > 0
      }
      if (r < 214)
        for (const t of slot.wood) {
          const d = Math.hypot(t[0] - p.x, t[1] - p.z)
          if (d < treeRange) nearby.push([...t, d, t.card])
        }
    }
    nearby.sort((a, b) => a[4] - b[4])
    selectPlaneDetail(nearby)
    pool(nearby)
    lastX = p.x
    lastZ = p.z
  }
}
