import { DEF_KEYS, DEF_PAD, PAL, QUIPS, TS, WEAPONS } from '../../utils/constants.js';
import { fmt } from '../../utils/helpers.js';
import { loadConfig, loadSave, persistConfig, persistSave } from '../../services/SaveManager.js';
import { beep, setMuted, sfx, unlockAudio } from '../audio/AudioManager.js';
import { getRadioLine, SPEAKER_NAMES, TRAINING_RADIO } from '../data/DialoguesData.js';
import { getMissionById, getMissionByLevelId, getNextMission } from '../data/MissionsData.js';
import { airSuck, burst, clearParts, reform, splatter, suckFX, updateParts } from '../entities/Particles.js';
import { animEvent, animStep, newRig, newSlime, resetRig, skin } from '../entities/Slime.js';
import { assignPadBind, pad, readPad } from '../input/GamepadControls.js';
import { createInputManager, createInputState } from '../input/InputManager.js';
import { assignKeyBind, copyBinds, getInitialBinds, initLayoutMap, keys } from '../input/KeyboardControls.js';
import { createTouchBinder, touch } from '../input/TouchControls.js';
import { update } from '../physics/Physics.js';
import { drawBullet, resetBubble, say } from '../rendering/EffectsRenderer.js';
import { makeLevelCache } from '../rendering/EnvironmentRenderer.js';
import { healOrb, resetHpUI } from '../rendering/HUDRenderer.js';
import { drawFrame } from '../rendering/Renderer.js';
import { lifeLost, saveRun } from '../systems/CheckpointSystem.js';
import { hurt } from '../systems/CombatSystem.js';
import { openFragileMembrane } from '../systems/InteractiveSystem.js';
import {
  canStartMission,
  completeMission,
  ensureMissionSave,
  isMissionUnlocked,
  setSelectedMission
} from '../systems/MissionSystem.js';
import { finishRun } from '../systems/ProgressionSystem.js';
import { openDoor, syncWeapon, toggleSlot } from '../systems/WeaponSystem.js';
import { ACTIONS } from '../../utils/constants.js';
import { findPools } from '../world/Tiles.js';
import { cam, fitViewport, invalidateLevelCache, snapCameraToPlayer, updateCamera, viewport } from './Camera.js';
import { createGameLoop } from './GameLoop.js';
import { newGame } from './GameState.js';

