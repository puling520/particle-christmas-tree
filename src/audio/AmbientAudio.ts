type AudioContextConstructor = typeof AudioContext

export interface AmbientAudioSnapshot {
  enabled: boolean
  volume: number
}

export interface AudioLevels {
  low: number
  mid: number
  high: number
  energy: number
  peak: number
}

type Listener = () => void

const STORAGE_KEY = 'particle-christmas:audio'

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/**
 * A small, asset-free ambient score. It stays silent until the visitor presses
 * the sound button, then slowly fades in a warm pad and occasional bell notes.
 * A post-master analyser exposes smoothed low / mid / high energy so the scene
 * can breathe with the music. No external audio file or licensed track is used.
 */
class AmbientAudio {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private frequencyData: Uint8Array<ArrayBuffer> | null = null
  private bellBus: GainNode | null = null
  private bellTimer: number | null = null
  private suspendTimer: number | null = null
  private bellStep = 0
  private lastSample = 0
  private previousEnergy = 0
  private gestureResume: (() => void) | null = null
  private listeners = new Set<Listener>()
  private levels: AudioLevels = { low: 0, mid: 0, high: 0, energy: 0, peak: 0 }
  private snapshot: AmbientAudioSnapshot = { enabled: false, volume: 0.7 }

  constructor() {
    if (typeof document === 'undefined') return

    this.load()
    document.addEventListener('visibilitychange', this.handleVisibility)

    // A previously enabled session may only restart from a fresh user gesture.
    if (this.snapshot.enabled) {
      this.gestureResume = () => {
        this.cancelGestureResume()
        if (this.snapshot.enabled) void this.enable()
      }
      window.addEventListener('pointerdown', this.gestureResume, true)
      window.addEventListener('keydown', this.gestureResume, true)
    }
  }

  getSnapshot = () => this.snapshot

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  get isEnabled() {
    return this.snapshot.enabled
  }

  get volume() {
    return this.snapshot.volume
  }

  /** Latest smoothed levels, without advancing the analysis. */
  getLevels(): AudioLevels {
    return this.levels
  }

  async toggle() {
    if (this.snapshot.enabled) {
      this.disable()
      return false
    }
    await this.enable()
    return this.snapshot.enabled
  }

  setVolume(value: number) {
    const volume = clamp01(value)
    if (volume === this.snapshot.volume) return
    this.patch({ volume })
    this.persist()
    this.applyGain()
  }

