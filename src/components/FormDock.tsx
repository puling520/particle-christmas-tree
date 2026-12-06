import { FORMS } from '@/config/forms'
import { useExperienceSnapshot } from '@/hooks/useExperienceSnapshot'
import { useFormStore } from '@/hooks/useFormStore'
import { formStore } from '@/store/formStore'

export function FormDock() {
  const { stage } = useExperienceSnapshot()
  const { active, explore } = useFormStore()

  if (stage !== 'DECORATION' && stage !== 'OUTRO') return null

  return (
    <nav className="form-dock" aria-label="粒子形态">
      <span className="form-dock-title">形态</span>
      {FORMS.map((form) => (
        <button
          key={form.id}
          type="button"
          className={`form-button ${active === form.id ? 'is-active' : ''}`}
          onClick={() => formStore.select(form.id)}
          aria-label={form.label}
          aria-pressed={active === form.id}
          title={form.label}
          data-form={form.id}
        >
          {form.glyph}
        </button>
      ))}
      {explore ? (
        <button
          type="button"
          className="form-back"
          onClick={() => formStore.returnToStory()}
          title="返回圣诞树与故事时间轴"
        >
          返回
        </button>
      ) : null}
    </nav>
  )
}
