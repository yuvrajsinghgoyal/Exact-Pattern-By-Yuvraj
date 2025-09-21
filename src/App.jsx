// App.jsx - React UI & rendering (responsive version)
import React, { useEffect, useRef, useState } from 'react';
import { buildColorGrid, COLORS } from './pattern';

export default function App() {
  const [rows, setRows] = useState(20);
  const [cols, setCols] = useState(10);
  const [tick, setTick] = useState(0);
  const [running, setRunning] = useState(false);
  const [gridColors, setGridColors] = useState(() => buildColorGrid(20, 10, 0));
  const speedRef = useRef(180);
  const intervalRef = useRef(null);

  // Reset when rows/cols change
  useEffect(() => {
    setTick(0);
    setGridColors(buildColorGrid(rows, cols, 0));
  }, [rows, cols]);

  // Start / stop animation
  useEffect(() => {
    if (running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setTick(t => {
          const next = t + 1;
          setGridColors(buildColorGrid(rows, cols, next));
          return next;
        });
      }, speedRef.current);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running, rows, cols]);

  function handleStart() {
    setRunning(true);
  }
  function handleStop() {
    setRunning(false);
  }
  function handleReset() {
    setTick(0);
    setGridColors(buildColorGrid(rows, cols, 0));
  }
  function handleRandomize() {
    const g = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, () => {
        return Math.random() > 0.85 ? '#1E90FF' : '#000000';
      })
    );
    for (let c = 0; c < cols; c++) g[0][c] = COLORS.green;
    for (let c = 0; c < cols; c++) g[rows - 1][c] = COLORS.green;
    setGridColors(g);
    setTick(0);
  }

  const minSize = 5;
  const maxSize = 200;

  // responsive cell size
  const containerWidth = Math.min(window.innerWidth - 40, 900);
  const cellSize = Math.max(
    16,
    Math.floor(Math.min(containerWidth / cols, (window.innerHeight - 200) / rows))
  );

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#070707',
        padding: 16,
        color: '#eaeaea',
      }}
    >
      <div style={{ width: '100%', maxWidth: 980, margin: '0 auto' }}>
        <h1 style={{ marginBottom: 12, textAlign: 'center' }}>
          Exact Pattern Reproducer
        </h1>

        {/* Controls */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <div>
            <label>Rows (min {minSize})</label>
            <br />
            <input
              type="number"
              min={minSize}
              max={maxSize}
              value={rows}
              onChange={e =>
                setRows(
                  Math.max(
                    minSize,
                    Math.min(maxSize, Number(e.target.value) || minSize)
                  )
                )
              }
            />
          </div>

          <div>
            <label>Cols (min {minSize})</label>
            <br />
            <input
              type="number"
              min={minSize}
              max={maxSize}
              value={cols}
              onChange={e =>
                setCols(
                  Math.max(
                    minSize,
                    Math.min(maxSize, Number(e.target.value) || minSize)
                  )
                )
              }
            />
          </div>

          <div>
            <label>Speed (ms)</label>
            <br />
            <input
              type="number"
              min={20}
              max={2000}
              defaultValue={speedRef.current}
              onChange={e => {
                speedRef.current = Math.max(20, Number(e.target.value) || 180);
                if (running) {
                  handleStop();
                  handleStart();
                }
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleStart} style={buttonStyle}>
              Start
            </button>
            <button onClick={handleStop} style={buttonStyle}>
              Stop
            </button>
            <button onClick={handleReset} style={buttonStyle}>
              Reset
            </button>
            <button onClick={handleRandomize} style={buttonStyle}>
              Randomize
            </button>
          </div>
        </div>

        {/* Grid */}
        <div
          style={{
            background: '#0a0a0a',
            padding: 10,
            borderRadius: 10,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
              gap: 6,
            }}
          >
            {gridColors.flatMap((row, r) =>
              row.map((color, c) => {
                const index = r * cols + c + 1;
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      background: color,
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: contrastText(color),
                      fontSize: Math.max(10, Math.floor(cellSize / 4)),
                      fontWeight: 600,
                    }}
                  >
                    {index}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div style={{ marginTop: 12, color: '#cfcfcf' }}>
          <div>
            Grid: {rows} × {cols} — Tick: {tick}
          </div>
          <div style={{ marginTop: 6, fontSize: 13 }}>
            Color legend:{' '}
            <span style={{ color: COLORS.green }}>
              ■ Green (top/bottom rows)
            </span>{' '}
            &nbsp;
            <span style={{ color: COLORS.blue }}>■ Blue (static base)</span>{' '}
            &nbsp;
            <span style={{ color: COLORS.red }}>■ Red (moving)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const buttonStyle = {
  padding: '8px 12px',
  borderRadius: 6,
  border: 'none',
  background: '#2d2d2d',
  color: '#fff',
  cursor: 'pointer',
};

function contrastText(bg) {
  if (!bg) return '#fff';
  const c = bg.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 140 ? '#000' : '#fff';
}