  async enable() {
    this.cancelGestureResume()
    this.ensureGraph()
    const context = this.context
    if (!context) {
      this.patch({ enabled: false })
      this.persist()
      return
    }

    try {
      await context.resume()
    } catch {
      this.patch({ enabled: false })
      this.persist()
      return
    }

    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer)
      this.suspendTimer = null
    }

    this.patch({ enabled: true })
    this.persist()
    this.applyGain(1.4)
    if (!document.hidden) this.startBells()
  }

  disable() {
    this.cancelGestureResume()
    this.patch({ enabled: false })
    this.persist()
    this.stopBells()

    if (!this.context || !this.master) return
    const now = this.context.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0, now, 0.45)

    if (this.suspendTimer !== null) window.clearTimeout(this.suspendTimer)
    this.suspendTimer = window.setTimeout(() => {
      if (!this.snapshot.enabled && this.context?.state === 'running') {
        void this.context.suspend()
      }
    }, 1_500)
  }

  /**
   * Called once per rendered frame. Returns a shared, smoothed level object; do
   * not mutate it. When the audio graph is idle the values ease back to zero.
   */
  sample(): AudioLevels {
    const now = typeof performance === 'undefined' ? 0 : performance.now()
    const delta = this.lastSample === 0 ? 1 / 60 : (now - this.lastSample) / 1000
    this.lastSample = now

    const analyser = this.analyser
    const data = this.frequencyData
    const context = this.context
    const active =
      this.snapshot.enabled &&
      context !== null &&
      context.state === 'running' &&
      analyser !== null &&
      data !== null

    let low = 0
    let mid = 0
    let high = 0
    let energy = 0
    let peak = 0

    if (active) {
      analyser.getByteFrequencyData(data)
      const binWidth = context.sampleRate / analyser.fftSize

      const band = (minHz: number, maxHz: number) => {
        const start = Math.max(1, Math.floor(minHz / binWidth))
        const end = Math.min(data.length - 1, Math.ceil(maxHz / binWidth))
        if (end <= start) return 0
        let sum = 0
        for (let i = start; i <= end; i += 1) sum += data[i]
        return sum / ((end - start + 1) * 255)
      }

      const shape = (value: number) => clamp01(Math.pow(value, 0.78) * 1.05)
      low = shape(band(28, 140))
      mid = shape(band(140, 900))
      high = shape(band(900, 6000))
      energy = clamp01(low * 0.46 + mid * 0.34 + high * 0.2)
      peak = clamp01(Math.max(0, energy - this.previousEnergy) * 7)
      this.previousEnergy = energy
    } else {
      this.previousEnergy = 0
    }

    const smoothing = 1 - Math.exp(-Math.min(0.12, Math.max(0.001, delta)) * 7.5)
    this.levels.low += (low - this.levels.low) * smoothing
    this.levels.mid += (mid - this.levels.mid) * smoothing
    this.levels.high += (high - this.levels.high) * smoothing
    this.levels.energy += (energy - this.levels.energy) * smoothing
    const peakSmoothing = peak > this.levels.peak ? 0.55 : smoothing * 0.8
    this.levels.peak += (peak - this.levels.peak) * peakSmoothing

    return this.levels
  }

  private applyGain(timeConstant = 0.25) {
    if (!this.context || !this.master) return
    const now = this.context.currentTime
    const target = this.snapshot.enabled ? 0.28 * this.snapshot.volume : 0
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(target, now, timeConstant)
  }

  private ensureGraph() {
    if (this.context) return

    const AudioCtor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: AudioContextConstructor })
        .webkitAudioContext

    if (!AudioCtor) return

    const context = new AudioCtor()
    const master = context.createGain()
    master.gain.value = 0

    const analyser = context.createAnalyser()
    analyser.fftSize = 512
    analyser.smoothingTimeConstant = 0.78
    analyser.minDecibels = -88
    analyser.maxDecibels = -18

    master.connect(analyser)
    analyser.connect(context.destination)

    const padFilter = context.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 920
    padFilter.Q.value = 0.4
    padFilter.connect(master)

    const delay = context.createDelay(2)
    delay.delayTime.value = 0.58
    const feedback = context.createGain()
    feedback.gain.value = 0.27
    const delayWet = context.createGain()
    delayWet.gain.value = 0.32
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(delayWet)
    delayWet.connect(master)

    const bellBus = context.createGain()
    bellBus.gain.value = 0.42
    bellBus.connect(delay)
    bellBus.connect(master)

    // A slowly breathing D-major pad.
    const padNotes = [
      { frequency: 146.83, detune: -4 },
      { frequency: 185.0, detune: 3 },
      { frequency: 220.0, detune: -2 },
      { frequency: 293.66, detune: 5 },
    ]

    for (const note of padNotes) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = note.frequency
      oscillator.detune.value = note.detune
      gain.gain.value = 0.045
      oscillator.connect(gain)
      gain.connect(padFilter)
      oscillator.start()
    }

    const lfo = context.createOscillator()
    const lfoGain = context.createGain()
    lfo.type = 'sine'
    lfo.frequency.value = 0.055
    lfoGain.gain.value = 210
    lfo.connect(lfoGain)
    lfoGain.connect(padFilter.frequency)
    lfo.start()

    this.context = context
    this.master = master
    this.analyser = analyser
    this.frequencyData = new Uint8Array(analyser.frequencyBinCount)
    this.bellBus = bellBus
  }

  private startBells() {
    if (this.bellTimer !== null) return
    this.playBell()
    this.bellTimer = window.setInterval(() => this.playBell(), 1_850)
  }

  private stopBells() {
    if (this.bellTimer !== null) {
      window.clearInterval(this.bellTimer)
      this.bellTimer = null
    }
  }

  private playBell() {
    const context = this.context
    const bellBus = this.bellBus
    const master = this.master
    if (!context || !bellBus || !master || !this.snapshot.enabled) return

    const scale = [293.66, 369.99, 440, 587.33, 739.99, 880]
    const frequency = scale[this.bellStep % scale.length]
    this.bellStep += 1

    const now = context.currentTime
    const oscillator = context.createOscillator()
    const overtone = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    overtone.type = 'sine'
    overtone.frequency.value = frequency * 2.004

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.9)

    const overtoneGain = context.createGain()
    overtoneGain.gain.setValueAtTime(0.0001, now)
    overtoneGain.gain.exponentialRampToValueAtTime(0.035, now + 0.014)
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55)

    oscillator.connect(gain)
    overtone.connect(overtoneGain)
    gain.connect(bellBus)
    overtoneGain.connect(bellBus)

    oscillator.start(now)
    overtone.start(now)
    oscillator.stop(now + 3)
    overtone.stop(now + 1.7)
  }

  private cancelGestureResume() {
    if (!this.gestureResume) return
    window.removeEventListener('pointerdown', this.gestureResume, true)
    window.removeEventListener('keydown', this.gestureResume, true)
    this.gestureResume = null
  }

  private patch(patch: Partial<AmbientAudioSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }

  private persist() {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.snapshot))
    } catch {
      // Private browsing can deny storage; audio still works in memory.
    }
  }

  private load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as {
        enabled?: unknown
        volume?: unknown
      }
      const volume =
        typeof parsed.volume === 'number' ? clamp01(parsed.volume) : 0.7
      this.snapshot = {
        enabled: parsed.enabled === true,
        volume: Math.round(volume * 100) / 100,
      }
    } catch {
      // Ignore malformed storage.
    }
  }

  private handleVisibility = () => {
    if (!this.context) return
    if (document.hidden) {
      this.stopBells()
      if (this.context.state === 'running') void this.context.suspend()
      return
    }

    if (this.snapshot.enabled) {
      void this.context.resume()
      this.startBells()
    }
  }
}

export const ambientAudio = new AmbientAudio()
