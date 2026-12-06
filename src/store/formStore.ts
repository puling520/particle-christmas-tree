import gsap from 'gsap'
import { experienceController } from '@/animation/ExperienceController'
import { FORMS, type FormId } from '@/config/forms'
import { runtime } from '@/scene/runtime'

export interface FormSnapshot {
  active: FormId
  explore: boolean
}

type Listener = () => void

const formIndex = (id: FormId) => FORMS.find((form) => form.id === id)?.index ?? 0

class FormStore {
  private listeners = new Set<Listener>()
  private resumeOnExit = false
  private snapshot: FormSnapshot = { active: 'tree', explore: false }

  getSnapshot = () => this.snapshot

  subscribe = (listener: Listener) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  select(form: FormId) {
    if (form === this.snapshot.active) return

    if (form === 'tree') {
      this.returnToStory()
      return
    }

    gsap.killTweensOf(runtime.formMorph)
    gsap.killTweensOf(runtime.formBlend)
    gsap.killTweensOf(runtime.formDecor)

    if (!this.snapshot.explore) {
      gsap.to(runtime.formDecor, {
        value: 0,
        duration: 0.85,
        ease: 'power2.out',
      })
      const state = experienceController.getSnapshot()
      this.resumeOnExit = !state.paused && !state.finished
      if (!state.paused && !state.finished) experienceController.pause()

      runtime.formA.value = 0
      runtime.formB.value = formIndex(form)
      runtime.formBlend.value = 0
      gsap.to(runtime.formMorph, {
        value: 1,
        duration: 1.45,
        ease: 'power2.inOut',
      })
      gsap.to(runtime.formBlend, {
        value: 1,
        duration: 1.45,
        ease: 'power2.inOut',
      })
    } else {
      // The old target is the current position; transition directly to the
      // next target without passing through the tree.
      runtime.formA.value = formIndex(this.snapshot.active)
      runtime.formB.value = formIndex(form)
      runtime.formBlend.value = 0
      gsap.to(runtime.formBlend, {
        value: 1,
        duration: 1.2,
        ease: 'power2.inOut',
      })
    }

    this.patch({ active: form, explore: true })
  }

  returnToStory() {
    if (!this.snapshot.explore) return
    gsap.killTweensOf(runtime.formMorph)
    gsap.killTweensOf(runtime.formBlend)
    gsap.killTweensOf(runtime.formDecor)
    gsap.to(runtime.formDecor, {
      value: 1,
      duration: 1,
      ease: 'power2.inOut',
    })

    runtime.formA.value = formIndex(this.snapshot.active)
    runtime.formB.value = 0
    runtime.formBlend.value = 0
    gsap.to(runtime.formBlend, {
      value: 1,
      duration: 1,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.to(runtime.formMorph, {
          value: 0,
          duration: 0.75,
          ease: 'power2.inOut',
          onComplete: () => {
            if (this.resumeOnExit) experienceController.resume()
            this.resumeOnExit = false
          },
        })
      },
    })

    this.patch({ active: 'tree', explore: false })
  }

  private patch(patch: Partial<FormSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }
}

export const formStore = new FormStore()
