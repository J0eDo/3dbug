import { useState } from 'react';
import { useBoxTransition } from './hooks/useBoxTransition';
import { MOCK_BOXES } from './data/mockBoxes';
import { Scene } from './components/Scene';
import { Boxes } from './components/Boxes';
import { Container } from './components/Container';

export function App() {
  const {
    mode,
    progressRef,
    onTransitionEnd,
    updateTransition,
    toggleMode,
    boxes,
  } = useBoxTransition(MOCK_BOXES, '2d');

  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Scene
        progressRef={progressRef}
        onTransitionEnd={onTransitionEnd}
        updateTransition={updateTransition}
      >
        <Boxes
          boxes={boxes}
          progressRef={progressRef}
          onHover={(name, x, y) => setTooltip({ name, x, y })}
          onHoverEnd={() => setTooltip(null)}
        />
        <Container progressRef={progressRef} />
      </Scene>
      {tooltip && (
        <div
          style={{
            position: 'fixed',
            left: tooltip.x + 12,
            top: tooltip.y + 12,
            padding: '6px 10px',
            background: 'rgba(0,0,0,0.85)',
            color: '#fff',
            fontSize: 14,
            borderRadius: 6,
            pointerEvents: 'none',
            zIndex: 100,
          }}
        >
          {tooltip.name}
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
        }}
      >
        <button
          type="button"
          onClick={toggleMode}
          style={{
            padding: '10px 20px',
            fontSize: 16,
            cursor: 'pointer',
            background: '#333',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
          }}
        >
          {mode === '2d' ? '3D Загрузка' : '2D План'}
        </button>
      </div>
    </div>
  );
}