export function createGameEngine(onUiChange) {
  let save = ensureMissionSave(loadSave());
  let cfg = loadConfig();
  let binds = getInitialBinds(cfg);

  let currentMissionId = 'm02_bouche';
  let S = newGame(currentMissionId);
  findPools();

  let state = 'menu';
  let activeScreen = 'menu';
  let settingsFrom = 'menu';
  let hudVisible = false;
  let intro = 0;
  let endT = 0;
  let G = '#5fe6f5';
  let shake = 0;
  let reading = null;
  let readerUi = null;
  let overStats = null;
  let endStats = null;
  let endStars = [];
  let endSummary = null;
  let selectedMissionId = save.missions.selectedId || 'm01_training';
  let trainingStatusUi = null;
  let lastTrainingUiKey = '';
  let waiting = null;
  let bindMsg = '';
  let wipedMsg = '';
  let slotKey = '';

  const inp = createInputState();

  let refs = {
    app: null,
    sa: null,
    canvas: null,
    bulle: null,
    reader: null,
    slotCanvases: [null, null, null],
    hero: null,
    gunCanvases: {},
    touch: {}
  };

  let ctx2d = null;
  let touchBinder = null;
  let resizeObserver = null;
  let globalCleanup = null;
  let loop = null;

  function emitUi() {
    onUiChange({
      state,
      activeScreen,
      settingsFrom,
      hudVisible,
      save: {
        run: save.run,
        done: save.done,
        missions: save.missions
      },
      cfg: { ...cfg },
      binds: copyBinds(binds.keys, binds.pad),
      waiting: waiting ? { ...waiting } : null,
      bindMsg,
      wipedMsg,
      selectedMissionId,
      trainingStatus: trainingStatusUi,
      reader: readerUi,
      overStats,
      endStats,
      endStars,
      endSummary,
      slots: S.slots.map(s => (s ? { ...s } : null)),
      activeSlot: S.active
    });
  }

  function triggerTrainingRadio(key, nextTip) {
    if (!S.isTraining || !S.training) return;
    const tr = S.training;
    let changed = false;
    if (nextTip && tr.currentTip !== nextTip) {
      tr.currentTip = nextTip;
      changed = true;
    }
    if (key && TRAINING_RADIO[key] && !tr.seenRadio[key]) {
      tr.seenRadio[key] = true;
      tr.radioText = TRAINING_RADIO[key].text;
      tr.radioSpeaker = TRAINING_RADIO[key].speaker || 'general';
      tr.radioTimer = key === 'bossDefeated' ? 340 : 250;
      changed = true;
    }
    if (changed) syncTrainingUi(true);
  }

  function triggerMissionRadio(key, duration = 260, nextTip = null) {
    if (S.isTraining) {
      triggerTrainingRadio(key, nextTip);
      return;
    }
    if (!S.missionRadio) return;
    const mr = S.missionRadio;
    let changed = false;
    if (nextTip && mr.tip !== nextTip) {
      mr.tip = nextTip;
      changed = true;
    }
    if (key && !mr.seen[key]) {
      const line = getRadioLine(S.missionId, key);
      if (line) {
        mr.seen[key] = true;
        mr.text = line.text;
        mr.speaker = line.speaker || 'general';
        mr.timer = duration;
        changed = true;
      }
    }
    if (changed) syncTrainingUi(true);
  }

  function getMissionObjectiveTip() {
    if (S.objTotal > 0) {
      const label = S.missionId === 'm04_immunite' ? 'Centres' : 'Foyers';
      const done = S.objDestroyed || 0;
      if (done >= S.objTotal) return `${label} : ${done}/${S.objTotal} · Porte du boss ouverte`;
      return `${label} : ${done}/${S.objTotal}`;
    }
    if (S.fragments && S.fragments.length > 0) {
      return `Fragments génétiques : ${S.fragGot || 0}/${S.fragments.length}`;
    }
    return '';
  }

  function syncTrainingUi(force) {
    let next = null;
    if (S.isTraining && S.training) {
      const tr = S.training;
      const sp = tr.radioSpeaker || 'general';
      next = {
        radioText: tr.radioTimer > 0 ? tr.radioText : '',
        radioSpeaker: sp,
        radioSpeakerLabel: SPEAKER_NAMES[sp] || 'Général',
        currentTip: tr.currentTip || ''
      };
    } else if (S.missionRadio) {
      const mr = S.missionRadio;
      const sp = mr.speaker || 'general';
      const tip = getMissionObjectiveTip() || '';
      if (mr.timer > 0 || tip) {
        next = {
          radioText: mr.timer > 0 ? mr.text : '',
          radioSpeaker: sp,
          radioSpeakerLabel: SPEAKER_NAMES[sp] || 'Général',
          currentTip: tip
        };
      }
    }
    if (!next) {
      if (trainingStatusUi) {
        trainingStatusUi = null;
        lastTrainingUiKey = '';
        if (force) emitUi();
      }
      return;
    }
    const key = `${next.radioSpeaker}|${next.radioText}|${next.currentTip}`;
    if (force || key !== lastTrainingUiKey) {
      lastTrainingUiKey = key;
      trainingStatusUi = next;
      emitUi();
    }
  }

  function updateReaderPosition() {
    if (!reading || !refs.bulle || !refs.canvas || !refs.app) return;
    const b = refs.bulle;
    const r = refs.canvas.getBoundingClientRect();
    const a = refs.app.getBoundingClientRect();
    const sc = r.width / viewport.VW;
    const px = r.left - a.left + (reading.g.x - cam.x) * sc;
    const py = r.top - a.top + (reading.g.y - cam.y - 30) * sc;
    const w = b.offsetWidth;
    const h = b.offsetHeight;
    const x = Math.max(12, Math.min(a.width - w - 12, px - w / 2));
    const y = Math.max(12, Math.min(a.height - h - 24, py - h - 16));
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.setProperty('--tail', Math.max(22, Math.min(w - 22, px - x)) + 'px');
  }

  function syncReaderUi() {
    if (!reading) {
      readerUi = null;
      return;
    }
    const pages = reading.g.pages;
    const txt = pages[reading.page];
    const shownCount = Math.floor(reading.n);
    readerUi = {
      shown: txt.slice(0, shownCount),
      rest: txt.slice(shownCount),
      full: txt,
      page: reading.page,
      total: pages.length,
      last: reading.page === pages.length - 1
    };
  }

  function openSign(g) {
    if (state !== 'play') return;
    reading = { g, page: 0, n: 0, at: performance.now() };
    g.read = true;
    state = 'read';
    resetBubble();
    keys.clear();
    pad.held = {};
    touch.jump = touch.abs = false;
    inp.jumpPressed = false;
    if (touchBinder) {
      touchBinder.resetStick();
      touchBinder.resetHeld();
    }
    if (S.sl.onGround) S.sl.vx = 0;
    syncReaderUi();
    emitUi();
    beep(520, 0.08, 'triangle', 0.06, 700);
    requestAnimationFrame(() => {
      updateReaderPosition();
      if (refs.reader) refs.reader.focus({ preventScroll: true });
    });
  }

  function setPage() {
    reading.n = 0;
    syncReaderUi();
    emitUi();
    requestAnimationFrame(updateReaderPosition);
  }

  function typeStep(d) {
    if (!reading) return;
    const txt = reading.g.pages[reading.page];
    const prevCount = Math.floor(reading.n);
    reading.n = Math.min(txt.length, reading.n + d);
    const nextCount = Math.floor(reading.n);
    if (nextCount !== prevCount || d === 0) {
      syncReaderUi();
      emitUi();
    }
    updateReaderPosition();
  }

  function advanceSign() {
    if (!reading || performance.now() - reading.at < 220) return;
    const txt = reading.g.pages[reading.page];
    reading.at = performance.now();
    if (reading.n < txt.length) {
      typeStep(txt.length);
      return;
    }
    if (++reading.page >= reading.g.pages.length) {
      closeSign();
      return;
    }
    setPage();
    beep(640, 0.06, 'triangle', 0.05);
  }

  function closeSign() {
    reading = null;
    readerUi = null;
    if (state === 'read') state = 'play';
    keys.clear();
    inp.jumpPressed = false;
    inputManager.syncKeys();
    emitUi();
  }

  function tryRead() {
    if (state === 'play' && S.near && !S.dead && !S.sl.ride && !S.sl.held) {
      openSign(S.near);
    }
  }

  function drawSlotCanvas(i) {
    const cv2 = refs.slotCanvases[i];
    if (!cv2) return;
    const s = S.slots[i];
    const c = cv2.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv2.width, cv2.height);
    if (s) {
      c.setTransform(4, 0, 0, 4, 0, 0);
      drawBullet(c, 13, 8, 1, 0, s.w, 0);
    }
  }

  function drawSlots() {
    const key = JSON.stringify([S.slots, S.active]);
    if (key === slotKey) return;
    slotKey = key;
    for (let i = 0; i < 3; i++) drawSlotCanvas(i);
    emitUi();
  }

  function showOver() {
    state = 'over';
    overStats = {
      crumbs: `${S.got}/${S.total}`,
      time: fmt(S.frames)
    };
    activeScreen = 'over';
    hudVisible = false;
    emitUi();
  }

  function buildMissionSummary(missionId) {
    const m = getMissionById(missionId);
    const next = getNextMission(missionId);
    const nextUnlocked = next && next.playable && isMissionUnlocked(save, next.id);
    if (missionId === 'm01_training') {
      const tr = S.training || {};
      const checks = [tr.moved, tr.jumped, tr.absorbed, tr.shot, tr.membraneBroken, tr.stickOrBounced || tr.squeezed, tr.bossDefeated, tr.reachedExit];
      const done = checks.filter(Boolean).length;
      return {
        missionId,
        kicker: 'Simulation validée',
        title: "Entraînement terminé",
        tagline: nextUnlocked
          ? "Une anomalie brève a été relevée… mais la Mission 02 est débloquée."
          : "Simulation enregistrée.",
        nextMissionId: nextUnlocked ? next.id : null,
        nextMissionLabel: nextUnlocked ? `Mission ${next.code}` : null,
        stats: {
          crumbs: `${done}/${checks.length}`,
          crumbsLabel: 'modules',
          deaths: `${S.deaths}`,
          deathsLabel: 'erreurs',
          time: fmt(S.frames)
        }
      };
    }
    if (missionId === 'm03_oesophage') {
      return {
        missionId,
        kicker: 'Mission 03 terminée',
        title: 'Conduit purgé',
        tagline: "Des traces génétiques anormales ont été signalées. Le Général exige leur destruction.",
        nextMissionId: nextUnlocked ? next.id : null,
        nextMissionLabel: nextUnlocked ? `Mission ${next.code}` : null,
        stats: {
          crumbs: `${S.objDestroyed || 0}/${S.objTotal || 3}`,
          crumbsLabel: 'foyers',
          deaths: `${S.deaths}`,
          deathsLabel: 'éclaboussures',
          time: fmt(S.frames)
        }
      };
    }
    if (missionId === 'm04_immunite') {
      return {
        missionId,
        kicker: 'Mission 04 terminée',
        title: 'Riposte brisée',
        tagline: "Ta signature génétique n'est pas naturelle. Quelqu'un l'a modifiée délibérément.",
        nextMissionId: nextUnlocked ? next.id : null,
        nextMissionLabel: nextUnlocked ? `Mission ${next.code}` : null,
        stats: {
          crumbs: `${S.objDestroyed || 0}/${S.objTotal || 3}`,
          crumbsLabel: 'centres',
          deaths: `${S.deaths}`,
          deathsLabel: 'éclaboussures',
          time: fmt(S.frames)
        }
      };
    }
    if (missionId === 'm05_noyau') {
      return {
        missionId,
        kicker: 'Chapitre I terminé',
        title: "Cœur de l'Anomalie",
        archiveLine: 'PROJET : PARASITE — SUJET EXPÉRIMENTAL ACTIVÉ.',
        tagline: "Fin du Chapitre I. Le silence du Général en dit beaucoup trop.",
        nextMissionId: null,
        nextMissionLabel: null,
        stats: {
          crumbs: `${S.fragGot || 0}/${(S.fragments && S.fragments.length) || 5}`,
          crumbsLabel: 'fragments',
          deaths: `${S.deaths}`,
          deathsLabel: 'éclaboussures',
          time: fmt(S.frames)
        }
      };
    }
    return {
      missionId,
      kicker: m ? `${m.shortTitle} conquise` : 'La Bouche conquise',
      title: 'Langue sous contrôle',
      tagline: "Le gamin tire la langue à sa maîtresse. Il n'a rien décidé.",
      nextMissionId: nextUnlocked ? next.id : null,
      nextMissionLabel: nextUnlocked ? `Mission ${next.code}` : null,
      stats: {
        crumbs: `${S.got}/${S.total}`,
        crumbsLabel: 'miettes',
        deaths: `${S.deaths}`,
        deathsLabel: 'éclaboussures',
        time: fmt(S.frames)
      }
    };
  }

  function openSummaryScreen() {
    const summary = buildMissionSummary(S.missionId || 'm02_bouche');
    endSummary = summary;
    endStats = summary.stats;
    state = 'end';
    activeScreen = 'end';
    hudVisible = false;
    emitUi();
  }

  function showEnd() {
    openSummaryScreen();
  }

  function handle(e) {
    const sl = S.sl;
    animEvent(e.t, e.a, e.b, S);
    switch (e.t) {
      case 'jump':
        sfx.jump();
        burst(sl.x, sl.y - 1, 5, G, { a0: 3.4, spread: 2.5, v: 1.6, r: 1.8 });
        if (S.isTraining && S.training && !S.training.jumped) {
          S.training.jumped = true;
          triggerTrainingRadio('jumped', "Maintiens Avaler près des miettes et de la poche énergétique.");
        }
        break;
      case 'land': sfx.land(e.a); burst(sl.x, sl.y - 1, Math.min(10, 3 + e.a), G, { a0: 3.3, spread: 2.7, v: 1.8 + e.a * 0.15, r: 1.9 }); break;
      case 'bounce':
        sfx.bounce();
        burst(e.a, e.b - 2, 12, '#ff8fc3', { a0: 3.5, spread: 2.4, v: 3, r: 2 });
        if (S.isTraining && S.training) {
          S.training.stickOrBounced = true;
          triggerTrainingRadio('stickOrBounce', "Rejoins le portail d'extraction à droite.");
        }
        break;
      case 'crumb': sfx.crumb(); burst(e.a, e.b, 8, '#ffe48a', { v: 2, r: 1.6, g: 0.02, life: 26 }); break;
      case 'inflate': sfx.inflate(); for (let i = 0; i < 8; i++) airSuck(sl.x, sl.y - sl.h / 2, sl.w / 2); break;
      case 'deflate': sfx.deflate(); say('Plus d\'air... pschiiit.', 90); burst(sl.x, sl.y - sl.h / 2, 8, 'rgba(235,250,255,.9)', { v: 1.6, r: 1.4, g: -0.01 }); break;
      case 'stick':
        sfx.stick();
        burst(sl.x, sl.y - sl.h / 2, 5, G, { v: 1, r: 1.5 });
        if (S.isTraining && S.training) {
          S.training.stickOrBounced = true;
          triggerTrainingRadio('stickOrBounce', "Teste le tremplin élastique ou le passage bas.");
        }
        break;
      case 'peel': sfx.peel(); burst(sl.x, sl.y - sl.h / 2, 5, G, { a0: 1, spread: 2, v: 1, r: 1.5 }); break;
      case 'squeeze':
        sfx.squeeze();
        burst(sl.x, sl.y - sl.h / 2, 4, G, { v: 1.2, r: 1.6 });
        if (S.isTraining && S.training) {
          S.training.squeezed = true;
          triggerTrainingRadio('squeezed', "Rejoins le portail d'extraction à droite.");
        }
        break;
      case 'splash': sfx.splash(); burst(sl.x, sl.y - sl.h, 10, 'rgba(210,248,255,.95)', { a0: 3.5, spread: 2.4, v: 2.4, r: 1.6 }); break;
      case 'stomp':
        sfx.stomp();
        burst(e.a, e.b, 14, '#a36cf0', { v: 2.6, r: 2.2 });
        say('Pop ! Désolé, petite bactérie.', 120);
        if (S.isTraining && S.training) {
          S.training.killed = true;
          triggerTrainingRadio('killed', "Perce la membrane devant toi avec le Plasma ou l'Aiguille.");
        }
        break;
      case 'checkpoint': saveRun(save, S); sfx.cp(); burst(e.a, e.b - 10, 10, '#ffe47a', { v: 2, r: 1.6, g: 0.02, life: 40 }); burst(e.a, e.b - 12, 8, '#85f7bc', { v: 1.8, r: 1.5, g: -0.02, life: 44 }); say('Bourgeon éveillé ! Position sauvée.', 140); emitUi(); break;
      case 'inhale': sfx.inhale(); break;
      case 'pulled': sfx.pulled(); break;
      case 'gulp':
        sfx.gulp();
        burst(sl.x, sl.y - sl.h * 0.4, 6, G, { a0: 4.7, spread: 2.6, v: 1.1, r: 1.3, g: 0.02, life: 26 });
        if (e.a === 2) say('Glou ! Bactérie : très acide. Miam.', 110);
        if (S.isTraining && S.training) {
          S.training.absorbed = true;
          triggerTrainingRadio('absorbed', "Avance vers la cible simulée et utilise Tirer.");
        }
        break;
      case 'resist': sfx.resist(); say('Beurk ! Trop coriace pour moi.', 110); break;
      case 'coil': sfx.coil(); break;
      case 'spring': sfx.spring(e.a); burst(sl.x, sl.y - 1, 14, G, { a0: 1.57, spread: 2.8, v: 2.4, r: 2, g: 0.06 }); break;
      case 'hurt':
        sfx.hurt();
        burst(sl.x, sl.y - sl.h / 2, 12, G, { v: 2.8, r: 2, g: 0.18 });
        if (e.a === 1) say('Aïe. Plus qu\'un cran !', 100);
        if (S.isTraining && S.training) triggerTrainingRadio('hurt');
        break;
      case 'heal': sfx.heal(); healOrb(sl.x - cam.x, sl.y - sl.h / 2 - cam.y); burst(e.a, e.b, 12, '#9dffbd', { v: 1.8, r: 1.6, g: -0.03, life: 40 }); break;
      case 'gameover': sfx.die(); showOver(); break;
      case 'toxic': sfx.toxic(); break;
      case 'ductIn': sfx.duct(e.a); burst(sl.x, sl.y - 8, 10, e.a === 'nerf' ? '#ffe27a' : e.a === 'vaisseau' ? '#ff6b73' : '#bfefff', { v: 2, r: 1.6, g: 0 }); break;
      case 'ductOut': sfx.ductOut(); burst(sl.x, sl.y - 8, 16, e.a === 'nerf' ? '#ffe27a' : e.a === 'vaisseau' ? '#ff6b73' : '#bfefff', { v: 2.8, r: 2, g: 0.1 }); break;
      case 'alert': sfx.alert(); break;
      case 'shoot': sfx.pulled(); break;
      case 'glued': sfx.resist(); say('Des anticorps ! Je colle, je ralentis.', 100); break;
      case 'drip': burst(e.a, e.b - 2, 5, '#ffd36b', { a0: 3.6, spread: 2.2, v: 1.4, r: 1.3 }); break;
      case 'engulf': sfx.gulp(); say('Il m\'a gobé !', 60); break;
      case 'spit': sfx.spring(0.3); burst(sl.x, sl.y - 8, 18, '#d9a3cf', { v: 3, r: 2.2 }); break;
      case 'rumble': sfx.rumble(); break;
      case 'slam': sfx.slam(); shake = cfg.shake ? 14 : 0; burst(e.a, e.b - 2, 22, '#fff0d8', { a0: 3.4, spread: 2.6, v: 3.4, r: 2 }); break;
      case 'crushMacro': burst(e.a, e.b, 40, '#d9a3cf', { v: 3.6, r: 2.8, life: 60 }); say('Macrophage en purée. La gorge est à moi.', 160); break;
      case 'talk': say(e.a, 230); break;
      case 'sign': openSign(e.a); break;
      case 'fire':
        beep(e.a === 'braise' ? 150 : e.a === 'aiguille' ? 900 : 520, 0.07, 'square', 0.025, e.a === 'braise' ? 60 : 220);
        sl.sqv += 0.02;
        if (S.isTraining && S.training) S.training.shot = true;
        break;
      case 'hit': beep(300, 0.05, 'triangle', 0.04, 180); burst(e.a, e.b, 4, '#fff', { v: 1.4, r: 1.3, life: 14 }); break;
      case 'spark': burst(e.a, e.b, 3, PAL[e.c].mid, { v: 1, r: 1.2, life: 12 }); break;
      case 'kill':
        beep(240, 0.12, 'square', 0.05, 70);
        burst(e.a, e.b, 16, e.c === 'tir' ? '#7de3a3' : e.c === 'saut' ? '#ffd056' : '#d7b3ff', { v: 2.8, r: 2.2, life: 34 });
        if (S.isTraining && S.training) {
          S.training.killed = true;
          triggerTrainingRadio('killed', "Perce la membrane fragile devant toi.");
        }
        break;
      case 'boom': sfx.slam(); shake = cfg.shake ? 6 : 0; burst(e.a, e.b, 30, '#ff8a1f', { v: 3.8, r: 2.6, g: 0.03 }); burst(e.a, e.b, 14, '#ffe27a', { v: 2, r: 2 }); break;
      case 'weapon': beep(e.a === 'plasma' ? 340 : 620, 0.1, 'triangle', 0.07, e.a === 'plasma' ? 220 : 900); skin(e.a); G = PAL[e.a].mid; burst(sl.x, sl.y - sl.h / 2, 14, PAL[e.a].mid, { v: 2.4, r: 2 }); break;
      case 'pickup': sfx.cp(); say(WEAPONS[e.a].nom + ' en réserve !', 80); burst(e.b, e.c, 16, PAL[e.a].mid, { v: 2.4, r: 2 }); break;
      case 'shield': {
        const sc = (PAL[e.c] || PAL.plasma).mid;
        beep(1200, 0.05, 'square', 0.03, 1500);
        burst(e.a, e.b, 5, sc, { v: 1.6, r: 1.5, life: 16 });
        break;
      }
      case 'door': {
        const dk = e.c === 'gardiens' || e.c === 'boss' ? 'traqueur' : e.c === 'objectifs' ? 'braise' : e.c;
        const dc = (PAL[dk] || PAL.plasma).mid;
        sfx.slam();
        shake = cfg.shake ? 8 : 0;
        for (let y = 6; y < 22; y += 2) burst(e.a, y * TS, 6, dc, { v: 2.6, r: 2.6, g: 0.05 });
        break;
      }
      case 'bossIntro':
        sfx.rumble();
        shake = cfg.shake ? 7 : 0;
        triggerMissionRadio('bossIntro', 280);
        break;
      case 'bossPhase':
        sfx.slam();
        shake = cfg.shake ? 9 : 0;
        if (e.b === 2) triggerMissionRadio('bossPhase2', 260);
        else if (e.b === 3) triggerMissionRadio('bossPhase3', 260);
        break;
      case 'bossDefeated':
        sfx.win();
        shake = cfg.shake ? 12 : 0;
        burst(e.b, e.c, 36, '#ffe27a', { v: 3.4, r: 2.6, life: 56 });
        if (S.isTraining && S.training) S.training.bossDefeated = true;
        triggerMissionRadio('bossDefeated', S.missionId === 'm05_noyau' ? 420 : 340);
        break;
      case 'objDestroyed':
        sfx.slam();
        shake = cfg.shake ? 8 : 0;
        triggerMissionRadio(`obj${e.a}`, 260);
        syncTrainingUi(true);
        break;
      case 'fragment':
        sfx.cp();
        burst(e.c, S.sl.y - 12, 20, '#9efff0', { v: 2.6, r: 2, life: 42 });
        if (e.a === 1) triggerMissionRadio('frag1', 260);
        else if (e.a === 3) triggerMissionRadio('frag3', 280);
        else if (e.a >= e.b) triggerMissionRadio('frag5', 280);
        syncTrainingUi(true);
        break;
      case 'spawnMinion':
        burst(e.a, e.b, 8, '#b8f04a', { v: 1.8, r: 1.5, life: 22 });
        break;
      case 'medicHeal':
        burst(e.a, e.b, 10, '#6effb0', { v: 1.8, r: 1.6, g: -0.02, life: 28 });
        break;
      case 'zonePulse':
        hurt(S, 'confinement', e.a);
        break;
      case 'membraneHit': sfx.peel(); burst(e.a, e.b, 8, '#ff9ec4', { v: 2.1, r: 1.7, g: 0.05, life: 22 }); break;
      case 'membraneBreak': {
        sfx.slam();
        shake = cfg.shake ? 5 : 0;
        const span = Math.max(32, e.c || 64);
        for (let o = -span * 0.35; o <= span * 0.35; o += 24) {
          burst(e.a, e.b + o, 10, '#ff8eb8', { v: 2.6, r: 2.1, g: 0.06, life: 30 });
        }
        burst(e.a, e.b, 10, '#ffe3ef', { v: 2, r: 1.6, life: 24 });
        if (S.isTraining && S.training) {
          S.training.membraneBroken = true;
          triggerTrainingRadio('membraneBroken', "Teste l'adhérence contre la gencive ou le passage bas.");
        }
        break;
      }
      case 'pouchAbsorb':
        burst(e.a, e.b, 10, e.c === 'vitalite' ? '#ffca64' : '#6af3ff', { v: 2, r: 1.7, life: 26 });
        if (S.isTraining && S.training) {
          S.training.absorbed = true;
          triggerTrainingRadio('absorbed', "Avance vers la cible simulée et tire.");
        }
        break;
      case 'hazardWarn':
        beep(e.c === 'pouch' ? 390 : 280, 0.08, 'triangle', 0.03, e.c === 'pouch' ? 520 : 220);
        burst(e.a, e.b, 5, e.c === 'mucus' ? '#6cfaff' : e.c === 'acid' ? '#d8ff4d' : '#ff8cb3', { v: 1.4, r: 1.4, life: 18 });
        break;
      case 'hazardClamp':
        sfx.peel();
        burst(e.a, e.b, 7, '#ff6e9c', { v: 1.8, r: 1.6, life: 20 });
        break;
      case 'hazardJet': {
        const jh = e.c;
        const dx = jh && jh.dir === 'right' ? 1 : jh && jh.dir === 'left' ? -1 : 0;
        const dy = jh && jh.dir === 'down' ? 1 : jh && jh.dir === 'up' ? -1 : 0;
        const col = jh && jh.jetKind === 'mucus' ? '#70f7f0' : '#ccf53d';
        burst(e.a + dx * 10, e.b + dy * 10, 4, col, { v: 2.2, r: 1.6, g: 0.05, life: 18 });
        break;
      }
      case 'hazardPush':
        sfx.splash();
        burst(e.a, e.b, 8, '#7af7ff', { v: 2.2, r: 1.7, life: 22 });
        break;
      case 'hazardBurst':
        sfx.slam();
        shake = cfg.shake ? 5 : 0;
        burst(e.a, e.b, 20, '#ff8e3c', { v: 3.2, r: 2.1, g: 0.07, life: 30 });
        burst(e.a, e.b, 12, '#ffe066', { v: 2.2, r: 1.6, g: 0.04, life: 24 });
        break;
      case 'empty': sfx.deflate(); say('Plus de munitions.', 70); break;
      case 'hop': beep(200, 0.09, 'sine', 0.04, 380); break;
      case 'beat': beep(70, 0.14, 'sine', 0.12, 45); break;
      case 'die': lifeLost(save, S); sfx.die(); splatter(sl.x, sl.y - sl.h / 2, sl.w, sl.h); say(QUIPS[Math.floor(Math.random() * QUIPS.length)], 90); emitUi(); break;
      case 'respawn': reform(S.sl.x, S.sl.y - 9); break;
      case 'win':
        sfx.win();
        burst(sl.x, sl.y - 10, 30, S.isTraining ? '#82f7a0' : '#ffe27a', { v: 3, r: 2, g: 0.05, life: 60 });
        if (S.isTraining) {
          if (S.training) S.training.reachedExit = true;
          const tr = S.training || {};
          const checks = [tr.moved, tr.jumped, tr.absorbed, tr.shot, tr.membraneBroken, tr.stickOrBounced || tr.squeezed, tr.bossDefeated, tr.reachedExit];
          completeMission(save, 'm01_training', {
            time: S.frames,
            got: S.got,
            total: S.total,
            deaths: S.deaths,
            objectivesDone: checks.filter(Boolean).length,
            objectivesTotal: checks.length
          });
          setSelectedMission(save, 'm02_bouche');
          selectedMissionId = 'm02_bouche';
          say('Simulation bouclée ! Direction le vrai terrain.', 200);
          endStars = [true, true, S.deaths === 0];
        } else if (S.missionId === 'm02_bouche') {
          say('La gorge ! Le gamin n\'a rien vu venir.', 200);
          endStars = finishRun(save, S);
          setSelectedMission(save, 'm03_oesophage');
          selectedMissionId = 'm03_oesophage';
        } else {
          const objDone = S.objTotal > 0 ? (S.objDestroyed || 0) : (S.fragGot || 0);
          const objTot = S.objTotal > 0 ? S.objTotal : ((S.fragments && S.fragments.length) || 0);
          completeMission(save, S.missionId, {
            time: S.frames,
            got: S.got,
            total: S.total,
            deaths: S.deaths,
            objectivesDone: objDone,
            objectivesTotal: objTot
          });
          const next = getNextMission(S.missionId);
          if (next) {
            setSelectedMission(save, next.id);
            selectedMissionId = next.id;
          }
          if (S.missionId === 'm05_noyau') {
            triggerMissionRadio('archiveEnd', 360);
            say('PROJET : PARASITE…', 240);
          } else {
            say('Secteur sécurisé !', 180);
          }
          endStars = [true, objTot > 0 ? objDone >= objTot : S.got >= Math.ceil(S.total * 0.6), S.deaths === 0];
        }
        endT = 1;
        emitUi();
        break;
    }
  }

  function useSlot(i) {
    if (state === 'play' && !S.dead && toggleSlot(S, i)) {
      S.events.forEach(handle);
      S.events.length = 0;
      drawSlots();
    }
  }

  function freshWorld(missionId = currentMissionId) {
    currentMissionId = missionId || 'm02_bouche';
    S = newGame(currentMissionId);
    findPools();
    invalidateLevelCache();
    resetRig(newRig());
    resetHpUI();
    clearParts();
    keys.clear();
    reading = null;
    readerUi = null;
    trainingStatusUi = null;
    lastTrainingUiKey = '';
    resetBubble();
    shake = 0;
    slotKey = '';
    inp.jumpPressed = false;
    if (touchBinder) touchBinder.resetStick();
  }

  function startGame(resume, missionOverride) {
    let targetMission = missionOverride;
    if (!targetMission) {
      if (resume === true && save.run) {
        const legacy = save.run.level ? getMissionByLevelId(save.run.level) : null;
        targetMission = save.run.missionId || (legacy ? legacy.id : 'm02_bouche');
      } else {
        targetMission = 'm02_bouche';
      }
    }
    freshWorld(targetMission);
    const matchesRun = save.run && (
      save.run.missionId === targetMission ||
      (!save.run.missionId && save.run.level === S.levelId)
    );
    const r = resume === true && matchesRun ? save.run : null;
    if (r) {
      r.got.forEach(i => { if (S.crumbs[i]) { S.crumbs[i].got = true; S.got++; } });
      r.nut.forEach(i => { if (S.nutrients[i]) S.nutrients[i].got = true; });
      r.cps.forEach(i => { if (S.checkpoints[i]) S.checkpoints[i].on = true; });
      r.signs.forEach(i => { if (S.signs[i]) S.signs[i].read = true; });
      S.talks.forEach(t => { t.done = true; });
      (r.doors || []).forEach(i => { if (S.doors[i]) openDoor(S, S.doors[i]); });
      (r.brokenMembranes || []).forEach(i => { if (S.interactives && S.interactives[i]) openFragileMembrane(S, S.interactives[i]); });
      (r.absorbedPouches || []).forEach(i => { if (S.interactives && S.interactives[i]) S.interactives[i].absorbed = true; });
      (r.destroyedNodes || []).forEach(i => {
        const node = S.enemies && S.enemies[i];
        if (node && node.kind === 'node_obj' && node.alive) {
          node.alive = false;
          S.objDestroyed = (S.objDestroyed || 0) + 1;
        }
      });
      if (S.objTotal && S.objDestroyed >= S.objTotal) {
        for (const d of S.doors) {
          if (!d.open && d.need === 'objectifs') openDoor(S, d);
        }
      }
      (r.collectedFragments || []).forEach(i => {
        const f = S.fragments && S.fragments[i];
        if (f && !f.got) {
          f.got = true;
          S.fragGot = (S.fragGot || 0) + 1;
        }
      });
      if (r.bossDefeated) {
        S.bossDefeated = true;
        for (const e of S.enemies) {
          if (e.kind && e.kind.startsWith('boss_')) e.alive = false;
        }
        for (const d of S.doors) {
          if (!d.open && d.need === 'boss') openDoor(S, d);
        }
      }
      if (r.slots) {
        S.slots = r.slots.map(s => (s ? { ...s } : null));
        S.active = r.active;
        syncWeapon(S);
      }
      S.events.length = 0;
      S.lives = r.lives;
      S.deaths = r.deaths;
      S.frames = r.frames;
      S.cp = { ...r.cp };
      S.sl = newSlime(r.cp.x, r.cp.y);
      S.sl.spawn = 0;
    }
    state = 'play';
    activeScreen = null;
    hudVisible = true;
    intro = r ? 90 : 200;
    endT = 0;
    endSummary = null;
    snapCameraToPlayer(S);
    unlockAudio();
    if (!r) saveRun(save, S);
    slotKey = '';
    if (!S.isTraining && S.missionRadio && !S.missionRadio.seen.start) {
      triggerMissionRadio('start', 260);
    }
    syncTrainingUi(false);
    emitUi();
    requestAnimationFrame(() => drawSlots());
  }

  function launchMission(missionId, resume = false) {
    if (!canStartMission(save, missionId)) return;
    setSelectedMission(save, missionId);
    selectedMissionId = missionId;
    startGame(resume, missionId);
  }

  function restartCurrentMission() {
    const target = S.missionId || selectedMissionId || 'm01_training';
    startGame(false, target);
  }

  function openMissions() {
    if (state !== 'menu') freshWorld('m02_bouche');
    state = 'menu';
    activeScreen = 'missions';
    hudVisible = false;
    selectedMissionId = save.missions.selectedId || 'm01_training';
    emitUi();
  }

  function selectMission(id) {
    if (!getMissionById(id)) return;
    selectedMissionId = id;
    setSelectedMission(save, id);
    emitUi();
  }

  function goHome() {
    freshWorld('m02_bouche');
    state = 'menu';
    activeScreen = 'menu';
    hudVisible = false;
    emitUi();
  }

  function openArsenal() {
    activeScreen = 'arsenal';
    emitUi();
  }

  function openSettings(from) {
    settingsFrom = from;
    wipedMsg = '';
    activeScreen = 'settings';
    emitUi();
  }

  function closeSettings() {
    if (settingsFrom === 'pause') {
      activeScreen = 'pause';
      emitUi();
    } else {
      goHome();
    }
  }

  function openBinds() {
    waiting = null;
    bindMsg = '';
    activeScreen = 'binds';
    emitUi();
  }

  function closeBinds() {
    waiting = null;
    activeScreen = 'settings';
    emitUi();
  }

  function togglePause(force) {
    if (state === 'play') {
      state = 'pause';
      activeScreen = 'pause';
      emitUi();
    } else if (state === 'pause' && !force) {
      state = 'play';
      activeScreen = null;
      emitUi();
    }
  }

  function fitControls() {
    if (!refs.app) return;
    refs.app.style.setProperty(
      '--cs',
      String(Math.min([0.86, 1, 1.18][cfg.size], refs.app.clientWidth / 360, refs.app.clientHeight / 380))
    );
  }

  function applyCfg(patch) {
    cfg = Object.assign({}, cfg, patch);
    setMuted(!cfg.sound);
    if (refs.app) refs.app.classList.toggle('left', cfg.left);
    fitControls();
    persistConfig(cfg);
    emitUi();
  }

  function toggleSound() {
    applyCfg({ sound: !cfg.sound });
    unlockAudio();
    beep(660, 0.1, 'triangle', 0.08);
  }

  function wipeProgress() {
    save = ensureMissionSave({ run: null, done: {} });
    selectedMissionId = 'm01_training';
    persistSave(save);
    wipedMsg = 'Progression effacée.';
    emitUi();
  }

  function saveBinds() {
    cfg.keys = binds.keys;
    cfg.pad = binds.pad;
    persistConfig(cfg);
  }

  function startWaitBind(a, i) {
    waiting = { a, i };
    bindMsg = i === 'pad' ? 'Appuie sur un bouton de la manette.' : 'Appuie sur une touche.';
    emitUi();
  }

  function cancelWaitBind() {
    waiting = null;
    bindMsg = '';
    emitUi();
  }

  function assignBind(value) {
    if (!waiting) return;
    const { a, i } = waiting;
    const lost = i === 'pad' ? assignPadBind(binds, a, value) : assignKeyBind(binds, a, i, value);
    waiting = null;
    saveBinds();
    bindMsg = lost ? `« ${ACTIONS.find(x => x[0] === lost)[1]} » a perdu cette touche.` : '';
    emitUi();
  }

  function resetBinds() {
    binds = copyBinds(DEF_KEYS, DEF_PAD);
    waiting = null;
    saveBinds();
    bindMsg = 'Touches par défaut rétablies.';
    emitUi();
  }

  function padCapture(button) {
    if (!waiting || waiting.i !== 'pad') return false;
    if (button < 12 || button > 15) assignBind(button);
    return true;
  }

  const inputManager = createInputManager(
    () => ({
      S,
      state,
      activeScreen,
      binds,
      waiting,
      togglePause,
      useSlot,
      tryRead,
      closeSign,
      advanceSign,
      closeBinds,
      closeSettings,
      goHome,
      cancelWaitBind,
      assignBind
    }),
    inp
  );

  function onTick(dt, acc, tick) {
    readPad(
      binds,
      padCapture,
      () => {
        if (state === 'read') { advanceSign(); return true; }
        return false;
      },
      inputManager.press
    );
    drawSlots();
    if (state === 'play' || state === 'end' || state === 'menu' || state === 'read') {
      acc += dt;
      while (acc >= 1 / 60) {
        acc -= 1 / 60;
        if (state === 'play' || state === 'end') {
          inputManager.syncKeys();
          update(S, inp);
          for (const e of S.events) handle(e);
          S.events.length = 0;
          animStep(S, inp);
        } else if (state === 'read') {
          animStep(S, { left: false, right: false, up: false, down: false, jump: false });
          typeStep(1.4);
        } else {
          S.sl.spawn = 1;
          S.sl.onGround = true;
          animStep(S, { left: false, right: false, up: false, down: false, jump: false });
        }
        updateParts();
        if (intro > 0) intro--;
        if (state === 'play' && S.won && endT > 0 && ++endT > 95) showEnd();
        if (state === 'play' && S.isTraining && S.training) {
          if (!S.training.moved && Math.abs(S.sl.x - 4 * TS) > 22) {
            S.training.moved = true;
          }
          if (S.sl.x >= 68 * TS && !S.training.seenRadio.gauntlet) {
            triggerTrainingRadio('gauntlet', "Franchis le parcours combiné jusqu'à l'arène.");
          }
          if (S.sl.x >= 119 * TS && !S.training.seenRadio.nearExit) {
            triggerTrainingRadio('nearExit', "Franchis le portail lumineux pour valider la simulation.");
          }
          if (S.training.radioTimer > 0) {
            S.training.radioTimer--;
            if (S.training.radioTimer === 0) syncTrainingUi(false);
          }
        } else if (state === 'play' && S.missionRadio) {
          if (S.missionId === 'm02_bouche') {
            if (S.sl.x >= 38 * TS) triggerMissionRadio('zoneB');
            if (S.sl.x >= 72 * TS) triggerMissionRadio('zoneC');
            if (S.sl.x >= 106 * TS) triggerMissionRadio('zoneD');
            if (S.sl.x >= 140 * TS) triggerMissionRadio('zoneE');
          } else if (S.missionId === 'm03_oesophage') {
            if (S.sl.x >= 55 * TS && S.sl.y <= 10 * TS) triggerMissionRadio('secret');
          } else if (S.missionId === 'm04_immunite') {
            if (S.sl.marked > 0) triggerMissionRadio('markerWarn');
          } else if (S.missionId === 'm05_noyau') {
            if (S.sl.x >= 18 * TS) triggerMissionRadio('mutantSeen');
          }
          if (S.missionRadio.timer > 0) {
            S.missionRadio.timer--;
            if (S.missionRadio.timer === 0) syncTrainingUi(false);
          }
        }
        if (state === 'play' && S.frames % 7 === 0 && S.sl.onGround && Math.abs(S.sl.vx) > 1.4) {
          burst(S.sl.x - S.sl.face * 6, S.sl.y - 1, 1, G, { a0: 3.5, spread: 2, v: 0.6, r: 1.2, life: 22 });
        }
        if (state === 'play' && S.sl.abs > 0 && S.frames % 2 === 0) suckFX(S.sl);
        if (state === 'play' && S.frames % 2 === 0) {
          for (const c of S.crumbs) if (c.pull && !c.got) burst(c.x, c.y, 1, '#ffe48a', { v: 0.3, r: 1.2, g: 0, life: 14 });
          for (const e of S.enemies) if (e.pull && e.alive) burst(e.x, e.y - 6, 1, '#c79bff', { v: 0.4, r: 1.5, g: 0, life: 14 });
        }
        if (state === 'play' && S.sl.floating && S.frames % 3 === 0) airSuck(S.sl.x, S.sl.y - S.sl.h / 2, S.sl.w / 2);
        if (state === 'play' && S.sl.inWater && S.frames % 11 === 0) {
          burst(S.sl.x + (Math.random() - 0.5) * 8, S.sl.y - S.sl.h, 1, 'rgba(230,255,255,.9)', { a0: 4.7, spread: 0.6, v: 0.8, r: 1.4, g: -0.02, life: 40 });
        }
      }
    }
    updateCamera(S, state);
    if (ctx2d && refs.canvas) {
      shake = drawFrame(
        ctx2d,
        refs.canvas,
        S,
        cam,
        tick,
        state,
        intro,
        shake,
        activeScreen,
        refs,
        color => { G = color; }
      );
    }
    return acc;
  }

  function mount(nextRefs) {
    refs = nextRefs;
    if (!refs.canvas || !refs.app || !refs.sa) return;
    ctx2d = refs.canvas.getContext('2d');
    initLayoutMap();
    setMuted(!cfg.sound);
    refs.app.classList.toggle('left', cfg.left);

    fitViewport(refs.app, refs.canvas, refs.sa, makeLevelCache);
    fitControls();

    resizeObserver = new ResizeObserver(() => {
      fitViewport(refs.app, refs.canvas, refs.sa, makeLevelCache);
      fitControls();
      if (reading) updateReaderPosition();
    });
    resizeObserver.observe(refs.app);

    if (touchBinder) touchBinder.destroy();
    touchBinder = createTouchBinder(refs.touch, inp, inputManager.syncKeys);

    globalCleanup = inputManager.bindGlobalListeners(refs.canvas, () => {
      if (touchBinder) {
        touchBinder.resetStick();
        touchBinder.resetHeld();
      }
    });

    if (document.fonts && document.fonts.load) document.fonts.load('700 16px Fredoka');

    loop = createGameLoop(onTick);
    loop.start();
    emitUi();
  }

  function destroy() {
    if (loop) {
      loop.stop();
      loop = null;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (touchBinder) {
      touchBinder.destroy();
      touchBinder = null;
    }
    if (globalCleanup) {
      globalCleanup();
      globalCleanup = null;
    }
  }

  return {
    mount,
    destroy,
    bindTouchControls(touchRefs) {
      refs.touch = touchRefs;
      if (touchBinder) touchBinder.destroy();
      touchBinder = createTouchBinder(touchRefs, inp, inputManager.syncKeys);
    },
    setSlotCanvas(i, el) {
      if (refs.slotCanvases[i] === el) return;
      refs.slotCanvases[i] = el;
      if (el) drawSlotCanvas(i);
    },
    setMenuCanvas(name, el) {
      refs[name] = el;
    },
    setGunCanvas(k, el) {
      refs.gunCanvases[k] = el;
    },
    setReaderRefs(readerEl, bulleEl) {
      refs.reader = readerEl;
      refs.bulle = bulleEl;
    },
    startGame,
    launchMission,
    restartCurrentMission,
    openMissions,
    selectMission,
    goHome,
    openArsenal,
    openSettings,
    closeSettings,
    openBinds,
    closeBinds,
    togglePause,
    applyCfg,
    toggleSound,
    wipeProgress,
    startWaitBind,
    resetBinds,
    useSlot,
    advanceSign,
    unlockAudio,
    getSnapshot() {
      return {
        state,
        activeScreen,
        settingsFrom,
        hudVisible,
        save: {
          run: save.run,
          done: save.done,
          missions: save.missions
        },
        cfg: { ...cfg },
        binds: copyBinds(binds.keys, binds.pad),
        waiting: waiting ? { ...waiting } : null,
        bindMsg,
        wipedMsg,
        selectedMissionId,
        trainingStatus: trainingStatusUi,
        reader: readerUi,
        overStats,
        endStats,
        endStars,
        endSummary,
        slots: S.slots.map(s => (s ? { ...s } : null)),
        activeSlot: S.active
      };
    }
  };
}
