import * as THREE from 'three'
import { HEART, PALETTE, TREE } from '@/config/experience'
import { mulberry32 } from '@/lib/random'
import { sampleTextPoints } from '@/scene/geometry/sampleTextPoints'

export interface ParticleFieldData {
  count: number
  start: Float32Array
  heart: Float32Array
  tree: Float32Array
  star: Float32Array
  snowflake: Float32Array
  galaxy: Float32Array
  text: Float32Array
  scatter: Float32Array
  color: Float32Array
  size: Float32Array
  phase: Float32Array
  speed: Float32Array
  edge: Float32Array
  delay: Float32Array
}

const TAU = Math.PI * 2

/**
 * Implicit heart: (x^2 + y^2 - 1)^3 - x^2 y^3 = 0
 * A radial binary search gives us a perfectly matching outline and fill.
 */
function heartEquation(x: number, y: number) {
  const a = x * x + y * y - 1
  return a * a * a - x * x * y * y * y
}

function heartRadiusAt(angle: number) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  let low = 0
  let high = 1.9
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) * 0.5
    if (heartEquation(cos * mid, sin * mid) <= 0) low = mid
    else high = mid
  }
  return (low + high) * 0.5
}

function colorFrom(hex: string, intensity: number) {
  return new THREE.Color(hex).multiplyScalar(intensity)
}

const STAR_VERTICES: Array<[number, number]> = []
for (let i = 0; i < 5; i += 1) {
  const outerAngle = -Math.PI / 2 + (i / 5) * TAU
  const innerAngle = outerAngle + Math.PI / 5
  STAR_VERTICES.push([Math.cos(outerAngle) * 2.75, Math.sin(outerAngle) * 2.75])
  STAR_VERTICES.push([
    Math.cos(innerAngle) * 1.12,
    Math.sin(innerAngle) * 1.12,
  ])
}

