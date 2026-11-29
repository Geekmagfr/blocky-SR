import React, { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import * as Fr from 'blockly/msg/fr';
import { javascriptGenerator } from 'blockly/javascript';
import { pythonGenerator } from 'blockly/python';
import Interpreter from 'js-interpreter';
import { Play, Square, RotateCcw, Code, Blocks, Cpu, Activity } from 'lucide-react';
import { initCustomBlocks } from './blockly/customBlocks';
import { toolboxConfig } from './blockly/toolbox';
import './App.css';

Blockly.setLocale(Fr as any);
initCustomBlocks();

export default function App() {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const runnerTimeoutRef = useRef<number | null>(null);
  const isRunningRef = useRef<boolean>(false);

  // États de l'interface
  const [mode, setMode] = useState<'VIRTUAL' | 'REAL'>('VIRTUAL');
  const [activeTab, setActiveTab] = useState<'BLOCKS' | 'PYTHON'>('BLOCKS');
  const [pythonCode, setPythonCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  // États de télémétrie & circuit (avec Refs pour accès synchrone dans JS-Interpreter)
  const [speed, setSpeed] = useState<number>(0);
  const [fuel, setFuel] = useState<number>(100);
  const fuelRef = useRef<number>(100);

  const [lap, setLap] = useState<number>(1);
  const [lights, setLights] = useState({ red1: false, red2: false, green: false });
  const lightsRef = useRef({ red1: false, red2: false, green: false });

  const [pitOpen, setPitOpen] = useState<boolean>(false);
  const [carAngle, setCarAngle] = useState<number>(0);

  const updateFuel = (val: number) => {
    fuelRef.current = val;
    setFuel(val);
  };

  const updateLights = (updater: (prev: typeof lights) => typeof lights) => {
    const next = updater(lightsRef.current);
    lightsRef.current = next;
    setLights(next);
  };

  // Initialisation de Blockly
  useEffect(() => {
    if (blocklyDiv.current && !workspaceRef.current) {
      workspaceRef.current = Blockly.inject(blocklyDiv.current, {
        toolbox: toolboxConfig,
        theme: Blockly.Themes.Dark,
        grid: { spacing: 20, length: 3, colour: '#334155', snap: true },
        zoom: { controls: true, wheel: true, startScale: 0.95 },
      });

      workspaceRef.current.addChangeListener(() => {
        if (workspaceRef.current) {
          const code = pythonGenerator.workspaceToCode(workspaceRef.current);
          setPythonCode(code || '# Assemble tes blocs pour voir le code Python...');
        }
      });
    }
  }, []);

  // Boucle de simulation physique
  useEffect(() => {
    if (!isRunning || speed === 0) return;

    const interval = setInterval(() => {
      setCarAngle((prev) => {
        const next = (prev + speed * 0.08) % 360;
        if (next < prev) setLap((l) => (l < 10 ? l + 1 : 10));
        return next;
      });

      const nextFuel = Math.max(0, Number((fuelRef.current - speed * 0.015).toFixed(1)));
      updateFuel(nextFuel);

      if (nextFuel === 0) {
        setSpeed(0);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, speed]);

  // Initialisation de l'API Sandbox pour JS-Interpreter
  const initInterpreterApi = (interpreter: any, globalObject: any) => {
    // 1. Surlignage des blocs en cours d'exécution
    interpreter.setProperty(
      globalObject,
      'highlightBlock',
      interpreter.createNativeFunction((id: string) => {
        const blockId = id ? String(id) : null;
        setActiveBlockId(blockId);
        workspaceRef.current?.highlightBlock(blockId);
      })
    );

    // 2. Contrôle des feux
    interpreter.setProperty(
      globalObject,
      'setLights',
      interpreter.createNativeFunction((action: string) => {
        if (action === 'ALL_RED') updateLights(() => ({ red1: true, red2: true, green: false }));
        if (action === 'OFF_RED_1') updateLights((l) => ({ ...l, red1: false }));
        if (action === 'OFF_RED_2') updateLights((l) => ({ ...l, red2: false }));
        if (action === 'GREEN') updateLights(() => ({ red1: false, red2: false, green: true }));
      })
    );

    // 3. Sons
    interpreter.setProperty(
      globalObject,
      'playSound',
      interpreter.createNativeFunction((sound: string) => {
        console.log(`🔊 Audio joué : ${sound}`);
      })
    );

    // 4. Vitesse
    interpreter.setProperty(
      globalObject,
      'setSpeed',
      interpreter.createNativeFunction((val: number) => {
        setSpeed(Number(val));
      })
    );

    // 5. Aiguillage stands
    interpreter.setProperty(
      globalObject,
      'switchPitLane',
      interpreter.createNativeFunction((state: boolean) => {
        setPitOpen(Boolean(state));
      })
    );

    // 6. Lecture carburant (synchrone pour les boucles Tant que)
    interpreter.setProperty(
      globalObject,
      'getFuel',
      interpreter.createNativeFunction(() => fuelRef.current)
    );

    // 7. Lecture état du feu
    interpreter.setProperty(
      globalObject,
      'isLightColor',
      interpreter.createNativeFunction((color: string) => {
        if (color === 'GREEN') return lightsRef.current.green;
        if (color === 'RED') return lightsRef.current.red1 || lightsRef.current.red2;
        return false;
      })
    );

    // 8. Fonction asynchrone wait(secondes)
    interpreter.setProperty(
      globalObject,
      'wait',
      interpreter.createAsyncFunction((sec: number, callback: () => void) => {
        setTimeout(callback, Number(sec) * 1000);
      })
    );
  };

  // Exécution pas à pas sécurisée avec JS-Interpreter
  const handleRun = () => {
    if (!workspaceRef.current) return;

    // Activer l'instrumentation de surlignage Blockly
    javascriptGenerator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
    javascriptGenerator.addReservedWords('highlightBlock');

    const code = javascriptGenerator.workspaceToCode(workspaceRef.current);
    javascriptGenerator.STATEMENT_PREFIX = null;

    setIsRunning(true);
    isRunningRef.current = true;

    const myInterpreter = new Interpreter(code, initInterpreterApi);

    const nextStep = () => {
      if (!isRunningRef.current) {
        workspaceRef.current?.highlightBlock(null);
        setActiveBlockId(null);
        return;
      }

      try {
        const hasMoreCode = myInterpreter.step();
        if (hasMoreCode) {
          runnerTimeoutRef.current = window.setTimeout(nextStep, 15);
        } else {
          // Fin du programme
          isRunningRef.current = false;
          setIsRunning(false);
          workspaceRef.current?.highlightBlock(null);
          setActiveBlockId(null);
        }
      } catch (err) {
        console.error('Erreur JS-Interpreter :', err);
        handleStop();
      }
    };

    nextStep();
  };

  const handleStop = () => {
    isRunningRef.current = false;
    setIsRunning(false);
    setSpeed(0);
    if (runnerTimeoutRef.current) {
      clearTimeout(runnerTimeoutRef.current);
    }
    workspaceRef.current?.highlightBlock(null);
    setActiveBlockId(null);
  };

  const handleReset = () => {
    handleStop();
    updateFuel(100);
    setLap(1);
    setCarAngle(0);
    setPitOpen(false);
    updateLights(() => ({ red1: false, red2: false, green: false }));
  };

  return (
    <div className="app-container">
      {/* BARRE SUPÉRIEURE */}
      <header className="topbar">
        <div className="logo">
          <Cpu className="icon-cyan" />
          <span>Blocky <strong>SR</strong></span>
        </div>

        <div className="mode-switch">
          <button
            className={mode === 'VIRTUAL' ? 'active' : ''}
            onClick={() => setMode('VIRTUAL')}
          >
            VIRTUEL
          </button>
          <button
            className={mode === 'REAL' ? 'active-red' : ''}
            onClick={() => setMode('REAL')}
          >
            RÉEL CARRERA
          </button>
        </div>

        <select className="level-select" defaultValue="4">
          <option value="1">Niveau 1 : Feux de départ</option>
          <option value="2">Niveau 2 : Freinage virage</option>
          <option value="3">Niveau 3 : Dépassement</option>
          <option value="4">Niveau 4 : Pit-Stop & Carburant</option>
        </select>
      </header>

      {/* ZONE PRINCIPALE */}
      <main className="workspace-grid">
        {/* PANNEAU GAUCHE : BLOCS / PYTHON */}
        <section className="editor-panel">
          <div className="tabs">
            <button
              className={activeTab === 'BLOCKS' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('BLOCKS')}
            >
              <Blocks size={16} /> Blocs
            </button>
            <button
              className={activeTab === 'PYTHON' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('PYTHON')}
            >
              <Code size={16} /> Python
            </button>

            {isRunning && (
              <span className="sandbox-badge">
                <Activity size={14} /> Sandbox JS-Interpreter actif
              </span>
            )}
          </div>

          <div
            ref={blocklyDiv}
            className="blockly-canvas"
            style={{ display: activeTab === 'BLOCKS' ? 'block' : 'none' }}
          />

          {activeTab === 'PYTHON' && (
            <pre className="python-viewer">
              <code>{pythonCode}</code>
            </pre>
          )}
        </section>

        {/* PANNEAU DROIT : CIRCUIT & TÉLÉMÉTRIE */}
        <section className="simulation-panel">
          <div className="track-viewport">
            <div className="starting-gantry">
              <div className={`light red ${lights.red1 ? 'on' : ''}`} />
              <div className={`light red ${lights.red2 ? 'on' : ''}`} />
              <div className={`light green ${lights.green ? 'on' : ''}`} />
            </div>

            <svg viewBox="0 0 400 220" className="track-svg">
              <rect
                x="40"
                y="30"
                width="320"
                height="160"
                rx="75"
                fill="none"
                stroke="#334155"
                strokeWidth="36"
              />
              <path
                d="M 280 190 L 250 155 L 140 155 L 110 190"
                fill="none"
                stroke={pitOpen ? '#f59e0b' : '#475569'}
                strokeWidth="12"
                strokeDasharray="6 4"
              />
              <line x1="295" y1="172" x2="295" y2="208" stroke="#fff" strokeWidth="4" strokeDasharray="4 4" />
              <g
                transform={`translate(${200 + 140 * Math.cos((carAngle * Math.PI) / 180)}, ${
                  110 + 75 * Math.sin((carAngle * Math.PI) / 180)
                })`}
              >
                <circle r="10" fill="#06b6d4" stroke="#fff" strokeWidth="2" />
              </g>
            </svg>
          </div>

          <div className="telemetry-dashboard">
            <div className="metrics-row">
              <div className="metric-box">
                <span className="label">Tour</span>
                <span className="value">{lap}/10</span>
              </div>

              <div className="metric-box fuel-box">
                <span className="label">Carburant {fuel}%</span>
                <div className="fuel-bar-bg">
                  <div
                    className="fuel-bar-fill"
                    style={{
                      width: `${fuel}%`,
                      backgroundColor: fuel < 20 ? '#ef4444' : '#f59e0b',
                    }}
                  />
                </div>
              </div>

              <div className="metric-box">
                <span className="label">Vitesse</span>
                <span className="value cyan">{speed}%</span>
              </div>
            </div>

            <div className="controls-row">
              <button className="btn btn-start" onClick={handleRun} disabled={isRunning}>
                <Play size={18} /> LANCER
              </button>
              <button className="btn btn-stop" onClick={handleStop}>
                <Square size={18} /> ARRÊT
              </button>
              <button className="btn btn-reset" onClick={handleReset}>
                <RotateCcw size={18} /> RÉINITIALISER
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
