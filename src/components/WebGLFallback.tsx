interface WebGLFallbackProps {
  reason?: 'unsupported' | 'error'
}

export function WebGLFallback({ reason = 'unsupported' }: WebGLFallbackProps) {
  return (
    <main className="fallback-screen" role="alert">
      <div className="fallback-orb" aria-hidden="true" />
      <p className="fallback-eyebrow">A CHRISTMAS WISH</p>
      <h1 className="fallback-title">
        {reason === 'unsupported' ? '无法点亮这棵树' : '星光暂时离开了画面'}
      </h1>
      <p className="fallback-copy">
        {reason === 'unsupported'
          ? '当前浏览器没有可用的 WebGL2 上下文。请开启浏览器硬件加速，或使用最新版 Chrome / Edge / Safari 后再试。'
          : '场景初始化时遇到了问题。刷新页面即可重新点亮圣诞树。'}
      </p>
      <button
        type="button"
        className="fallback-button"
        onClick={() => window.location.reload()}
      >
        重新加载
      </button>
    </main>
  )
}