export function createParticleField(count: number): ParticleFieldData {
  const random = mulberry32(20261225)
  const data: ParticleFieldData = {
    count,
    start: new Float32Array(count * 3),
    heart: new Float32Array(count * 3),
    tree: new Float32Array(count * 3),
    star: new Float32Array(count * 3),
    snowflake: new Float32Array(count * 3),
    galaxy: new Float32Array(count * 3),
    text: new Float32Array(count * 3),
    scatter: new Float32Array(count * 3),
    color: new Float32Array(count * 3),
    size: new Float32Array(count),
    phase: new Float32Array(count),
    speed: new Float32Array(count),
    edge: new Float32Array(count),
    delay: new Float32Array(count),
  }
  const textTop = sampleTextPoints('MERRY', 0.9, 1_800)
  const textBottom = sampleTextPoints('CHRISTMAS', 0.9, 2_400)

  const ice = colorFrom(PALETTE.ice, 1.12)
  const snow = colorFrom(PALETTE.snow, 1.38)
  const blue = colorFrom(PALETTE.blue, 1.0)
  const cyan = colorFrom(PALETTE.cyan, 1.08)
  const violet = colorFrom(PALETTE.violet, 0.88)
  const tempColor = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const isHeartOutline = random() < HEART.outlineRatio

    // A wide, weightless field of dust before the shapes arrive.
    const startRadius = 3.2 + Math.pow(random(), 0.62) * 7.4
    const startAngle = random() * TAU
    data.start[i3] = Math.cos(startAngle) * startRadius * (0.75 + random() * 0.45)
    data.start[i3 + 1] =
      (random() - 0.5) * 8.6 + Math.sin(startAngle * 1.7) * 0.7
    data.start[i3 + 2] = (random() - 0.5) * 5.2 + 0.4

    // ---- Heart target -------------------------------------------------
    const heartAngle = random() * TAU
    const boundary = heartRadiusAt(heartAngle)
    const radial =
      isHeartOutline
        ? boundary * (0.992 + (random() - 0.5) * 0.018)
        : boundary * Math.sqrt(random()) * 0.94
    const hx = Math.cos(heartAngle) * radial * HEART.scale
    const hy = Math.sin(heartAngle) * radial * HEART.scale + HEART.centerY
    const hz =
      (random() - 0.5) * (isHeartOutline ? 0.08 : 0.38) +
      Math.sin(heartAngle * 2.0) * 0.035
    data.heart[i3] = hx
    data.heart[i3 + 1] = hy
    data.heart[i3 + 2] = hz

    // ---- Tree target --------------------------------------------------
    const isGroundDust = random() < 0.065
    let tx: number
    let ty: number
    let tz: number
    let isTreeRim = false
    let isTreeBranch = false

    if (isGroundDust) {
      const groundAngle = random() * TAU
      const groundRadius = 1.15 + Math.pow(random(), 0.7) * 3.7
      tx = Math.cos(groundAngle) * groundRadius
      ty = TREE.baseY - 0.08 - random() * 0.34
      tz = Math.sin(groundAngle) * groundRadius * 0.8 + 0.25
    } else {
      const heightRatio = Math.pow(random(), 1.24)
      const coneRadius =
        TREE.baseRadius *
        Math.pow(1 - heightRatio, 0.9) *
        (1 + Math.sin(heightRatio * Math.PI * 11.5) * 0.028)
      const branchChance = random()

      let treeAngle: number
      let radius: number

      if (branchChance < 0.52) {
        const branch = Math.floor(random() * TREE.branches)
        treeAngle =
          heightRatio * TAU * TREE.spiralTurns +
          (branch / TREE.branches) * TAU +
          (random() - 0.5) * 0.1
        radius = coneRadius * (0.9 + random() * 0.1)
        isTreeRim = true
        isTreeBranch = true
      } else if (branchChance < 0.84) {
        treeAngle = random() * TAU
        radius = coneRadius * (0.82 + random() * 0.18)
        isTreeRim = true
      } else {
        treeAngle = random() * TAU
        radius = coneRadius * Math.cbrt(random()) * 0.93
      }

      const irregularity =
        1 +
        Math.sin(treeAngle * 5 + heightRatio * 7.2) * 0.055 +
        Math.sin(treeAngle * 11 - heightRatio * 4.5) * 0.025
      radius *= irregularity

      if (heightRatio > 0.985) {
        radius *= 0.35
      }

      tx = Math.cos(treeAngle) * radius + (random() - 0.5) * 0.035
      ty = TREE.baseY + heightRatio * TREE.height + (random() - 0.5) * 0.045
      tz = Math.sin(treeAngle) * radius + (random() - 0.5) * 0.04
    }

    data.tree[i3] = tx
    data.tree[i3 + 1] = ty
    data.tree[i3 + 2] = tz

    // ---- Five-point star ----------------------------------------------
    let sx: number
    let sy: number
    let sz: number
    if (random() < 0.4) {
      const segment = Math.floor(random() * STAR_VERTICES.length)
      const next = (segment + 1) % STAR_VERTICES.length
      const amount = random()
      const v0 = STAR_VERTICES[segment]
      const v1 = STAR_VERTICES[next]
      sx = v0[0] + (v1[0] - v0[0]) * amount + (random() - 0.5) * 0.025
      sy = v0[1] + (v1[1] - v0[1]) * amount + 0.2 + (random() - 0.5) * 0.025
      sz = (random() - 0.5) * 0.1
    } else {
      const segment = Math.floor(random() * STAR_VERTICES.length)
      const next = (segment + 1) % STAR_VERTICES.length
      const v0 = STAR_VERTICES[segment]
      const v1 = STAR_VERTICES[next]
      let u = random()
      let v = random()
      if (u + v > 1) {
        u = 1 - u
        v = 1 - v
      }
      sx = v0[0] * u + v1[0] * v
      sy = v0[1] * u + v1[1] * v + 0.2
      sz = (random() - 0.5) * 0.35
    }
    data.star[i3] = sx
    data.star[i3 + 1] = sy
    data.star[i3 + 2] = sz

    // ---- Six-fold snowflake -------------------------------------------
    const flakeRoll = random()
    const arm = Math.floor(random() * 6)
    const armAngle = (arm / 6) * TAU
    let fx: number
    let fy: number
    let fz: number
    if (flakeRoll < 0.55) {
      const t = Math.pow(random(), 0.82)
      const radius = t * 2.75
      fx = Math.cos(armAngle) * radius + (random() - 0.5) * 0.025
      fy = Math.sin(armAngle) * radius + 0.2 + (random() - 0.5) * 0.025
      fz = (random() - 0.5) * 0.16
    } else if (flakeRoll < 0.8) {
      const t = 0.25 + random() * 0.68
      const baseRadius = t * 2.55
      const side = random() < 0.5 ? 1 : -1
      const sideAngle = armAngle + side * (Math.PI / 3)
      const length = (0.25 + random() * 0.62) * (1.1 - t * 0.55)
      fx =
        Math.cos(armAngle) * baseRadius +
        Math.cos(sideAngle) * length +
        (random() - 0.5) * 0.025
      fy =
        Math.sin(armAngle) * baseRadius +
        Math.sin(sideAngle) * length +
        0.2 +
        (random() - 0.5) * 0.025
      fz = (random() - 0.5) * 0.16
    } else {
      const centerAngle = random() * TAU
      const radius = random() < 0.65 ? random() * 0.62 : 0.88 + random() * 0.18
      fx = Math.cos(centerAngle) * radius
      fy = Math.sin(centerAngle) * radius + 0.2
      fz = (random() - 0.5) * 0.2
    }
    data.snowflake[i3] = fx
    data.snowflake[i3 + 1] = fy
    data.snowflake[i3 + 2] = fz

    // ---- Spiral galaxy -----------------------------------------------
    const galaxyRoll = random()
    let gx: number
    let gy: number
    let gz: number
    if (galaxyRoll < 0.72) {
      const radius = Math.pow(random(), 0.55) * 3.05
      const galaxyAngle =
        radius * 1.9 + Math.floor(random() * 2) * Math.PI + (random() - 0.5) * 0.55
      gx = Math.cos(galaxyAngle) * radius * 1.15 + (random() - 0.5) * 0.08
      gy = Math.sin(galaxyAngle) * radius * 0.56 + 0.22 + (random() - 0.5) * 0.08
      gz =
        (random() - 0.5) * (0.62 * (1 - radius / 3.4)) +
        Math.sin(galaxyAngle) * 0.08
    } else if (galaxyRoll < 0.9) {
      const radius = Math.pow(random(), 2.2) * 0.82
      const angle = random() * TAU
      gx = Math.cos(angle) * radius * 1.15
      gy = Math.sin(angle) * radius * 0.58 + 0.22
      gz = (random() - 0.5) * 0.55
    } else {
      const angle = random() * TAU
      const radius = 2.9 + random() * 1.05
      gx = Math.cos(angle) * radius * 1.1
      gy = Math.sin(angle) * radius * 0.52 + 0.22
      gz = (random() - 0.5) * 0.8
    }
    data.galaxy[i3] = gx
    data.galaxy[i3 + 1] = gy
    data.galaxy[i3 + 2] = gz

    // ---- Particle text ------------------------------------------------
    const useTopLine = random() < 0.4 || textBottom.count === 0
    const textCloud = useTopLine ? textTop : textBottom
    if (textCloud.count > 0) {
      const textIndex = Math.floor(random() * textCloud.count)
      const t3 = textIndex * 3
      data.text[i3] =
        textCloud.positions[t3] * 0.96 + (random() - 0.5) * 0.018
      data.text[i3 + 1] =
        textCloud.positions[t3 + 1] +
        (useTopLine ? 0.7 : -0.25) +
        (random() - 0.5) * 0.018
      data.text[i3 + 2] = (random() - 0.5) * 0.22
    } else {
      data.text[i3] = (random() - 0.5) * 5
      data.text[i3 + 1] = (random() - 0.5) * 1.2 + 0.35
      data.text[i3 + 2] = (random() - 0.5) * 0.2
    }

    // ---- Outro cloud --------------------------------------------------
    const outAngle = random() * TAU
    const outRadius = 2.4 + Math.pow(random(), 0.6) * 10.5
    data.scatter[i3] = Math.cos(outAngle) * outRadius
    data.scatter[i3 + 1] =
      (random() - 0.35) * 9.5 + Math.sin(outAngle * 2.1) * 1.2
    data.scatter[i3 + 2] = (random() - 0.5) * 6.8 + 0.8

    // ---- Appearance ---------------------------------------------------
    const sparkle = random() < (isHeartOutline ? 0.055 : 0.012)
    let size: number
    if (sparkle) {
      size = 0.09 + random() * 0.09
    } else if (isHeartOutline) {
      size = 0.028 + random() * 0.05
    } else if (isGroundDust) {
      size = 0.008 + random() * 0.018
    } else if (isTreeBranch) {
      size = 0.018 + random() * 0.05
    } else if (isTreeRim) {
      size = 0.011 + random() * 0.031
    } else {
      size = 0.008 + random() * 0.022
    }

    data.size[i] = size
    data.phase[i] = random()
    data.speed[i] = 0.7 + random() * 2.5
    data.edge[i] = sparkle
      ? 1
      : isHeartOutline
        ? 0.72
        : isTreeBranch
          ? 0.66
          : isTreeRim
            ? 0.38
            : 0.05
    data.delay[i] = random() * 0.28

    // Color is authored in HDR so bloom can pick up the hot cores.
    if (sparkle) {
      tempColor.copy(snow)
    } else if (isHeartOutline) {
      tempColor.copy(ice).lerp(snow, random() * 0.32)
    } else if (isGroundDust) {
      tempColor.copy(blue).lerp(violet, random() * 0.5).multiplyScalar(0.52)
    } else if (isTreeBranch) {
      tempColor.copy(blue).lerp(ice, random() * 0.44)
      if (random() < 0.06) tempColor.copy(cyan)
    } else if (isTreeRim) {
      tempColor.copy(blue).lerp(ice, random() * 0.2)
    } else {
      tempColor.copy(blue).lerp(violet, random() * 0.55).multiplyScalar(0.58)
    }

    const colorIntensity = 0.72 + random() * 0.34
    data.color[i3] = tempColor.r * colorIntensity
    data.color[i3 + 1] = tempColor.g * colorIntensity
    data.color[i3 + 2] = tempColor.b * colorIntensity
  }

  return data
}
