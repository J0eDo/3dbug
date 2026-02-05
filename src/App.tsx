import { useState, useMemo } from 'react';
import { useBoxTransition } from './hooks/useBoxTransition';
import { Scene } from './components/Scene';
import { Boxes } from './components/Boxes';
import { Container } from './components/Container';
import { ContainerScaleAndLabels } from './components/ContainerScaleAndLabels';
import { parsePlanningJson } from './parsing/parsePlanningJson';
import type { ParsedPlanningData } from './parsing/types';
import type { Box } from './data/mockBoxes';
import { getCollidingBoxIds } from './utils/collision';

const MODES = [
  { id: '3d' as const, label: '3D' },
  { id: 'rows' as const, label: 'Ряды' },
  { id: 'columns' as const, label: 'Столбцы' },
] as const;

export function App() {
  const [parsedData, setParsedData] = useState<ParsedPlanningData | null>(null);
  const [selectedCourierId, setSelectedCourierId] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ box: Box; x: number; y: number } | null>(null);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [orbitEnabled, setOrbitEnabled] = useState(false);
  const [jsonPanelOpen, setJsonPanelOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [showScaleLabels, setShowScaleLabels] = useState(false);
  const [showCollisions, setShowCollisions] = useState(false);

  const { currentBoxes, currentContainer, containerSize } = useMemo(() => {
    if (parsedData && selectedCourierId && parsedData.byCourier[selectedCourierId]) {
      const data = parsedData.byCourier[selectedCourierId];
      return {
        currentBoxes: data.boxes,
        currentContainer: data.container,
        containerSize: { width: data.container.width, depth: data.container.depth },
      };
    }
    return {
      currentBoxes: [],
      currentContainer: null,
      containerSize: undefined,
    };
  }, [parsedData, selectedCourierId]);

  const {
    mode,
    setMode,
    progressRef,
    transitionRef,
    onTransitionEnd,
    updateTransition,
    boxes,
    layout2DRows,
    layout2DColumns,
    last2DModeRef,
    layoutBlendRef,
  } = useBoxTransition(currentBoxes, '3d', containerSize);

  const collidingBoxIds = useMemo(() => {
    if (!showCollisions || boxes.length === 0) return new Set<string>();
    return getCollidingBoxIds(boxes);
  }, [showCollisions, boxes]);

  const handleBoxClick = (boxId: string) => {
    setSelectedBoxId((prev) => (prev === boxId ? null : boxId));
  };

  const handleModeChange = (newMode: '3d' | 'rows' | 'columns') => {
    if (newMode === '3d') setOrbitEnabled(false);
    setMode(newMode);
  };

  const handleAcceptJson = () => {
    setParseError(null);
    let raw: unknown;
    try {
      raw = JSON.parse(jsonInput);
    } catch {
      setParseError('Невалидный JSON');
      return;
    }
    const result = parsePlanningJson(raw);
    if (!result.success) {
      setParseError(result.error);
      return;
    }
    setParsedData(result.data);
    setSelectedCourierId(result.data.courierIds[0] ?? null);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <Scene
        progressRef={progressRef}
        transitionRef={transitionRef}
        onTransitionEnd={onTransitionEnd}
        updateTransition={updateTransition}
        orbitEnabled={orbitEnabled}
        onOrbitReady={() => setOrbitEnabled(true)}
        containerDimensions={currentContainer}
      >
        <Boxes
          boxes={boxes}
          progressRef={progressRef}
          layout2DRows={layout2DRows}
          layout2DColumns={layout2DColumns}
          layoutBlendRef={layoutBlendRef}
          mode={mode}
          last2DModeRef={last2DModeRef}
          hoveredBoxId={tooltip?.box?.id ?? null}
          selectedBoxId={selectedBoxId}
          showCollisions={showCollisions}
          collidingBoxIds={collidingBoxIds}
          onHover={(box, x, y) => setTooltip({ box, x, y })}
          onHoverEnd={() => setTooltip(null)}
          onBoxClick={handleBoxClick}
        />
        <Container progressRef={progressRef} container={currentContainer} />
        <ContainerScaleAndLabels progressRef={progressRef} container={currentContainer} showLabels={showScaleLabels} />
      </Scene>
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
          background: '#222',
          borderRadius: 8,
          padding: 12,
          minWidth: 200,
          pointerEvents: 'auto',
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 600, color: '#aaa', marginBottom: 10 }}>Вид</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontSize: 14 }}>
          <input
            type="checkbox"
            checked={showScaleLabels}
            onChange={(e) => setShowScaleLabels(e.target.checked)}
          />
          Показывать шкалы координат
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontSize: 14, marginTop: 8 }}>
          <input
            type="checkbox"
            checked={showCollisions}
            onChange={(e) => setShowCollisions(e.target.checked)}
          />
          Коллизии (свечение)
        </label>
      </div>

      {tooltip && (
        <div
          style={{
            position: 'fixed',
            left: tooltip.x + 12,
            top: tooltip.y + 12,
            padding: '8px 12px',
            background: 'rgba(0,0,0,0.9)',
            color: '#fff',
            fontSize: 13,
            borderRadius: 6,
            pointerEvents: 'none',
            zIndex: 100,
            lineHeight: 1.5,
            whiteSpace: 'pre',
          }}
        >
          <div style={{ fontWeight: 600 }}>ID: {tooltip.box.id}</div>
          {tooltip.box.orderId != null && (
            <div>ID заказа: {tooltip.box.orderId}</div>
          )}
          <div>Размеры: {tooltip.box.width} × {tooltip.box.depth} × {tooltip.box.height}</div>
          {tooltip.box.loadSequence != null && (
            <div>Очередь загрузки: {tooltip.box.loadSequence}</div>
          )}
          <div>
            x: {(tooltip.box.placementCoordinates?.x ?? tooltip.box.layout3D.x).toFixed(1)}
            {'  '}
            y: {(tooltip.box.placementCoordinates?.y ?? tooltip.box.layout3D.y).toFixed(1)}
            {'  '}
            z: {(tooltip.box.placementCoordinates?.z ?? tooltip.box.layout3D.z).toFixed(1)}
          </div>
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          display: 'flex',
          background: '#222',
          borderRadius: 8,
          padding: 4,
          gap: 0,
        }}
      >
        {MODES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleModeChange(id)}
            style={{
              padding: '10px 20px',
              fontSize: 16,
              cursor: 'pointer',
              border: 'none',
              borderRadius: 6,
              background: mode === id ? '#444' : 'transparent',
              color: '#fff',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
        <button
          type="button"
          onClick={() => setJsonPanelOpen((o) => !o)}
          style={{
            padding: '10px 16px',
            fontSize: 14,
            cursor: 'pointer',
            border: 'none',
            borderRadius: 8,
            background: '#222',
            color: '#fff',
          }}
        >
          JSON
        </button>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 20,
          width: 320,
          maxWidth: 'calc(100vw - 80px)',
          background: '#222',
          borderRadius: 8,
          padding: 12,
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          transform: jsonPanelOpen ? 'translateX(0)' : 'translateX(calc(100% + 24px))',
          transition: 'transform 0.25s ease-out',
          pointerEvents: jsonPanelOpen ? 'auto' : 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 14, color: '#aaa' }}>JSON</span>
          <button
            type="button"
            onClick={() => setJsonPanelOpen(false)}
            style={{
              padding: '4px 8px',
              fontSize: 18,
              lineHeight: 1,
              cursor: 'pointer',
              border: 'none',
              borderRadius: 4,
              background: 'transparent',
              color: '#888',
            }}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>
        <textarea
          value={jsonInput}
          onChange={(e) => { setJsonInput(e.target.value); setParseError(null); }}
          placeholder='Вставь JSON(Planning Job полностью)...'
          rows={12}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: 10,
            fontSize: 13,
            fontFamily: 'monospace',
            background: '#111',
            color: '#eee',
            border: parseError ? '1px solid #c00' : '1px solid #444',
            borderRadius: 6,
            resize: 'vertical',
            marginBottom: 8,
          }}
        />
        {parseError && (
          <div style={{ fontSize: 12, color: '#f66', marginBottom: 8 }}>{parseError}</div>
        )}
        <button
          type="button"
          onClick={handleAcceptJson}
          style={{
            width: '100%',
            padding: '10px 16px',
            fontSize: 14,
            cursor: 'pointer',
            border: 'none',
            borderRadius: 6,
            background: '#444',
            color: '#fff',
          }}
        >
          Принять
        </button>
        {parsedData && parsedData.courierIds.length > 0 && (
          <>
            <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #444' }}>
              <span style={{ fontSize: 12, color: '#aaa', marginBottom: 4, display: 'block' }}>Курьер</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {parsedData.courierIds.map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setSelectedCourierId(cid)}
                    style={{
                      padding: '6px 10px',
                      fontSize: 12,
                      cursor: 'pointer',
                      border: 'none',
                      borderRadius: 6,
                      background: selectedCourierId === cid ? '#444' : 'transparent',
                      color: '#fff',
                      textAlign: 'left',
                      fontFamily: 'monospace',
                    }}
                    title={cid}
                  >
                    {cid.length > 14 ? `${cid.slice(0, 14)}…` : cid}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
