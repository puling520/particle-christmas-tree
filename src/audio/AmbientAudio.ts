type AudioContextConstructor = typeof AudioContext

/**
 * A small, asset-free ambient score. It stays silent until the visitor presses
 * the sound button, then slowly fades in a warm pad and occasional bell notes.
 * No external audio file or licensed track is needed.
 */
class AmbientAudio {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private bellBus: GainNode | null = null
  private bellTimer: number | null = null
  private suspendTimer: number | null = null
  private bellStep = 0
  private enabled = false

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibility)
    }
  }

  get isEnabled() {
    return this.enabled
  }

  async toggle() {
    if (this.enabled) {
      this.disable()
      return false
    }
    await this.enable()
    return this.enabled
  }

  async enable() {
    this.ensureGraph()
    const context = this.context
    if (!context || !this.master) return

    try {
      await context.resume()
    } catch {
      return
    }

    const now = context.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0.2, now, 1.4)
    this.enabled = true
    if (!document.hidden) this.startBells()
  }

  disable() {
    this.enabled = false
    this.stopBells()

    if (!this.context || !this.master) return
    const now = this.context.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(0, now, 0.45)

    if (this.suspendTimer) window.clearTimeout(this.suspendTimer)
    this.suspendTimer = window.setTimeout(() => {
      if (!this.enabled && this.context?.state === 'running') {
        void this.context.suspend()
      }
    }, 1_500)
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
    master.connect(context.destination)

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
    if (!context || !bellBus || !master || !this.enabled) return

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

  private handleVisibility = () => {
    if (!this.context) return
    if (document.hidden) {
      this.stopBells()
      if (this.context.state === 'running') void this.context.suspend()
      return
    }

    if (this.enabled) {
      void this.context.resume()
      this.startBells()
    }
  }
}

export const ambientAudio = new AmbientAudio()
