import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MISSION_STATUS } from '../game/data/MissionsData.js';
import { getMissionsWithStatus } from '../game/systems/MissionSystem.js';
import { fmt } from '../utils/helpers.js';

function statusLabel(status) {
  if (status === MISSION_STATUS.COMPLETED) return 'TERMINÉE';
  if (status === MISSION_STATUS.IN_PROGRESS) return 'EN COURS';
  if (status === MISSION_STATUS.LOCKED) return 'VERROUILLÉE';
  return 'DISPONIBLE';
}

function statusClass(status) {
  if (status === MISSION_STATUS.COMPLETED) return 'done';
  if (status === MISSION_STATUS.IN_PROGRESS) return 'progress';
  if (status === MISSION_STATUS.LOCKED) return 'locked';
  return 'open';
}

function shortDescription(mission) {
  if (!mission || !mission.description) return '';
  if (mission.id === 'm01_training') {
    return "Parcours de simulation : déplacements, sauts, absorption, tir et franchissement.";
  }
  if (mission.id === 'm02_bouche') {
    return "Infiltre la cavité buccale face aux anticorps et aux bactéries jusqu'à la gorge.";
  }
  if (mission.id === 'm03_oesophage') {
    return "Détruis 3 foyers de contamination et affronte Le Colosse Microbien.";
  }
  if (mission.id === 'm04_immunite') {
    return "Coupe 3 centres de coordination face au Commandant Immunitaire.";
  }
  if (mission.id === 'm05_noyau') {
    return "Collecte 5 fragments génétiques et perce le secret du Gardien de l'Anomalie.";
  }
  return mission.description;
}

const GLITCH_MODES = ['sweep', 'jitter', 'distort'];

