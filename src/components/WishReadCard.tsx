import { useWishStore } from '@/hooks/useWishStore'
import { wishStore } from '@/store/wishStore'

export function WishReadCard() {
  const { readOpen, name, wish } = useWishStore()
  if (!readOpen) return null

  return (
    <div
      className="wish-read-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) wishStore.closeRead()
      }}
    >
      <div
        className="wish-read-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wish-read-title"
      >
        <div className="wish-read-star" aria-hidden="true">✦</div>
        <p className="wish-eyebrow">A WISH IN THE STARS</p>
        <h2 id="wish-read-title" className="wish-read-name">
          {name} 的愿望
        </h2>
        <p className="wish-read-text">「{wish}」</p>
        <p className="wish-read-note">它正在绕着圣诞树飞行</p>
        <div className="wish-read-actions">
          <button
            type="button"
            className="wish-skip"
            onClick={() => wishStore.closeRead()}
          >
            关闭
          </button>
          <button
            type="button"
            className="wish-submit"
            onClick={() => {
              wishStore.closeRead()
              wishStore.openPanel()
            }}
          >
            再写一个愿望
          </button>
        </div>
      </div>
    </div>
  )
}
