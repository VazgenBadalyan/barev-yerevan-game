import { streetCuts } from './groundMesh.js'
import { sight } from './sightIds.js'
import { retireTiles } from './citySquares.js'
import { onRegion, setCentreBuilder, setSurfaceBuilder, distantFiles } from './cityStream.js'
import { buildPlace } from './buildPlace.js'
import { makeDavtashen } from './davtashenBridge.js'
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
  lightsChanged,
  updateLights,
} from './streetLighting.js'
import { vegetation, treeHeight } from './vegetation.js'
import { pitGround } from './cascadePitPlan.js'
import { refreshLand } from './openLandGround.js'
import { paintSurfaces, keys } from './groundCover.js'
import { groundMaterial, holes, streetSamples } from './groundMaterial.js'
import { noteGrass, turf } from './turf.js'
import { aprons, cornerPath, forecourts, frames, isStreet, joints, lawns, look, narrows, oldLane } from './roadPlan.js'
import { kinds, paintFar, paintPlan, wheelTracks } from './roadPaint.js'
import { dressRoads } from './roadDetail.js'
import { lotLamps, lotPaint, lotStones, lotsOf, lotTrees } from './sightsouthLots.js'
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
import { atTheStart } from './roofRange.js'
import { nextBlocks, blockMargin, blockRest, distantPavement, pavementUpgrade } from './streaming.js'
import { winter } from './season.js'
import { phone, renderer, smoothGraphics, loose, opening, centreFixtures } from './engine.js'
import { prepareViews } from './cityPrep.js'
import { churchPaving } from './pushkinPlan.js'
import { trimCells, detailCount } from './streetDetail.js'
import { teryanPaving } from './teryanPlan.js'
import { signalHeads } from './signalHeads.js'
import { signalPosts, walkPosts, walkSignals } from './walkSignals.js'
import { standing } from './standing.js'
import { carWall } from './carWalls.js'
import { fallenLeaves } from './fallenLeaves.js'
import { pigeons } from './pigeons.js'
import { litterBins } from './litterBins.js'
import { breeze } from './wind.js'
import { clear as clearPosts, firm, plant, stems, stepAside } from './posts.js'
import { bringMade } from './madeThings.js'
import { bring as bringBreakables, drawn as broken, take as takeBreakables, touched, world as crashes } from './breaking.js'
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
import { paving } from './aznavourPlan.js'
import { courtBounds, church } from './cathedralPlan.js'
import { gardenPlanting } from './tamanyanHomes.js'
import { farTrees, forest, looks, treeRange } from './streetTrees.js'
import { hideCard, treeThings } from './fallenTrees.js'
import { canopy } from './cityEars.js'
import { paintWatered } from './watered.js'
import { assign, gardenTrees as fruitTrees, lowPlants, paving as hardGround, wildPlants, streetRows } from './treePlan.js'
import { davtashen } from './davtashenPlan.js'
import { inGorge, raisedRoad, landing, slope as factorySlope } from './gorgePlan.js'
import { touchesReach, dryPieces, inReach } from './hrazdanReach.js'
import { gardenStone } from './shahumyan.js'
import { metroPaving } from './metroFountain.js'
import { libraryId } from './metroCourt.js'
import { cutsAt, paintCuts } from './metroCuts.js'
import { atStation, cinemaPaving, southGround, southLow, squareTrees, stationRings } from './sightsouthGround.js'
import { market } from './vernissagePlan.js'
import { isakovStops } from './noragyughPlan.js'
import { eastGardens } from './norkPlan.js'
import noragyughTrees from './noragyughTrees.json' with { type: 'json' }
import { metronomeId, upperSites, upperPlazas } from './upperPlan.js'
import { court, drawnCourt } from './matenadaranPlan.js'
import { plots } from './baghramyanPlan.js'
import { gardenPaving } from './gardens.js'
import { clearGarden } from './gardenPlan.js'
import { curbDetails } from './curbSites.js'
import { yardLife } from './yardLife.js'
import { yardWalls } from './yardShapes.js'
import { openTrees } from './openLandTrees.js'
import { paintLand } from './openLand.js'
import { landUse, openSurface } from './openLandMap.js'
import { designed as builtByHand } from './yardPlan.js'
import { forgetFurniture, restoreFurniture, kerbside, lampPost, lampRow, lightHeads, poolOf, streetThings, tilePoles, tileWires, visited } from './streetFurniture.js'
import { streetFurniture } from './streetFurnitureDraw.js'
import { openBuzand, buzandTrees, buzandCourt } from './buzandFronts.js'
import { farCity, farGround, tileStands } from './farCity.js'
import { late } from './lateCode.js'
import { steady } from './steady.js'
import { roofFlat, roofMetal } from './farShapes.js'
import { paintWater, waterTime } from './waterCover.js'
import { riverBanks, updateBanks } from './riverBanks.js'
import { homes, character } from './housefronts.js'
import { civicIds, reserve, gardenTrees } from './civicPlan.js'
import { lavash } from './sites.js'
import { insidePolygon } from './streets.js'
import deghatanTrees from './deghatanTrees.json' with { type: 'json' }
import kondGardens from './kondGardens.json' with { type: 'json' }
import { elevation, touchesKond, touchesNoragyugh, touchesNork } from './elevation.js'
import { touchesBrink, drawnRise } from './saryanRise.js'
import { shopBatches } from './storefronts.js'
import { livingStreets } from './living/index.js'
import { paintedWalls } from './murals.js'
import { furnish, isTaken, livingDoors, livingTrees, pavedByHand, paveLiving, shopTaken } from './living/plan.js'
import { yard, inCourt, neighbourCourt, hill, arcadeBlock, onSteps } from './sites.js'
import { winterCity } from './winterCity.js'
import { alley, approaches, forumLamps, lakeLawn, offAlley, parades, wingWalks } from './sightcentreReserve.js'
import { letterBed, letterGround } from './alphabetWallPlan.js'
import { gerdaGround } from './gerdaMemorialPlan.js'
import { avenueCoords, northBuildings } from './northPlan.js'
import { paveNorth, northCrossings } from './northStreet.js'
import { westWing } from './kentronWorksPlan.js'
import { underlay, plaza } from './squareGround.js'
import { facades, centre, plazaPoint, abovyanHeights } from './republicPlan.js'
import * as T from 'three'
import { scene, textures, mat, mesh, std, label, paint, paintNow, camera, V } from './engine.js'
import { streets, east, south, size, inCentre, distance, historic } from './streets.js'
import teryanTrees from './teryanTrees.json' with { type: 'json' }
import { metroTrees } from './metroFronts.js'
import { courtBasin, courtPaving, gorgeTrees, pool } from './dzorapiCourt.js'
import { upperLaneTrees } from './upperLaneFronts.js'
import wineTrees from './wineTrees.json' with { type: 'json' }
import { builder } from './perfBuild.js'
import { perfDraw } from './perfDraw.js'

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
const middleStrip = [{ x: -5964, z: 2779 }, { x: -5898, z: 2877 }, { x: -5820, z: 2993 }]
function trace(c, pts, closed = false) {
  c.beginPath()
  for (const p of pts) c.lineTo(p.x, p.z)
  if (closed) c.closePath()
}
// Same seams across neighbouring tiles. Follow each stretch of the
// mapped road, including its bends. Keep the repairs off the footway.
// The wide footways between family houses are lanes of old asphalt, not squares with slabs.
function villageLane(f) {
  if (f.type !== 'path' || f.w < 6.5) return false
  const sum = [0, 0]
  for (const p of f.pts) landUse(streets, p.x, p.z).forEach((v, k) => k < 2 && (sum[k] += v / f.pts.length))
  return sum[0] > 0.6 && sum[1] < 0.75
}
function laneRepairs(c, pts) {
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
    c.fillStyle = '#68686b'
    c.fillRect(l * 0.21, side * 1.65 - 0.57, l * (0.19 + r * 0.23), 1.057)
    c.fillStyle = '#6a696e'
    c.fillRect(0.9, -2.62, l - 1.64, 0.138)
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
// Beds, car parks and fences come to the picture of the ground when the yards are known.
function plotsOn(ground, plan, remote = false) {
  const { image } = ground.material.map,
    c = image.getContext('2d'),
    scale = image.width / (size + border * 2)
  c.setTransform(scale, 0, 0, scale, (border - plan.i * size) * scale, (border - plan.j * size) * scale)
  paintLand(c, plan, keys, !remote)
  ground.material.map.needsUpdate = true
  // Where the grass of turf.js grows. The picture itself is let go once it is shown.
  if (!remote) noteGrass(ground.material.map, image, border)
}
// Tiles that came into view far away wait here for their kerbs and lines.
const undressed = new Map()
function pavement(i, j, items, remote = false, maskOnly = false) {
  const x = i * size,
    z = j * size
  // A wide zebra at the edge reaches into the next tile, and so does a corner.
  const around = [...new Set([-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => streets.fixtures(i + a, j + b))))]
  const crossings = around.filter((p) => p.kind === 'crossing')
  const special = Math.hypot(x + size / 2 - centre.x, z + size / 2 - centre.z) < 265
  const [lateral, along] = avenueCoords({ x: x + size / 2, z: z + size / 2 })
  const north = Math.abs(lateral) < 148 && along > -155 && along < 654
  const decorative = Math.hypot(x + size / 2 - east + 645, z + size / 2 - south - 1075) < 190
  const station = Math.hypot(x + size / 2 - east + 468, z + size / 2 - south - 3302) < size * 0.72 + 105
  const westSide = touchesKond(x + size / 2, z + size / 2, size / 2)
  const metro = Math.hypot(x + size / 2 + 5913.12, z + size / 2 - 3705.82) < size * 0.71 + 95
  const designed = special || north || station || metro || decorative
  // The streets as kerbs and road paint see them.
  // The lanes that end in a yard of Yeraz are paved like the yard, see yerazPaint.js.
  items = items.filter((f) => !(f.type === 'road' && f.w < 5 && yardLane(f.pts)))
  const roads = items.filter((f) => f.type === 'road').sort((a, b) => a.w - b.w)
  const network = roads.filter(isStreet)
  const joint = joints(network, around.filter((p) => p.kind !== 'crossing')),
    { bends } = joint
  const plan = { streets: network, joint, zebras: crossings, arms: streets.signals.arms.filter((a) => Math.abs(a.x - x - size / 2) < 170 && Math.abs(a.z - z - size / 2) < 170) }
  const lots = lotsOf(streets, i, j)
  const res = remote ? 384 : metro || westSide || station || special || north || decorative ? 1536 : 768
  // Painted here and not when it is first shown: this step may take its time.
  const tex = paintNow(res, res, (c, w, h) => {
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
    c.strokeStyle = keys.yard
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
        trace(c, b.pts, true)
        c.stroke()
      }
    // Beside the large streets of the centre the ground is paved or planted.
    const stones = aprons(network)
    const lay = (list) => {
      for (const { key, pts } of list) {
        trace(c, pts, true)
        c.fillStyle = key
        c.fill()
      }
    }
    lay(stones.filter((q) => q.key === keys.lawn))
    const blocks = items.filter((b) => b.type === 'block')
    c.fillStyle = keys.lawn
    for (const pts of lawns(blocks, network)) {
      trace(c, pts, true)
      c.fill()
    }
    // A strip of concrete keeps the rain away from the foot of a house. The paving of a
    // street comes later and reaches the wall: a grey rim beside the slabs looked torn.
    c.fillStyle = c.strokeStyle = keys.footway
    c.lineWidth = 2.1
    for (const b of blocks) {
      trace(c, b.pts, true)
      c.fill()
      c.stroke()
    }
    lay(stones.filter((q) => q.key !== keys.lawn))
    const shore = () => {
      if (!streets.lake?.length) return
      trace(c, streets.lake, true)
      c.strokeStyle = keys.lawn
      c.lineWidth = 2 * lakeLawn
      c.stroke()
    }
    shore()
    // Footways reach from the kerb to the houses that stand at the street.
    // The special squares and gardens are painted over them further below.
    for (const f of network) {
      const { walk, reach } = look(f)
      if (reach < 2.4) continue
      trace(c, f.pts)
      c.strokeStyle = walk
      c.lineWidth = f.w + 2 * reach
      c.stroke()
    }
    const fronts = forecourts(blocks, network, items.filter((f) => f.type === 'path'))
    stones.push(...fronts)
    lay(fronts)
    c.fillStyle = keys.basalt
    for (const pts of wingWalks) {
      trace(c, pts, true)
      c.fill()
    }
    c.fillStyle = c.strokeStyle = '#b0a292'
    c.save()
    c.translate(yard.origin.x, yard.origin.z)
    c.rotate(yard.angle)
    c.fillRect(160, 9, 96, 110)
    c.restore()
    for (const f of items)
      if (f.type === 'park' && f.w !== 2) {
        trace(c, f.pts, true)
        // Round Republic Square every bed is watered.
        c.fillStyle = special ? keys.lawn : '#6a987b'
        c.fill()
        c.save()
        c.clip()
        shore()
        paintWatered(c, x + size / 2, z + size / 2, size / 2 + border, true)
        c.restore()
      }
    paintWatered(c, x + size / 2, z + size / 2, size / 2 + border, false)
    paintSurfaces(c, items, false)
    // Car parks that the map knows only by their lanes.
    for (const lot of lots)
      if (!lot.mapped) {
        trace(c, lot.pts, true)
        c.fillStyle = keys.lane
        c.fill()
      }
    southGround(c, items, x + size / 2, z + size / 2, size / 2 + border)
    paintYeraz(c, x + size / 2, z + size / 2, size)
    if (x < east + 118 && x + size > east - 9 && z < south - 878 && z + size > south - 1018) {
      // Weeds and soil in the unfinished pit at the top of the Cascade.
      trace(c, pitGround.map(([u, v]) => ({ x: east + u, z: south + v })), true)
      c.fillStyle = keys.yard
      c.fill()
    }
    for (const f of items)
      if (f.type === 'park' && f.w === 2) {
        paintWater(c, f.pts)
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
    for (const [u, v, angle, width, depth] of approaches) {
      c.save()
      c.translate(east + u, south + v)
      c.rotate(angle)
      // The ground before the Matenadaran is grey basalt like its walls.
      c.fillStyle = angle === 0.768 ? keys.basalt : '#c2b5a7'
      c.fillRect(-width / 2, -1, width, depth)
      c.fillStyle = angle === 0.768 ? '#6f6d69' : '#938779'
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
    for (const [x, z, a, w, d] of parades) {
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
    c.fillRect(-alley.half, alley.from, 2 * alley.half, alley.to - alley.from)
    c.fillStyle = '#aca298'
    for (let j = 0; j < 198; j += 4) c.fillRect(-28, j, 56, 0.12)
    c.fillStyle = keys.lawn
    for (const [a, b] of alley.beds)
      for (const s of [-alley.lawn[1], alley.lawn[0]]) c.fillRect(s, a, alley.lawn[1] - alley.lawn[0], b - a)
    c.restore()
    if (yardTrees(x, z) === buzandTrees) buzandCourt(c, east, south)
    // The planting beds sit below the mapped paving and driveways.
    for (const [u, v, h] of yardTrees(x, z)) {
      const a = east + u,
        b = south + v
      if (a < x - border - 3 || a > x + size + border + 3 || b < z - border - 3 || b > z + size + border + 3)
        continue
      // Trodden earth. Any brown would be drawn as paving, see keys in groundCover.js.
      c.beginPath()
      c.ellipse(a, b, h * 0.2, h * 0.15, u * 0.49, 0, 2 * Math.PI)
      c.fillStyle = keys.yard
      c.fill()
    }
    for (const f of items)
      if ((f.type === 'path' && !onPaving(f.pts)) || f.type === 'driveway') {
        // The slabs of the alley below the Cascade are drawn already, its walks have no colour of their own.
        // Nor does a path go down the bank and through the river: there is a footbridge.
        const runs = f.type === 'path' ? offAlley(f.pts).flatMap((run) => dryPieces(run) ?? [run]) : [f.pts]
        if (!runs.length) continue
        // Across the paved squares a path keeps the colour of their stone.
        c.strokeStyle = f.type === 'driveway' ? keys.lane : station || decorative || Math.hypot(x + size / 2 + 6360, z + size / 2 - 3920) < size * 0.71 + 154 ? keys.basalt : north || special ? keys.concrete : designed ? '#c0b5a6' : villageLane(f) ? keys.lane : f.w >= 5 ? keys.concrete : keys.footway
        c.lineWidth = f.w
        for (const run of runs) {
          trace(c, run)
          c.stroke()
        }
      }
    // The pavement before the wall of the Armenian letters.
    c.fillStyle = keys.wave
    c.fill(new Path2D(letterGround))
    c.fillStyle = keys.yard
    c.fill(new Path2D(letterBed))
    // The slabs before the memorial for Gerda.
    c.fillStyle = keys.basalt
    c.fill(new Path2D(gerdaGround))
    // Where a path crosses a pavement it has the same stones.
    for (const key of designed ? [] : new Set(stones.map((q) => q.key))) {
      if (key === keys.lawn) continue
      c.save()
      c.beginPath()
      for (const { key: other, pts } of stones) {
        if (other !== key) continue
        // All corners in the same order, or two pieces would undo each other.
        const area = pts.reduce((sum, p, k) => sum + p.x * pts[(k + 1) % 4].z - pts[(k + 1) % 4].x * p.z, 0)
        for (const [k, p] of (area > 0 ? pts : [...pts].reverse()).entries()) c[k ? 'lineTo' : 'moveTo'](p.x, p.z)
        c.closePath()
      }
      c.clip()
      c.strokeStyle = key
      for (const f of items) {
        if (f.type !== 'path') continue
        c.lineWidth = f.w + 0.1
        for (const run of offAlley(f.pts)) {
          trace(c, run)
          c.stroke()
        }
      }
      c.restore()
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
    if (station) stationRings(c)
    cinemaPaving(c, x + size / 2, z + size / 2, size / 2 + border)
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
      c.fillStyle = keys.tuff
      c.fillRect(-18.67, 11, 37.34, 331)
      c.fillStyle = '#a5a19b'
      for (const u of [-9.68, 0, 9.68]) {
        c.fillRect(u - 2.39, 12, 4.78, 329)
        // Bands of darker stone. A red tone runs out into a smear on the canvas.
        c.fillStyle = '#978d87'
        for (const k of [-1, 1]) c.fillRect(u + k * 2.25, 11, 0.18, 330)
        c.fillStyle = '#a5a19b'
      }
      for (const z of [39, 80.5, 119, 153, 191, 218.5, 248.5, 267.5, 297.5, 325]) {
        c.fillRect(-28, z - 1.64, 52, 3.28)
        c.fillStyle = '#978d87'
        for (const side of [-1, 1]) c.fillRect(-18.67, z + side * 1.716, 37.34, 0.292)
        c.fillStyle = '#a5a19b'
      }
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
    paveLiving(c)
    // Footways first, then the rounded corners, then the asphalt. Yard drives
    // have no footway, they lie in the bare ground.
    for (const f of roads) {
      const own = oldLane(f),
        square = f.en === 'Republic Square'
      if (!own && !square && !isStreet(f)) continue
      trace(c, f.pts)
      // Kond, Rustaveli and Noragyugh have no footway: trodden earth at the walls.
      c.strokeStyle = square ? '#b8afa7' : !own ? look(f).walk : f.en === 'Simeon Yerevantsi Street' ? '#b2a392' : keys.yard
      c.lineWidth = f.w + 4.6
      c.stroke()
    }
    for (const q of bends) {
      c.beginPath()
      for (const p of [q.corner, q.from, q.o, q.to]) c.lineTo(p.x, p.z)
      c.closePath()
      c.fillStyle = look(q.a.f).walk
      c.fill()
    }
    // One lawn from kerb to kerb between the two roads of Sayat-Nova Avenue, from the
    // Opera to Teryan Street (Commons, Sayat Nova Avenue (Yerevan) 14, 2019).
    trace(c, middleStrip)
    c.strokeStyle = keys.lawn
    c.lineWidth = 8.4
    c.stroke()
    for (const q of bends) {
      cornerPath(c, q)
      c.fillStyle = look(q.a.f.w > q.b.f.w ? q.a.f : q.b.f).road
      c.fill()
    }
    for (const f of roads) {
      trace(c, f.pts)
      if (oldLane(f)) {
        // The others are old asphalt from wall to wall (Commons, Kond in Yerevan 1 to 4).
        const lane = f.en === 'Simeon Yerevantsi Street'
        for (const [offset, tint] of lane ? [[0.53, '#a59986'], [0.2, '#73675b'], [0, '#77777a']] : [[1.1, keys.lane]]) {
          c.lineWidth = (lane ? f.w - 1.25 : f.w) + offset
          c.strokeStyle = tint
          c.stroke()
        }
        continue
      }
      c.lineWidth = f.w
      c.strokeStyle = isStreet(f) || f.en === 'Republic Square' ? look(f).road : keys.lane
      c.stroke()
    }
    for (const { f, pts } of narrows(network)) {
      trace(c, pts, true)
      c.fillStyle = look(f).road
      c.fill()
    }
    if (!remote) wheelTracks(c, network, joint, plan.arms)
    // Islands between the rows of a car park, with grass or bare earth.
    for (const lot of lots)
      for (const q of lot.islands) {
        c.save()
        c.translate(q.x, q.z)
        c.rotate(Math.atan2(lot.nz, lot.nx))
        c.fillStyle = lot.grey < 0.5 && q.strip ? keys.lawn : keys.yard
        c.fillRect(-q.hu, -q.hv, 2 * q.hu, 2 * q.hv)
        c.restore()
      }
    paintPushkinCourt(c, x + size / 2, z + size / 2, size / 2 + border)
    paintAramCourts(c, x + size / 2, z + size / 2, size / 2 + border)
    c.lineCap = 'butt'
    for (const f of items) if (f.type === 'road' && f.en === 'Simeon Yerevantsi Street') laneRepairs(c, f.pts)
    // Close by the lines are a mesh of their own, see roadDetail.js.
    if (remote) paintFar(c, paintPlan({ ...plan, box: { x: x - border, z: z - border, size: size + 2 * border } }).shapes.concat(lotPaint(streets, i, j, kinds.white)))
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
    paintCuts(c, x + size / 2, z + size / 2, size * 0.71 + border)
    if (courtBounds(x + size / 2, z + size / 2, size / 2)) {
      c.save()
      c.translate(church.origin.x, church.origin.z)
      c.rotate(church.angle)
      // Grey basalt round the church, asphalt ramps beside the steps.
      c.fillStyle = keys.basalt
      c.fillRect(-40, -108, 80, 136.2)
      c.fillRect(-9.11, 28.1, 18.22, 147.86)
      // The wide paved place at its foot, up to the pavement of the avenue.
      c.fillRect(-15, 175.8, 30, 21)
      c.fillStyle = '#8a867f'
      for (const [u, v, w, d] of [[-33, -101, 66, 0.5], [-33, 24, 66, 0.5], [-33, -101, 0.5, 125.5], [32.5, -101, 0.5, 125.5]]) c.fillRect(u, v, w, d)
      for (const k of [-1, 1]) {
        c.fillStyle = keys.lane
        c.fillRect(k * 7.2 - 1.55, 28.15, 3.1, 147.86)
        c.fillStyle = keys.lawn
        c.fillRect(k * 11.26 - 1.9, 28.15, 3.8, 146)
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
      // Churches are drawn simpler than their outline on the map. A shade along
      // that outline would lie beside the walls.
      if (b.type === 'block' && !(b.profile?.use === 'church' && b.pts.length > 12)) {
        const q = b.profile?.prospect
        if (q?.arch) paveArch(c, q)
        trace(c, b.pts, true)
        for (const [width, tint] of [
          // Neutral, or the shade would turn asphalt into paving. In many small steps,
          // or one sees where each of them ends.
          [4.6, '#1618200c'],
          [3.6, '#1618200e'],
          [2.6, '#16182010'],
          [1.8, '#16182014'],
          [1.15, '#1214181b'],
          [0.62, '#10121822'],
          [0.31, '#10121828'],
        ]) {
          c.strokeStyle = tint
          c.lineWidth = width
          c.stroke()
        }
      }
  })
  const dress = (ground, trees) => {
    ground.material.userData.street.lay(frames(x - border, z - border, size + 2 * border, roads))
    dressRoads(ground, {
      ...plan, x, z, size, network,
      more: lots.length && { shapes: lotPaint(streets, i, j, kinds.white), stones: lotStones(streets, i, j) },
      cuts: ground.geometry.parameters.widthSegments,
      others: items.filter((f) => (f.type === 'road' && !isStreet(f) && f.en !== 'Republic Square') || f.type === 'driveway' || f.type === 'path'),
    }, trees)
  }
  if (maskOnly) {
    const tile = undressed.get(i * 2000 + j)
    undressed.delete(i * 2000 + j)
    if (tile) dress(tile.ground, tile.trees)
    return tex
  }
  const m = groundMaterial(tex, {
    x: x - border,
    z: z - border,
    span: size + 2 * border,
    designed,
    metro: cutsAt(x + size / 2, z + size / 2, size * 0.71),
  })
  const byCourt =
    Math.abs(x + size / 2 - court.origin.x) < size / 2 + 46 &&
    Math.abs(z + size / 2 - court.origin.z) < size / 2 + 46
  const cuts = courtBounds(x + size / 2, z + size / 2, size / 2) || touchesBrink(x + size / 2, z + size / 2, size / 2)
    ? 96
    : inGorge(x + size / 2, z + size / 2, size / 2)
      ? 72
      : byCourt
        ? 144
        : z < 2820 ||
            touchesReach(x + size / 2, z + size / 2, size / 2) ||
            nearHill(x + size / 2, z + size / 2, size / 2) ||
            touchesNork(x + size / 2, z + size / 2, size / 2) ||
            touchesNoragyugh(x + size / 2, z + size / 2, size / 2) ||
            touchesKond(x + size / 2, z + size / 2, size / 2)
          ? 48
          : streetCuts(x, z, size, elevation)
  const geo = new T.PlaneGeometry(size, size, cuts, cuts)
  if (cuts > 1) {
    const pos = geo.attributes.position
    for (let n = 0; n < pos.count; n++) {
      const u = x + size / 2 + pos.getX(n),
        v = z + size / 2 - pos.getY(n)
      const h = drawnRise(u, v, drawnCourt(u, v, elevation))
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
  const plane = new T.Mesh(geo, m)
  plane.position.set(x + size / 2, -0.012, z + size / 2)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  // The trees of the tile are planted later. create() calls this with them.
  plane.userData.dress = (trees) => {
    if (!remote) return dress(plane, trees)
    undressed.set(i * 2000 + j, { ground: plane, trees })
    geo.addEventListener('dispose', () => undressed.delete(i * 2000 + j))
  }
  return plane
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
export function roofMaterial(map) {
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
  return roofMaterial(map)
}
// Buildings that have a model of their own in another file.
// House by house, so that no single frame has to wait for a whole block.
function* shell(items, material, roofs, group) {
  const walls = [],
    uv = [],
    styles = [],
    colors = [],
    tops = [],
    roofUV = [],
    roofRGB = [],
    roofTint = new T.Color(),
    trim = []
  const fronts = homes(group, trim)
  for (const original of items) {
    yield
    const b = original.upperWing
      ? {
          ...original,
          h: original.upperWing.base,
          profile: { ...original.profile, floors: original.upperWing.floors ?? 5 },
        }
      : original.watch
        ? { ...original, h: 10.6 }
        : original
    const { id, h, pts } = b
    if (sight(b)) continue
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
    const style = id % 4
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

    const tint = 0.74 + random(id) * 0.38
    const levels = Math.max(1, Math.round(h / 3.45))
    const shape = pts.map((p) => new T.Vector2(p.x, p.z))
    const holes = b.courts?.map((c) => c.pts.map((p) => new T.Vector2(p.x, p.z))) ?? []
    const triangles = T.ShapeUtils.triangulateShape(shape, holes)
    const deck = b.courts ? pts.concat(...b.courts.map((c) => c.pts)) : pts
    if (design && b.courts) fronts.court(b, design, topY)
    // The empty shell near Koghbatsi has no continuous roof deck.
    const open = design && openBuzand(id)
    if (design && !open && !shadeId(id) && id !== kitchen && id !== dining && id !== 612348940) fronts.roofline(b, design, topY, triangles)
    if (fronts && b.footway) fronts.interior(b, design ?? character(b))
    const palette =
      b.profile?.roof === 'flat' || h > 20 || b.profile?.use === 'commercial' ? roofFlat : roofMetal
    roofTint.setHex(
      b.roofSurvey?.[1] ??
        b.earlierRoof?.[1] ??
        (b.upperWing?.towers ? b.upperWing.tint : b.profile?.roofColor) ??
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
    // Use the same span for the roof, the underside seen from the
    // service lane and the overhead camera collision. Only the mouths
    // need an end face. The other edges touch the surveyed walls.
    if (b.overRoad) {
      const { pts: span, ceiling, top } = b.overRoad
      const faces = T.ShapeUtils.triangulateShape(span.map(p => new T.Vector2(p.x, p.z)), [])
      for (const face of faces) for (const y of [top, ceiling]) {
        for (const i of y === top ? face : [...face].reverse()) {
          const { x, z } = span[i]
          tops.push(x, y, z)
          roofUV.push((x - span[0].x) / 7, (z - span[0].z) / 9)
          roofRGB.push(roofTint.r, roofTint.g, roofTint.b)
        }
      }
      for (const k of span.length === 4 ? [1, 3] : [span.length - 1]) {
        const a = span[k], d = span[(k + 1) % span.length]
        for (const [p, y] of [[a, ceiling], [d, ceiling], [d, top], [a, ceiling], [d, top], [a, top]]) {
          walls.push(p.x, y, p.z)
          uv.push(p === a ? 0 : distance(a, d) / 16, y === top ? levels : 1)
          styles.push((style % 2) * 0.5, style < 2 ? 0.5 : 0)
          colors.push(0.78, 0.68, 0.61)
        }
      }
    }
    if (b.upperWing) for (const part of b.upperWing.towers ?? [b.upperWing]) {
      roofTint.setHex(part.tint)
      const high = part.pts,
        peak = topY + (part.height ?? original.h) - h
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
            uv.push(p === a ? 0 : distance(a, d) / 16, y === topY ? 0 : 4)
            styles.push((style % 2) * 0.5, style < 2 ? 0.5 : 0)
            colors.push(0.823, 0.665, 0.485)
          }
        }
      }
    }
    for (let j = -1; j < (!design && b.courts ? b.courts.length : 0); j++) {
      const ring = j < 0 ? pts : b.courts[j].pts
      for (let k = 0; k < ring.length; k++) {
        const a = ring[k],
          d = ring[(k + 1) % ring.length],
          l = distance(a, d)
        if (l < 0.05) continue
        // A living street draws this wall itself.
        if (j < 0 && isTaken(b, k)) continue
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
        if (l > 3) {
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
    building.castShadow = building.receiveShadow = true
    group.add(building)
  }
  fronts?.finish()
  if (!trim.length) return
  const cells = (group.userData.fittings = [])
  for (const { x, z, tiers } of trimCells(trim)) {
    const rows = tiers[0].concat(tiers[1], tiers[2])
    const batch = boxes(group, rows, true)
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
function boxes(group, list, absolute = false, material = mat.plain) {
  if (!list.length) return
  const batch = new T.InstancedMesh(reusableBox, material, list.length)
  const t = new T.Object3D(),
    color = new T.Color()
  for (let k = 0; k < list.length; k++) {
    const [x, y, z, w, h, d, angle, rgb, roll = 0, of] = list[k]
    t.position.set(x, absolute ? y : y + elevation(x, z), z)
    t.scale.set(w, h, d)
    t.rotation.set(0, angle, roll, 'YXZ')
    t.updateMatrix()
    batch.setMatrixAt(k, t.matrix)
    batch.setColorAt(k, color.setHex(rgb))
    // A thing that a car can knock over knows its boxes, see breaking.js.
    if (!of) continue
    const last = of.parts.at(-1)
    if (last?.batch === batch && last.from + last.count === k) last.count++
    else of.parts.push({ batch, from: k, count: 1 })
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

// Squares, courtyards, pitches and gardens that are furnished by hand elsewhere.
function openSite(x, z) {
  const [u, v] = plazaPoint({ x, z }),
    [cross, along] = avenueCoords({ x, z })
  if ((Math.abs(u) < 121 && v < 77 && v > -151) || (Math.abs(cross) < 15 && along > 0 && along < 549)) return false
  if (reserve(x - east, z - south) || clearGarden(x - east, z - south) || clearCampus(x - east, z - south)) return false
  return !(onSteps(x, z) || inCourt({ x, z }) || neighbourCourt({ x, z }) || nearFlight(x, z) || byPitch(x, z, 1.2) || sportsGround(x, z, 1.322))
}
const forGrass = (x, z) => openSite(x, z) && !pavedByHand(x, z)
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
  const paved = items.filter((f) => f.type === 'surface' && f.kind !== 'campus' && !openSurface(f))
  for (const lot of lotsOf(streets, i, j)) if (!lot.mapped) paved.push(lot)
  // Electric poles stand first, the planting keeps its distance from them.
  const mapped = []
  for (const post of tilePoles(items, owns)) {
    if (!openSite(post.x, post.z)) continue
    poles.push({ x: post.x, z: post.z, post })
    positions.push(post)
  }
  // Lamps with two arms on the islands of the car parks.
  for (const p of lotLamps(streets, i, j)) {
    if (!openSite(p.x, p.z) || poles.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 12)) continue
    const post = { kind: 'double', street: '', along: 0, ...p }
    poles.push({ x: p.x, z: p.z, post })
    positions.push(post)
  }
  for (const post of forumLamps) {
    if (!owns(post.x, post.z)) continue
    poles.push({ x: post.x, z: post.z, post })
    positions.push(post)
  }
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
    // The course of this river is an estimate, some surveyed trees would stand in it.
    if (byPitch(x, z, 1.2) || sportsGround(x, z, 1.322) || inReach(x, z, 0.8)) return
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
      // The map has some lamps twice, a metre apart.
      const post = !poles.some((p) => Math.hypot(p.x - x, p.z - z) < 6) && lampPost(x, z, record)
      if (post) poles.push({ x, z, post })
    } else treesHere.push([x, z, h, kind])
  }
  for (const q of recorded) {
    if (q.shelter) continue
    if (q.kind === 'tree' || q.kind === 'street_lamp') {
      let { x, z } = q.kind === 'street_lamp' ? kerbside(q.x, q.z) : q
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
        q.kind === 'street_lamp' ? -1 : 1,
        q.garden ? 'garden' : q.value ? 'measured' : 'mapped',
      )
    } else if (q.kind !== 'crossing' && !reserve(q.x - east, q.z - south)) {
      const [x, z] = plazaPoint(q),
        [u, v] = avenueCoords(q)
      if ((Math.abs(x) < 121 && z < 77 && z > -151) || (Math.abs(u) < 15 && v > 0 && v < 549)) continue
      if (!onSteps(q.x, q.z) && !inCourt(q) && !neighbourCourt(q)) mapped.push(q)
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
        place(p.x, p.z, 8 + random(p.x) * 7, 1, 'park')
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
    }
    // Only the lamps. The rows of trees follow when all other plants are known.
    for (const [x, z, dx, dz] of lampRow(item))
      if (
        owns(x, z) &&
        !poles.some((p) => Math.hypot(p.x - x, p.z - z) < 11) &&
        !crossings.some((c) => Math.hypot(c.x - x, c.z - z) < 20 && Math.abs((x - c.x) * dx + (z - c.z) * dz) < 2.8)
      )
        place(x, z, 0, -1)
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
    place(x, z, height, bank && random(hash + 0.5) < 0.48 ? 2 : 1, park ? 'park' : 'infill')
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
  for (const [x, z, h, kind] of lotTrees(streets, i, j).concat(squareTrees.filter(([x, z]) => owns(x, z))))
    if ((openSite(x, z) || atStation(x, z)) && !treesHere.some(([a, b]) => Math.hypot(a - x, b - z) < 3) && !poles.some((p) => Math.hypot(p.x - x, p.z - z) < 1.6)) treesHere.push([x, z, h, kind])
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
  // Rows along the streets, and fruit behind the walls of private houses. Not in
  // front of the sights. Before a house that was rebuilt from photos the street trees
  // stay, but not those behind the pavement and no bushes.
  const shown = (x, z, row = false) =>
    items.some((b) => b.type === 'block' && b.pts.some((p, k) => {
      if (!b.custom && (row || !isTaken(b, k))) return false
      const q = b.pts[(k + 1) % b.pts.length],
        dx = q.x - p.x,
        dz = q.z - p.z,
        t = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1),
        u = Math.max(0, Math.min(1, t))
      return (b.custom || t === u) && Math.hypot(x - p.x - u * dx, z - p.z - u * dz) < (b.custom ? 15 : 9)
    }))
  const byHand = livingTrees(i * 2000 + j)
  const wild = openTrees(streets, i, j, items, { hard: hardGround(streets, i, j, items), free: (x, z) => !builtByHand(x, z) && !visited(x, z, 2.5) })
  for (const [source, gap, list] of [['row', 5.2, streetRows(streets, i, j, items)], ['garden', 3, fruitTrees(streets, i, j, items)], ['garden', 3.4, wild]])
    for (const t of list) {
      const [x, z] = t
      if (treesHere.some(([a, b]) => Math.hypot(a - x, b - z) < gap) || poles.some((p) => Math.hypot(p.x - x, p.z - z) < 1.9) || !openSite(x, z) || shown(x, z, source === 'row')) continue
      if (byHand.some(([a, b]) => Math.hypot(a - x, b - z) < gap)) continue
      const n = treesHere.length
      place(x, z, t[2], t[3], source)
      if (treesHere.length > n && t.ground) Object.assign(treesHere[n], { ground: t.ground, stretch: t.stretch, wild: t.wild })
    }
  furnish(i, j, treesHere, lamps, poles)
  firdusDetail(lamps, treesHere, poles, owns)
  sarmenKerb(lamps, poles, owns)
  eminKerb(lamps, owns)
  const masts = signalHeads(group, lamps, owns)
  signalPosts(lamps, owns)
  // The strips that the rebuilt streets clear stay clear of the new things too.
  const swept = (x, z) => {
    const probe = [[x, 0, z, 0, 0]]
    furnish(i, j, [], probe, [])
    return probe[0]?.[0] !== x
  }
  // Species by place, then the hedges and bushes between the trees.
  assign(treesHere, streets, items)
  stepAside(treesHere, {
    net: streets, items,
    free: (x, z, r, tree) => !streets.solid(x, z) && !streets.contact(x, z, r + 0.15, 0, false, true) && !visited(x, z, 1.2) &&
      !treesHere.some((q) => q !== tree && Math.hypot(q[0] - x, q[1] - z) < 1.4) && !poles.some((q) => Math.hypot(q.x - x, q.z - z) < 0.8),
  })
  treesHere.low = lowPlants(streets, i, j, items, { entries, taken: isTaken, trees: treesHere }).concat(wildPlants(streets, i, j, items, { entries, trees: treesHere })).filter(([x, z]) => openSite(x, z) && !swept(x, z) && !shown(x, z)).concat(southLow.filter(([x, z]) => owns(x, z)))
  treeThings(treesHere, looks, farTrees(group, treesHere.concat(treesHere.low)))
  const posts = poles.flatMap((p) => p.post ?? [])
  const things = streetThings({
    i, j, items, crossings, entries: entries.concat(livingDoors(i * 2000 + j)), owns, posts: poles, trees: treesHere, boxes: lamps, recorded: mapped, shopTaken,
    free: (x, z, known) => (known || openSite(x, z)) && !swept(x, z),
  })
  // Bins where people sit and wait, when none stands near. Last, so that trees, poles,
  // doors and crossings keep their room.
  const litter = litterBins(lamps, streets, i, j, (x, z) => {
    const [cross, along] = avenueCoords({ x, z }), [u, v] = plazaPoint({ x, z })
    return treesHere.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.2) ||
      things.some((q) => Math.hypot(q.x - x, q.z - z) < (q.kind === 'bin' || q.kind === 'binSteel' ? 14 : 1.1)) ||
      poles.some((q) => Math.hypot(q.x - x, q.z - z) < 0.7) ||
      crossings.some((q) => Math.hypot(q.x - x, q.z - z) < q.value * 0.05 + 2.4) ||
      entries.some((q) => Math.hypot(q.x - x, q.z - z) < 2.2) ||
      reserve(x - east, z - south) || onSteps(x, z) || inCourt({ x, z }) || neighbourCourt({ x, z }) ||
      (Math.abs(cross) < 15 && along > 0 && along < 549) || (Math.abs(u) < 121 && v < 77 && v > -151)
  })
  boxes(group, lamps)
  const wires = tileWires(items, posts, owns, (x, z) => openSite(x, z) && !swept(x, z))
  const heads = lampHeads(lamps, elevation).concat(lightHeads(posts), poles.flatMap((p) => p.bright ?? []))
  // What the player cannot walk or drive through.
  const solid = stems(treesHere, poles.concat(masts, walkPosts(owns)))
  const planted = firm(solid, { net: streets, items, entries, open: (x, z) => !visited(x, z, 1.2) }).map(([x, z, r, what, cars]) => [x, z, r, elevation(x, z), what.thing ?? what, cars])
  // The single lights at small crossings stop only cars.
  for (const q of things) if (q.kind === 'signal') planted.push([q.x, q.z, 0.1, q.y, q, true])
  plant(i * 2000 + j, planted)
  // What a car can knock over. A pole that stops nobody cannot fall either.
  bringBreakables(i * 2000 + j, planted.flatMap((q) => (q[4].kind && q[4].kind !== 'signal' ? q[4] : [])).concat(things, litter))
  // From here on a pole stands for its pool of light, which lies below the lamp.
  for (const p of poles) if (p.post) Object.assign(p, poolOf(p.post))
  for (const b of items) if (b.curb?.lit) {
    const { x, z } = b.curb.site.origin
    if (owns(x,z)) {
      poles.push({ x, z })
      heads.push([x, b.curb.level + 2.62, z])
    }
  }
  return { wood: treesHere, heads, things: posts.concat(things), wires }
}
const centreCode = late(() => import('./centrePlaces.js'))
// pace(part): lets the page breathe, and says how much of the centre stands.
export async function centreWorld(pace) {
  const northBridge = makeDavtashen(buildPlace)
  const idle=()=>{}
  let landmarks={underground:idle, updatePlanters:idle, updateDining:idle, updatePlaces:idle,
    water:idle, lake:idle, lights:idle, details:idle}
  if (streets.cues?.water) landmarks = await (await steady(centreCode)).buildCentre(pace)
  const newYear = winterCity()
  const material = facadeMaterial(),
    roofs = roofCover()
  await pace(0.98)
  const updateLiving = await livingStreets()
  const updateMurals = paintedWalls()
  const retail = shopBatches()
  const halos = streetHalos(scene)
  const updateFurniture = streetFurniture(scene)
  crashes.lights = lightsChanged
  // How far away blocks still stand in full detail. The far city is behind them. All that
  // Safari sends to the graphics chip counts as memory of the page, and the detailed walls
  // are most of it, so a phone changes over to the plain houses a little sooner.
  const blocksTo = phone ? 330 : 432
  const tiles = new Map(),
    woods = forest(),
    walkLights = walkSignals(scene),
    leaves = fallenLeaves(scene, tiles),
    grass = turf(scene, tiles, border, holes('court')),
    birds = pigeons(scene, tiles)
  // Leave the phone's staged startup and its recovery policy alone.
  const prepareBirds = !phone && renderer.extensions.has('KHR_parallel_shader_compile')
    ? bird => prepareViews(renderer, scene, camera, [bird], scene.children.find(q => q.camera && q.getRenderTarget))
    : undefined
  // Houses that are drawn as the map says hide what is behind them.
  const perf = perfDraw(
    (b) =>
      b.profile &&
      !b.custom &&
      !b.curb &&
      !b.footway &&
      !b.yardUse?.pavilion &&
      !civicIds.has(b.id) &&
      !shadeId(b.id) &&
      !openBuzand(b.id) &&
      ![westWing, libraryId, metronomeId, observatoryID, arcadeBlock, kitchen, dining, 32804175, 612348940, 446861635, 1267677, 15806889].includes(b.id),
    tiles,
  )
  let firstSquare = !new URLSearchParams(location.search).get('start')
  let lastTrees = 0,
    lastSmooth = smoothGraphics,
    lastX = Infinity,
    lastZ = Infinity,
    rested = 0
  // Tiles whose roofs came with the game, and tiles that could not wait for theirs.
  const roofsHere = (m) =>
    atTheStart((m.i + 0.5) * size - east, (m.j + 0.5) * size - south, size * Math.SQRT1_2)
  const plain = new Set()
  // Ground with a hole of the metro has graphics programs of its own. They are made on the
  // side before the block is shown, or the picture would stand still for them. Whoever needs
  // the block at once runs through this without waiting.
  const cutKinds = new Set()
  function* prepared(i, j, ground) {
    const kind = cutsAt((i + 0.5) * size, (j + 0.5) * size, size * 0.71)
    if (!kind || cutKinds.has(kind) || !opening.open || renderer.getContext().isContextLost()) return
    cutKinds.add(kind)
    // Its kerbs and its paint come only when somebody is close.
    const list = [ground, ...streetSamples(ground)]
    prepareViews(renderer, scene, camera, list)
    const coming = () => list.some((q) => renderer.properties.get(q.material).currentProgram?.isReady() === false)
    for (let n = 0; n < 60 && coming(); n++) yield
  }
  // A block takes about as long to build as a frame has room for. Those further
  // away are built in steps, and stand in the city when the last one is done.
  function* building(i, j, remote) {
    const group = new T.Group()
    const items = streets.features(i, j)
    const ground = pavement(
      i,
      j,
      items.filter((f) => !raisedRoad(f)),
      remote,
    )
    group.add(ground)
    // A region swap can interrupt either yield. The texture also owns a
    // canvas on the shelf, even if this group never reached the scene.
    let buildings, complete = false
    try {
      // The plain ground of the far city below it goes away in the same frame.
      ground.userData.atOnce = true
      yield
      yield* prepared(i, j, ground)
      buildings = items.filter(
        (b) =>
          b.type === 'block' &&
          !b.custom &&
          Math.floor(b.pts[0].x / size) === i &&
          Math.floor(b.pts[0].z / size) === j,
      )
      yield* shell(buildings, material, roofs, group)
      yield
      complete = true
    } finally {
      if (!complete) releaseGraphics(group, ground)
    }
    retail(i, j, group)
    const lamps = []
    const { wood, heads, things, wires } = treesAndLights(i, j, group, lamps)
    const boxes = (group.userData.boxes ?? []).flat()
    delete group.userData.boxes
    ground.userData.dress(wood)
    const rocks = riverBanks(group, items, i, j, streets)
    const { plan } = yardLife(i, j, group, wood, lamps.concat(things))
    // Trunks and lamp posts stop people too, so they are in posts.js.
    carWall.bring(i * 2000 + j, standing(boxes, elevation).concat(yardWalls(plan), rocks))
    plotsOn(ground, plan, remote)
    // The weeds along the fences, only for the trees and bushes close by.
    wood.low.push(...plan.plants ?? [])
    lightsChanged()
    scene.add(group)
    const occluders = perf.outlines?.(buildings, i * 2000 + j)
    tiles.set(i * 2000 + j, { i, j, group, wood, ground, lamps, heads, things, wires, remote, plan, occluders })
    perf.changed()
    tileStands(i, j, true)
  }
  canopy.tiles = tiles
  let create
  onRegion(net => {
    refreshLand(net)
    // A half-built tile belongs to the graph on which it was started.
    create?.cancel()
    create = builder(({ i, j, remote }) => building(i, j, remote))
    if (net.resident) retireTiles(tiles, size, net.resident, dispose)
    restoreFurniture(net)
    perf.changed()
    lastX = Infinity
  })
  setSurfaceBuilder(p=>{
    const missing=nextBlocks(p.x,p.z,size,tiles,0,0,252,true)
    for(const m of missing) if(m.urgent && streets.resident((m.i+.5)*size,(m.j+.5)*size))
      create({ i: m.i, j: m.j, remote: false }, true)
  }, updateLiving.prepare, () => {
    renderer.domElement.removeEventListener('webglcontextrestored', restoreTiles)
    create?.cancel()
    // Leave meshes attached for letCityGo's shared-resource walk. Remove
    // registrations before car walls and the street network go away.
    for (const slot of tiles.values()) unregister(slot)
    tiles.clear()
    updateLiving.retire?.()
    farHouses.dispose()
    updateGround.dispose()
  })
  function unregister(slot) {
    plain.delete(slot.i * 2000 + slot.j)
    forgetFurniture(slot.i * 2000 + slot.j)
    carWall.take(slot.i * 2000 + slot.j)
    lightsChanged()
    perf.changed()
    tileStands(slot.i, slot.j, false)
    clearPosts(slot.i * 2000 + slot.j)
    takeBreakables(slot.i * 2000 + slot.j)
  }
  function dispose(slot) {
    unregister(slot)
    scene.remove(slot.group)
    releaseGraphics(slot.group, slot.ground)
  }
  function releaseGraphics(group, ground) {
    for (const obj of group.children) {
      if (obj.isInstancedMesh) obj.dispose()
      else obj.geometry.dispose()
    }
    ground.material.map.dispose()
    ground.material.dispose()
  }
  // Trees at the sights belong to no block. They stand from when their place is built.
  let groves = 0
  function plantSights() {
    const come = woods.arrivals()
    if (!come.length) return
    const blocks = new Map()
    for (const t of come) {
      if (!t.thing || !inCentre(t[0], t[1])) continue
      const key = Math.floor(t[0] / size) + ' ' + Math.floor(t[1] / size)
      if (blocks.has(key)) blocks.get(key).push(t)
      else blocks.set(key, [t])
    }
    for (const [key, list] of blocks) {
      const rows = firm(stems(list, []), { net: streets, items: streets.features(...key.split(' ').map(Number)), open: (x, z) => !visited(x, z, 1.2) })
      if (!rows.length) continue
      const name = 'sights ' + ++groves
      plant(name, rows.map(([x, z, r, { thing }, cars]) => [x, z, r, thing.y, thing, cars]))
      bringBreakables(name, rows.map(([, , , { thing }]) => thing))
      for (const [, , , { thing }] of rows) streets.claim(thing, 0.42, 0.42)
    }
  }
  // The walls of a block are only kept by the graphics card (stonework.js). When it
  // has lost them, the blocks are built again, those close by before the next picture.
  function restoreTiles() {
    for (const slot of tiles.values()) dispose(slot)
    tiles.clear()
    lastX = Infinity
    firstSquare = true
  }
  renderer.domElement.addEventListener('webglcontextrestored', restoreTiles)
  let { underground, updatePlanters, updateDining, updatePlaces, lakeSurface, water, lake, lights, details } = landmarks
  if(!streets.cues?.water) {
    let making
    async function build({buildCentre}, advance) {
      let last=performance.now()
      const built=await buildCentre(async ()=>{
        if(performance.now()-last<4)return
        await new Promise(requestAnimationFrame)
        last=performance.now()
      }, centreFixtures(advance))
      ;({ underground, updatePlanters, updateDining, updatePlaces, lakeSurface, water, lake, lights, details } = built)
      setCentreBuilder(null)
    }
    setCentreBuilder({
      load: () => steady(centreCode),
      build: (module, advance) => making ??= build(module, advance).catch(error => { making = null; throw error }),
    })
  }
  const updateGround = farGround(distantFiles),
    farHouses = farCity(distantFiles)
  return (p, t, busyStreet = false) => {
    const began = performance.now()
    breeze.value = t
    northBridge(p, t)
    updateLiving(p, tiles)
    updateMurals(p)
    underground(p, t)
    updatePlanters(p)
    updateDining(p, t)
    updatePlaces(p, t, lakeSurface)
    water(p, t)
    lake(p, t)
    newYear(p, t, tiles, retail.shops)
    const nearbySquare = distance(p, centre) < 430
    lights(t, p, nearbySquare)
    if (nearbySquare) details(t)
    const active = inCentre(p.x, p.z)
    halos.visible = active
    updateGround(p, active)
    // Phones see that far only from the terraces above the city.
    const wideView = active && camera.far > 900
    farHouses.update(p, wideView)
    waterTime.value = t
    updateBanks(p)
    woods.update(p, t, active && streets, forGrass)
    plantSights()
    if (loose.length) bringMade(loose, { bring: bringBreakables, claim: streets.claim })
    if (!active && !tiles.size) {
      if (Math.hypot(lastX - p.x, lastZ - p.z) >= 7) {
        lastX = p.x
        lastZ = p.z
        woods.fill([], p)
      }
      return
    }
    if (!active) {
      for (const slot of tiles.values()) dispose(slot)
      tiles.clear()
      woods.fill([], p)
      updateFurniture(p, tiles, smoothGraphics)
      walkLights(null)
      leaves(null, t)
      grass(null, smoothGraphics, t)
      birds(null, t)
      lastX = Infinity
      return
    }
    for (const slot of tiles.values()) slot.group.userData.signals?.()
    const view = camera.matrixWorld.elements
    const wanted = nextBlocks(p.x, p.z, size, tiles, -view[8], -view[10], blocksTo, firstSquare,
      (m) => (!streets.awaited || m.urgent || roofsHere(m)) &&
        (!streets.resident || streets.resident((m.i+.5)*size,(m.j+.5)*size)) &&
        (m.urgent || updateLiving.ready(m.i*2000+m.j)),
    )
    // The ground nearby cannot wait. Blocks further away take turns with the
    // game, so a slower computer gets a few smooth frames after each of them.
    const prime = firstSquare
    const missing = prime || wanted[0]?.urgent || performance.now() >= rested ? wanted : []
    firstSquare = false
    // Nor do they come on top of other work in the same frame.
    const start = performance.now(),
      full = start - began > 5
    const pausedBlock = busyStreet && !prime && !full &&
      create.defer(missing[0], ({ i, j }) => distantPavement(i, j, size, p))
    let done = false
    const build = ({ i, j }, whole) => {
      if (!streets.roofed && !roofsHere({ i, j })) plain.add(i * 2000 + j)
      done = create({ i, j, remote: distantPavement(i, j, size, p) }, whole) || done
      rested = blockRest(start, performance.now())
    }
    for (const m of missing) {
      const whole = m.urgent || prime
      if (whole || (!full && !pausedBlock)) build(m, whole)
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
        build(slot, true)
      }
    }
    const upgrade = pavementUpgrade(tiles, size, p, wanted.length > 0)
    if (upgrade) {
      const { i, j, ground } = upgrade
      const previous = ground.material.map
      const items = streets.features(i, j).filter((f) => !raisedRoad(f))
      ground.material.map = pavement(i, j, items, false, true)
      plotsOn(ground, upgrade.plan)
      upgrade.remote = false
      previous.dispose()
    }
    walkLights(p)
    leaves(p, t, smoothGraphics)
    grass(winter.value ? null : p, smoothGraphics, t)
    birds(p, t, smoothGraphics, opening.open ? prepareBirds : undefined)
    updateLights(p, tiles, halos)
    updateFurniture(p, tiles, smoothGraphics)
    touched.clear()
    if (Math.hypot(lastX - p.x, lastZ - p.z) < 7 && !done && smoothGraphics === lastSmooth && broken.trees === lastTrees) return
    lastSmooth = smoothGraphics
    if (broken.trees !== lastTrees) for (const slot of tiles.values()) for (const t of slot.wood) if (t.thing) hideCard(t.thing)
    lastTrees = broken.trees
    const seen = treeRange()
    const nearby = []
    for (const [key, slot] of tiles) {
      const dx = (slot.i + 0.5) * size - p.x, dz = (slot.j + 0.5) * size - p.z
      const r = Math.hypot(dx, dz)
      if (r > blocksTo + blockMargin(phone, dx, dz, view, p.x - lastX, p.z - lastZ)) {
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
        for (const list of [slot.wood, slot.wood.low])
          for (const t of list) if (Math.hypot(t[0] - p.x, t[1] - p.z) < seen) nearby.push(t)
    }
    woods.fill(nearby, p)
    lastX = p.x
    lastZ = p.z
  }
}