export function MissionTerminalScreen({
  hidden,
  save,
  selectedMissionId,
  engine
}) {
  const itemRefs = useRef({});
  const launchTimerRef = useRef(0);
  const deniedTimerRef = useRef(0);
  const [glitchMode, setGlitchMode] = useState('');
  const [launchingMission, setLaunchingMission] = useState(null);
  const [notice, setNotice] = useState('');

  const missions = useMemo(() => getMissionsWithStatus(save), [save]);
  const selectedIndex = Math.max(
    0,
    missions.findIndex(m => m.id === selectedMissionId)
  );
  const selected = missions[selectedIndex] || missions[0];
  const completedCount = missions.filter(m => m.status === MISSION_STATUS.COMPLETED).length;

  useEffect(() => {
    if (hidden) {
      if (launchTimerRef.current) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = 0;
      }
      setLaunchingMission(null);
      setNotice('');
      setGlitchMode('');
      return;
    }
    if (selected) {
      const el = itemRefs.current[selected.id];
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }
  }, [hidden, selected]);

  // Interférences CRT occasionnelles, discrètes et irrégulières (optimisées mobile)
  useEffect(() => {
    if (hidden) return;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let alive = true;
    let nextTimer = 0;
    let clearTimer = 0;

    const scheduleNext = () => {
      if (!alive) return;
      const delay = 4600 + Math.floor(Math.random() * 5400);
      nextTimer = window.setTimeout(() => {
        if (!alive) return;
        const mode = GLITCH_MODES[Math.floor(Math.random() * GLITCH_MODES.length)];
        setGlitchMode(mode);
        const duration = mode === 'sweep' ? 320 : 170;
        clearTimer = window.setTimeout(() => {
          if (!alive) return;
          setGlitchMode('');
          scheduleNext();
        }, duration);
      }, delay);
    };

    scheduleNext();
    return () => {
      alive = false;
      window.clearTimeout(nextTimer);
      window.clearTimeout(clearTimer);
    };
  }, [hidden]);

  const showNotice = useCallback(msg => {
    if (deniedTimerRef.current) window.clearTimeout(deniedTimerRef.current);
    setNotice(msg);
    deniedTimerRef.current = window.setTimeout(() => {
      setNotice('');
    }, 1800);
  }, []);

  const triggerLaunch = useCallback((mission, resume = false) => {
    if (!mission || launchingMission) return;
    if (mission.status === MISSION_STATUS.LOCKED) {
      showNotice('ACCÈS REFUSÉ · MISSION VERROUILLÉE');
      return;
    }
    if (!mission.playable) {
      showNotice('SECTEUR EN PRÉPARATION · NON DISPONIBLE');
      return;
    }
    setNotice('');
    setLaunchingMission({
      id: mission.id,
      code: mission.code,
      title: mission.title,
      resume
    });
    launchTimerRef.current = window.setTimeout(() => {
      launchTimerRef.current = 0;
      setLaunchingMission(null);
      engine.launchMission(mission.id, resume);
    }, 460);
  }, [engine, launchingMission, showNotice]);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
      if (deniedTimerRef.current) window.clearTimeout(deniedTimerRef.current);
    };
  }, []);

  // Navigation clavier & manette dédiée au terminal CRT
  useEffect(() => {
    if (hidden) return;

    const moveSel = delta => {
      if (launchingMission) return;
      const nextIdx = (selectedIndex + delta + missions.length) % missions.length;
      const next = missions[nextIdx];
      if (next) engine.selectMission(next.id);
    };

    const onKeyDown = e => {
      if (launchingMission) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveSel(-1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveSel(1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selected) triggerLaunch(selected, false);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        engine.goHome();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastDir = 0;
    let lastAt = 0;
    let prevA = false;
    let prevB = false;

    const pollPad = now => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && Array.from(pads).find(p => p && p.connected);
      if (gp && !launchingMission) {
        const up = (gp.buttons[12] && gp.buttons[12].pressed) || (gp.axes[1] || 0) < -0.5;
        const dn = (gp.buttons[13] && gp.buttons[13].pressed) || (gp.axes[1] || 0) > 0.5;
        const dir = up ? -1 : dn ? 1 : 0;
        if (dir !== 0 && (dir !== lastDir || now - lastAt > 240)) {
          lastDir = dir;
          lastAt = now;
          moveSel(dir);
        } else if (dir === 0) {
          lastDir = 0;
        }
        const aNow = !!(gp.buttons[0] && gp.buttons[0].pressed);
        const bNow = !!(gp.buttons[1] && gp.buttons[1].pressed);
        if (aNow && !prevA && selected) triggerLaunch(selected, false);
        if (bNow && !prevB) engine.goHome();
        prevA = aNow;
        prevB = bNow;
      }
      rafId = requestAnimationFrame(pollPad);
    };
    rafId = requestAnimationFrame(pollPad);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(rafId);
    };
  }, [hidden, missions, selected, selectedIndex, launchingMission, triggerLaunch, engine]);

  if (!selected) return null;

  const hasSavedRun = !!(
    save.run &&
    selected.levelId &&
    (save.run.missionId === selected.id || (!save.run.missionId && save.run.level === selected.levelId))
  );

  const handleRowClick = mission => {
    if (launchingMission) return;
    if (mission.id === selected.id) {
      triggerLaunch(mission, false);
    } else {
      setNotice('');
      engine.selectMission(mission.id);
    }
  };

  return (
    <div id="missions" className="screen crt-screen" hidden={hidden}>
      <div className="crt-monitor" role="dialog" aria-label="Terminal CRT de sélection des missions">
        <span className="crt-screw tl" aria-hidden="true" />
        <span className="crt-screw tr" aria-hidden="true" />
        <span className="crt-screw bl" aria-hidden="true" />
        <span className="crt-screw br" aria-hidden="true" />

        <div className="crt-top-strip">
          <div className="crt-brand-plate">
            <span>BIO-COMMAND</span>
            <span className="crt-plate-sep" aria-hidden="true">·</span>
            <span>UNITÉ 04</span>
          </div>
          <div className="crt-leds" aria-hidden="true">
            <span className="crt-led">
              <span className="crt-led-bulb green" />
              PWR
            </span>
            <span className="crt-led">
              <span className="crt-led-bulb amber" />
              CRT
            </span>
          </div>
        </div>

        <div className="crt-bezel-cavity">
          <div className={`crt-glass${glitchMode ? ` glitch-${glitchMode}` : ''}`}>
            <div className="crt-sweep-line" aria-hidden="true" />
            <div className="crt-static-veil" aria-hidden="true" />
            <div className="crt-curve-sheen" aria-hidden="true" />

            <div className="crt-screen-content">
              <header className="crt-header">
                <h2>SÉLECTION DES MISSIONS</h2>
                <span className="crt-header-count">
                  {`VALIDÉES : ${completedCount}/${missions.length}`}
                </span>
              </header>

              <div className="crt-list" role="listbox" aria-label="Liste verticale des missions">
                {missions.map(m => {
                  const isSelected = m.id === selected.id;
                  const isLocked = m.status === MISSION_STATUS.LOCKED;
                  const isDone = m.status === MISSION_STATUS.COMPLETED;
                  const isProgress = m.status === MISSION_STATUS.IN_PROGRESS;
                  return (
                    <button
                      key={m.id}
                      ref={el => { itemRefs.current[m.id] = el; }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`crt-row${isSelected ? ' selected' : ''}${isLocked ? ' locked' : ''}${isDone ? ' done' : ''}${isProgress ? ' progress' : ''}`}
                      onClick={() => handleRowClick(m)}
                    >
                      <span className="crt-row-head">
                        <span className="crt-row-title">
                          <span className="crt-cursor" aria-hidden="true">
                            {isSelected ? '►' : ' '}
                          </span>
                          <span className="crt-row-num">{m.code}</span>
                          <span className="crt-row-name">{m.title}</span>
                        </span>
                        <span className={`crt-status ${statusClass(m.status)}`}>
                          {statusLabel(m.status)}
                        </span>
                      </span>
                      <span className="crt-row-desc">{shortDescription(m)}</span>
                      {m.completed && m.completed.time > 0 ? (
                        <span className="crt-row-record">
                          {`RELEVÉ : ${fmt(m.completed.time)}${m.completed.total > 0 ? ` · ${m.completed.got}/${m.completed.total} MIETTES` : ''}`}
                        </span>
                      ) : !m.playable && !isLocked ? (
                        <span className="crt-row-record pending">SECTEUR EN PRÉPARATION</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="crt-console-bar" aria-live="polite">
                {notice ? (
                  <span className="crt-notice">{notice}</span>
                ) : selected.status === MISSION_STATUS.LOCKED ? (
                  <span className="crt-readout muted">
                    TERMINE LA MISSION PRÉCÉDENTE POUR DÉBLOQUER CE SECTEUR.
                  </span>
                ) : !selected.playable ? (
                  <span className="crt-readout muted">
                    DOSSIER NON ENCORE DÉPLOYÉ.
                  </span>
                ) : (
                  <span className="crt-readout">
                    {`CIBLE : ${selected.code}. ${selected.title.toUpperCase()}`}
                  </span>
                )}
              </div>
            </div>

            {launchingMission ? (
              <div className="crt-boot-overlay" role="status" aria-live="assertive">
                <div className="crt-boot-box">
                  <div className="crt-boot-title">
                    {`CHARGEMENT MISSION ${launchingMission.code}...`}
                  </div>
                  <div className="crt-boot-sub">{launchingMission.title}</div>
                  <div className="crt-boot-bar">
                    <div className="crt-boot-fill" />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="crt-deck">
          <div className="crt-hw-cluster" aria-hidden="true">
            <div className="crt-vents">
              <span /><span /><span /><span /><span /><span />
            </div>
            <div className="crt-dial-wrap">
              <span className="crt-dial"><i /></span>
              <span className="crt-dial small"><i /></span>
            </div>
          </div>

          <div className="crt-btn-group">
            <button
              type="button"
              className="crt-key primary"
              data-focus=""
              disabled={!selected.canLaunch || !!launchingMission}
              onClick={() => triggerLaunch(selected, false)}
            >
              Lancer
            </button>

            {hasSavedRun ? (
              <button
                type="button"
                className="crt-key"
                disabled={!!launchingMission}
                onClick={() => triggerLaunch(selected, true)}
              >
                Reprendre
              </button>
            ) : null}

            <button
              type="button"
              className="crt-key back"
              disabled={!!launchingMission}
              onClick={() => engine.goHome()}
            >
              Retour
            </button>
          </div>

          <div className="crt-hw-right" aria-hidden="true">
            <span className="crt-power-cap">I/O</span>
          </div>
        </div>
      </div>
    </div>
  );
}
