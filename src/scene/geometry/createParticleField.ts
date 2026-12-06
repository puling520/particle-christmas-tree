import * as THREE from 'three'
import { HEART, PALETTE, TREE } from '@/config/experience'
import { mulberry32 } from '@/lib/random'

export interface ParticleFieldData {
  count: number
  start: Float32Array
  heart: Float32Array
  tree: Float32Array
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

export function createParticleField(count: number): ParticleFieldData {
  const random = mulberry32(20261225)
  const data: ParticleFieldData = {
    count,
    start: new Float32Array(count * 3),
    heart: new Float32Array(count * 3),
    tree: new Float32Array(count * 3),
    scatter: new Float32Array(count * 3),
    color: new Float32Array(count * 3),
    size: new Float32Array(count),
    phase: new Float32Array(count),
    speed: new Float32Array(count),
    edge: new Float32Array(count),
    delay: new Float32Array(count),
  }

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
