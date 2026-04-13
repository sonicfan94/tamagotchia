import { useCallback, useRef, type PointerEvent } from 'react'
import { PetSimProvider, usePetSim } from './context/PetSimContext'
import { DeviceStage } from './device/DeviceStage'

function StatBar({ label, icon, value, type }: { label: string; icon: string; value: number; type: string }) {
  return (
    <div className="stat-item">
      <div className="stat-label">
        <span className="stat-label-name">
          {icon} {label}
        </span>
        <span className="stat-label-value">{Math.round(value)}</span>
      </div>
      <div className="stat-bar-track">
        <div className={`stat-bar-fill ${type}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  )
}

function Shell() {
  const { state, feed, play, clean, medicate } = usePetSim()
  const pointerRef = useRef({ x: 0, y: 0 })

  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    }
  }, [])

  const onDeviceButton = useCallback(
    (idx: 0 | 1 | 2) => {
      if (idx === 0) feed()
      else if (idx === 1) play()
      else clean()
    },
    [feed, play, clean],
  )

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Tamagotchia</h1>
        <p className="page-sub">
          Care for your little friend! Tilt the device with your mouse and use the buttons to keep them happy.
        </p>
      </header>

      <div className="layout">
        <div
          className="stage-wrap"
          onPointerMove={onPointerMove}
          onPointerLeave={() => {
            pointerRef.current = { x: 0, y: 0 }
          }}
        >
          <DeviceStage pointerRef={pointerRef} sim={state} onDeviceButton={onDeviceButton} />
          <div className="stage-hint">move pointer to tilt</div>
        </div>

        <aside className="panel">
          <h2>Your Pet</h2>

          <div className="stat-group">
            <StatBar label="Hunger" icon="🍙" value={state.hunger} type="hunger" />
            <StatBar label="Happiness" icon="💕" value={state.happy} type="happy" />
            <StatBar label="Cleanliness" icon="✨" value={state.clean} type="clean" />
          </div>

          <div className={`stat-status ${state.sick ? 'sick-yes' : ''}`}>
            <span>Feeling</span>
            <span>{state.sick ? '🤒 Under the weather' : '😊 Healthy'}</span>
          </div>

          <div className="actions">
            <button type="button" className="feed" onClick={feed}>
              🍙 Feed
            </button>
            <button type="button" className="play" onClick={play}>
              🎀 Play
            </button>
            <button type="button" className="clean" onClick={clean}>
              🫧 Clean
            </button>
            <button type="button" className="meds" onClick={medicate} disabled={!state.sick}>
              💊 Medicine
            </button>
          </div>
        </aside>
      </div>

      <p className="footer-note">
        A tiny virtual pet that lives in your browser. It remembers you between visits!
      </p>
    </div>
  )
}

export default function App() {
  return (
    <PetSimProvider>
      <Shell />
    </PetSimProvider>
  )
}
