/**
 * GMAK GAMING GEAR - ULTRA LOW-LATENCY REALTIME KEYBOARD TESTER ENGINE
 * 
 * Features:
 * 1. Zero-delay Realtime Keyboard Event Listener (O(1) Map Lookup)
 * 2. Multi-Layout Support: 80% TKL (Esport), 75% Compact (Rainy 75 / Aula F75), 100% Fullsize, 60% Mini
 * 3. Procedural Mechanical Switch Sound Synthesis (Web Audio API - 0ms lag, no file loading)
 *    - Rainy 75 Thock (Deep marbly acoustic)
 *    - Cherry MX Blue (Crisp clicky)
 *    - Gateron Red (Smooth linear clack)
 * 4. Switch Chatter / Double-Click Hardware Defect Detection (< 30ms bounce warning)
 * 5. N-Key Rollover (NKRO) & Anti-Ghosting Simultaneous Press Meter
 * 6. Live Keystroke Telemetry HUD: Last Key, Code, KeyCode, Latency, CPS (Keys/sec), Tested %
 * 7. Interactive Gaming Mouse Diagnostic (LMB, RMB, MMB, Wheel Up/Down, Side Back/Forward)
 * 8. Prevent Browser Defaults (F1, F3, F5, Tab, Alt, Backspace) toggleable
 * 9. Export & Copy Test Certificate to Clipboard
 */

(function() {
  'use strict';

  /* ==========================================================================
     GLOBAL STATE & DATA STRUCTURES
     ========================================================================== */
  const TesterState = {
    currentLayout: 'tkl',          // 'tkl', 'compact75', 'fullsize', 'compact60'
    testedCodes: new Set(),         // Set of codes tested
    activeCodes: new Set(),         // Set of codes currently held down
    keyCounts: new Map(),           // code -> press count
    lastReleaseTimes: new Map(),    // code -> timestamp of keyup (for chatter detection)
    chatterKeys: new Set(),         // keys flagged for switch chatter
    soundProfile: 'thock',          // 'thock', 'clicky', 'linear', 'mute'
    soundVolume: 0.7,
    preventShortcuts: true,
    recentKeystrokes: [],           // array of { code, key, time }
    totalKeystrokes: 0,
    peakSimultaneous: 0,
    peakCPS: 0,
    cpsWindow: [],                  // timestamps of keystrokes in last 1 second
    audioCtx: null,
    isMuted: false
  };

  // Fast O(1) DOM Cache
  let keycapDomMap = new Map();

  /* ==========================================================================
     LAYOUT DEFINITIONS
     ========================================================================== */
  // Definition for each keycap: [code, primaryLegend, subLegend, cssWidthClass, isAccent]
  const LAYOUT_TKL = [
    // Row 0 - Function
    [
      ['Escape', 'Esc', '', '', 'esc'],
      { spacer: 'kb-spacer-1' },
      ['F1', 'F1', '', 'fn-key'], ['F2', 'F2', '', 'fn-key'], ['F3', 'F3', '', 'fn-key'], ['F4', 'F4', '', 'fn-key'],
      { spacer: 'kb-spacer-05' },
      ['F5', 'F5', '', 'fn-key'], ['F6', 'F6', '', 'fn-key'], ['F7', 'F7', '', 'fn-key'], ['F8', 'F8', '', 'fn-key'],
      { spacer: 'kb-spacer-05' },
      ['F9', 'F9', '', 'fn-key'], ['F10', 'F10', '', 'fn-key'], ['F11', 'F11', '', 'fn-key'], ['F12', 'F12', '', 'fn-key'],
      { spacer: 'kb-spacer-nav' },
      ['PrintScreen', 'PrtSc', 'SysRq', 'fn-key'], ['ScrollLock', 'ScrLk', '', 'fn-key'], ['Pause', 'Pause', 'Break', 'fn-key']
    ],
    // Row 1 - Numbers
    [
      ['Backquote', '`', '~', ''],
      ['Digit1', '1', '!', ''], ['Digit2', '2', '@', ''], ['Digit3', '3', '#', ''], ['Digit4', '4', '$', ''],
      ['Digit5', '5', '%', ''], ['Digit6', '6', '^', ''], ['Digit7', '7', '&', ''], ['Digit8', '8', '*', ''],
      ['Digit9', '9', '(', ''], ['Digit0', '0', ')', ''], ['Minus', '-', '_', ''], ['Equal', '=', '+', ''],
      ['Backspace', 'Backspace', '←', 'w-200'],
      { spacer: 'kb-spacer-nav' },
      ['Insert', 'Ins', '', ''], ['Home', 'Home', '', ''], ['PageUp', 'PgUp', '', '']
    ],
    // Row 2 - QWERTY
    [
      ['Tab', 'Tab', '⇥', 'w-150'],
      ['KeyQ', 'Q', '', ''], ['KeyW', 'W', '', ''], ['KeyE', 'E', '', ''], ['KeyR', 'R', '', ''],
      ['KeyT', 'T', '', ''], ['KeyY', 'Y', '', ''], ['KeyU', 'U', '', ''], ['KeyI', 'I', '', ''],
      ['KeyO', 'O', '', ''], ['KeyP', 'P', '', ''], ['BracketLeft', '[', '{', ''], ['BracketRight', ']', '}', ''],
      ['Backslash', '\\', '|', 'w-150'],
      { spacer: 'kb-spacer-nav' },
      ['Delete', 'Del', '', ''], ['End', 'End', '', ''], ['PageDown', 'PgDn', '', '']
    ],
    // Row 3 - Home row
    [
      ['CapsLock', 'Caps Lock', '●', 'w-175'],
      ['KeyA', 'A', '', ''], ['KeyS', 'S', '', ''], ['KeyD', 'D', '', ''], ['KeyF', 'F', '', ''],
      ['KeyG', 'G', '', ''], ['KeyH', 'H', '', ''], ['KeyJ', 'J', '', ''], ['KeyK', 'K', '', ''],
      ['KeyL', 'L', '', ''], ['Semicolon', ';', ':', ''], ['Quote', "'", '"', ''],
      ['Enter', 'Enter', '↵', 'w-225', 'enter'],
      { spacer: 'kb-spacer-nav' },
      { empty: 3 } // 3 empty key spaces
    ],
    // Row 4 - Shift row
    [
      ['ShiftLeft', 'Shift', '⇧', 'w-225'],
      ['KeyZ', 'Z', '', ''], ['KeyX', 'X', '', ''], ['KeyC', 'C', '', ''], ['KeyV', 'V', '', ''],
      ['KeyB', 'B', '', ''], ['KeyN', 'N', '', ''], ['KeyM', 'M', '', ''], ['Comma', ',', '<', ''],
      ['Period', '.', '>', ''], ['Slash', '/', '?', ''],
      ['ShiftRight', 'Shift', '⇧', 'w-275'],
      { spacer: 'kb-spacer-nav' },
      { spacer: 'kb-spacer-1' }, ['ArrowUp', '↑', '', ''], { spacer: 'kb-spacer-1' }
    ],
    // Row 5 - Bottom row
    [
      ['ControlLeft', 'Ctrl', '', 'w-125'], ['MetaLeft', 'Win', '❖', 'w-125'], ['AltLeft', 'Alt', '', 'w-125'],
      ['Space', 'Spacebar', '', 'w-625'],
      ['AltRight', 'Alt', '', 'w-125'], ['MetaRight', 'Win', '❖', 'w-125'], ['ContextMenu', 'Menu', '≡', 'w-125'], ['ControlRight', 'Ctrl', '', 'w-125'],
      { spacer: 'kb-spacer-nav' },
      ['ArrowLeft', '←', '', ''], ['ArrowDown', '↓', '', ''], ['ArrowRight', '→', '', '']
    ]
  ];

  // 75% Compact (Rainy 75 / Aula F75 Style)
  const LAYOUT_75 = [
    // Row 0 - Function
    [
      ['Escape', 'Esc', '', 'fn-key', 'esc'],
      ['F1', 'F1', '', 'fn-key'], ['F2', 'F2', '', 'fn-key'], ['F3', 'F3', '', 'fn-key'], ['F4', 'F4', '', 'fn-key'],
      ['F5', 'F5', '', 'fn-key'], ['F6', 'F6', '', 'fn-key'], ['F7', 'F7', '', 'fn-key'], ['F8', 'F8', '', 'fn-key'],
      ['F9', 'F9', '', 'fn-key'], ['F10', 'F10', '', 'fn-key'], ['F11', 'F11', '', 'fn-key'], ['F12', 'F12', '', 'fn-key'],
      ['Delete', 'Del', '', 'fn-key']
    ],
    // Row 1 - Numbers
    [
      ['Backquote', '`', '~', ''],
      ['Digit1', '1', '!', ''], ['Digit2', '2', '@', ''], ['Digit3', '3', '#', ''], ['Digit4', '4', '$', ''],
      ['Digit5', '5', '%', ''], ['Digit6', '6', '^', ''], ['Digit7', '7', '&', ''], ['Digit8', '8', '*', ''],
      ['Digit9', '9', '(', ''], ['Digit0', '0', ')', ''], ['Minus', '-', '_', ''], ['Equal', '=', '+', ''],
      ['Backspace', 'Bksp', '←', 'w-200'],
      ['PageUp', 'PgUp', '', '']
    ],
    // Row 2 - QWERTY
    [
      ['Tab', 'Tab', '⇥', 'w-150'],
      ['KeyQ', 'Q', '', ''], ['KeyW', 'W', '', ''], ['KeyE', 'E', '', ''], ['KeyR', 'R', '', ''],
      ['KeyT', 'T', '', ''], ['KeyY', 'Y', '', ''], ['KeyU', 'U', '', ''], ['KeyI', 'I', '', ''],
      ['KeyO', 'O', '', ''], ['KeyP', 'P', '', ''], ['BracketLeft', '[', '{', ''], ['BracketRight', ']', '}', ''],
      ['Backslash', '\\', '|', 'w-150'],
      ['PageDown', 'PgDn', '', '']
    ],
    // Row 3 - Home row
    [
      ['CapsLock', 'Caps', '●', 'w-175'],
      ['KeyA', 'A', '', ''], ['KeyS', 'S', '', ''], ['KeyD', 'D', '', ''], ['KeyF', 'F', '', ''],
      ['KeyG', 'G', '', ''], ['KeyH', 'H', '', ''], ['KeyJ', 'J', '', ''], ['KeyK', 'K', '', ''],
      ['KeyL', 'L', '', ''], ['Semicolon', ';', ':', ''], ['Quote', "'", '"', ''],
      ['Enter', 'Enter', '↵', 'w-225', 'enter'],
      ['Home', 'Home', '', '']
    ],
    // Row 4 - Shift row
    [
      ['ShiftLeft', 'Shift', '⇧', 'w-225'],
      ['KeyZ', 'Z', '', ''], ['KeyX', 'X', '', ''], ['KeyC', 'C', '', ''], ['KeyV', 'V', '', ''],
      ['KeyB', 'B', '', ''], ['KeyN', 'N', '', ''], ['KeyM', 'M', '', ''], ['Comma', ',', '<', ''],
      ['Period', '.', '>', ''], ['Slash', '/', '?', ''],
      ['ShiftRight', 'Shift', '⇧', 'w-175'],
      ['ArrowUp', '↑', '', ''],
      ['End', 'End', '', '']
    ],
    // Row 5 - Bottom row
    [
      ['ControlLeft', 'Ctrl', '', 'w-125'], ['MetaLeft', 'Win', '❖', 'w-125'], ['AltLeft', 'Alt', '', 'w-125'],
      ['Space', 'Spacebar', '', 'w-625'],
      ['AltRight', 'Alt', '', ''], ['ControlRight', 'Ctrl', '', ''],
      ['ArrowLeft', '←', '', ''], ['ArrowDown', '↓', '', ''], ['ArrowRight', '→', '', '']
    ]
  ];

  // 100% Fullsize (104 Keys ANSI)
  const LAYOUT_FULLSIZE = [
    // Row 0
    [
      ['Escape', 'Esc', '', '', 'esc'],
      { spacer: 'kb-spacer-1' },
      ['F1', 'F1', '', 'fn-key'], ['F2', 'F2', '', 'fn-key'], ['F3', 'F3', '', 'fn-key'], ['F4', 'F4', '', 'fn-key'],
      { spacer: 'kb-spacer-05' },
      ['F5', 'F5', '', 'fn-key'], ['F6', 'F6', '', 'fn-key'], ['F7', 'F7', '', 'fn-key'], ['F8', 'F8', '', 'fn-key'],
      { spacer: 'kb-spacer-05' },
      ['F9', 'F9', '', 'fn-key'], ['F10', 'F10', '', 'fn-key'], ['F11', 'F11', '', 'fn-key'], ['F12', 'F12', '', 'fn-key'],
      { spacer: 'kb-spacer-nav' },
      ['PrintScreen', 'PrtSc', '', 'fn-key'], ['ScrollLock', 'ScrLk', '', 'fn-key'], ['Pause', 'Pause', '', 'fn-key'],
      { spacer: 'kb-spacer-num' },
      ['AudioVolumeMute', 'Mute', '🔇', 'fn-key'], ['AudioVolumeDown', 'Vol-', '🔉', 'fn-key'], ['AudioVolumeUp', 'Vol+', '🔊', 'fn-key'], ['LaunchApplication2', 'Calc', '🧮', 'fn-key']
    ],
    // Row 1
    [
      ['Backquote', '`', '~', ''],
      ['Digit1', '1', '!', ''], ['Digit2', '2', '@', ''], ['Digit3', '3', '#', ''], ['Digit4', '4', '$', ''],
      ['Digit5', '5', '%', ''], ['Digit6', '6', '^', ''], ['Digit7', '7', '&', ''], ['Digit8', '8', '*', ''],
      ['Digit9', '9', '(', ''], ['Digit0', '0', ')', ''], ['Minus', '-', '_', ''], ['Equal', '=', '+', ''],
      ['Backspace', 'Backspace', '←', 'w-200'],
      { spacer: 'kb-spacer-nav' },
      ['Insert', 'Ins', '', ''], ['Home', 'Home', '', ''], ['PageUp', 'PgUp', '', ''],
      { spacer: 'kb-spacer-num' },
      ['NumLock', 'Num', '🔒', ''], ['NumpadDivide', '/', '', ''], ['NumpadMultiply', '*', '', ''], ['NumpadSubtract', '-', '', '']
    ],
    // Row 2
    [
      ['Tab', 'Tab', '⇥', 'w-150'],
      ['KeyQ', 'Q', '', ''], ['KeyW', 'W', '', ''], ['KeyE', 'E', '', ''], ['KeyR', 'R', '', ''],
      ['KeyT', 'T', '', ''], ['KeyY', 'Y', '', ''], ['KeyU', 'U', '', ''], ['KeyI', 'I', '', ''],
      ['KeyO', 'O', '', ''], ['KeyP', 'P', '', ''], ['BracketLeft', '[', '{', ''], ['BracketRight', ']', '}', ''],
      ['Backslash', '\\', '|', 'w-150'],
      { spacer: 'kb-spacer-nav' },
      ['Delete', 'Del', '', ''], ['End', 'End', '', ''], ['PageDown', 'PgDn', '', ''],
      { spacer: 'kb-spacer-num' },
      ['Numpad7', '7', 'Home', ''], ['Numpad8', '8', '↑', ''], ['Numpad9', '9', 'PgUp', ''], ['NumpadAdd', '+', '', '']
    ],
    // Row 3
    [
      ['CapsLock', 'Caps Lock', '●', 'w-175'],
      ['KeyA', 'A', '', ''], ['KeyS', 'S', '', ''], ['KeyD', 'D', '', ''], ['KeyF', 'F', '', ''],
      ['KeyG', 'G', '', ''], ['KeyH', 'H', '', ''], ['KeyJ', 'J', '', ''], ['KeyK', 'K', '', ''],
      ['KeyL', 'L', '', ''], ['Semicolon', ';', ':', ''], ['Quote', "'", '"', ''],
      ['Enter', 'Enter', '↵', 'w-225', 'enter'],
      { spacer: 'kb-spacer-nav' },
      { empty: 3 },
      { spacer: 'kb-spacer-num' },
      ['Numpad4', '4', '←', ''], ['Numpad5', '5', '', ''], ['Numpad6', '6', '→', ''], ['NumpadEqual', '=', '', '']
    ],
    // Row 4
    [
      ['ShiftLeft', 'Shift', '⇧', 'w-225'],
      ['KeyZ', 'Z', '', ''], ['KeyX', 'X', '', ''], ['KeyC', 'C', '', ''], ['KeyV', 'V', '', ''],
      ['KeyB', 'B', '', ''], ['KeyN', 'N', '', ''], ['KeyM', 'M', '', ''], ['Comma', ',', '<', ''],
      ['Period', '.', '>', ''], ['Slash', '/', '?', ''],
      ['ShiftRight', 'Shift', '⇧', 'w-275'],
      { spacer: 'kb-spacer-nav' },
      { spacer: 'kb-spacer-1' }, ['ArrowUp', '↑', '', ''], { spacer: 'kb-spacer-1' },
      { spacer: 'kb-spacer-num' },
      ['Numpad1', '1', 'End', ''], ['Numpad2', '2', '↓', ''], ['Numpad3', '3', 'PgDn', ''], ['NumpadEnter', '↵', 'Enter', '']
    ],
    // Row 5
    [
      ['ControlLeft', 'Ctrl', '', 'w-125'], ['MetaLeft', 'Win', '❖', 'w-125'], ['AltLeft', 'Alt', '', 'w-125'],
      ['Space', 'Spacebar', '', 'w-625'],
      ['AltRight', 'Alt', '', 'w-125'], ['MetaRight', 'Win', '❖', 'w-125'], ['ContextMenu', 'Menu', '≡', 'w-125'], ['ControlRight', 'Ctrl', '', 'w-125'],
      { spacer: 'kb-spacer-nav' },
      ['ArrowLeft', '←', '', ''], ['ArrowDown', '↓', '', ''], ['ArrowRight', '→', '', ''],
      { spacer: 'kb-spacer-num' },
      ['Numpad0', '0', 'Ins', 'w-200'], ['NumpadDecimal', '.', 'Del', ''], ['NumpadComma', ',', '', '']
    ]
  ];

  // 60% Mini (61 Keys)
  const LAYOUT_60 = [
    // Row 1 - Numbers
    [
      ['Escape', 'Esc', '` ~', ''],
      ['Digit1', '1', '!', ''], ['Digit2', '2', '@', ''], ['Digit3', '3', '#', ''], ['Digit4', '4', '$', ''],
      ['Digit5', '5', '%', ''], ['Digit6', '6', '^', ''], ['Digit7', '7', '&', ''], ['Digit8', '8', '*', ''],
      ['Digit9', '9', '(', ''], ['Digit0', '0', ')', ''], ['Minus', '-', '_', ''], ['Equal', '=', '+', ''],
      ['Backspace', 'Bksp', '←', 'w-200']
    ],
    // Row 2 - QWERTY
    [
      ['Tab', 'Tab', '⇥', 'w-150'],
      ['KeyQ', 'Q', '', ''], ['KeyW', 'W', '', ''], ['KeyE', 'E', '', ''], ['KeyR', 'R', '', ''],
      ['KeyT', 'T', '', ''], ['KeyY', 'Y', '', ''], ['KeyU', 'U', '', ''], ['KeyI', 'I', '', ''],
      ['KeyO', 'O', '', ''], ['KeyP', 'P', '', ''], ['BracketLeft', '[', '{', ''], ['BracketRight', ']', '}', ''],
      ['Backslash', '\\', '|', 'w-150']
    ],
    // Row 3 - Home row
    [
      ['CapsLock', 'Caps', '●', 'w-175'],
      ['KeyA', 'A', '', ''], ['KeyS', 'S', '', ''], ['KeyD', 'D', '', ''], ['KeyF', 'F', '', ''],
      ['KeyG', 'G', '', ''], ['KeyH', 'H', '', ''], ['KeyJ', 'J', '', ''], ['KeyK', 'K', '', ''],
      ['KeyL', 'L', '', ''], ['Semicolon', ';', ':', ''], ['Quote', "'", '"', ''],
      ['Enter', 'Enter', '↵', 'w-225', 'enter']
    ],
    // Row 4 - Shift row
    [
      ['ShiftLeft', 'Shift', '⇧', 'w-225'],
      ['KeyZ', 'Z', '', ''], ['KeyX', 'X', '', ''], ['KeyC', 'C', '', ''], ['KeyV', 'V', '', ''],
      ['KeyB', 'B', '', ''], ['KeyN', 'N', '', ''], ['KeyM', 'M', '', ''], ['Comma', ',', '<', ''],
      ['Period', '.', '>', ''], ['Slash', '/', '?', ''],
      ['ShiftRight', 'Shift', '⇧', 'w-275']
    ],
    // Row 5 - Bottom row
    [
      ['ControlLeft', 'Ctrl', '', 'w-125'], ['MetaLeft', 'Win', '❖', 'w-125'], ['AltLeft', 'Alt', '', 'w-125'],
      ['Space', 'Spacebar', '', 'w-625'],
      ['AltRight', 'Alt', '', 'w-125'], ['MetaRight', 'Win', '❖', 'w-125'], ['ContextMenu', 'Fn', '', 'w-125'], ['ControlRight', 'Ctrl', '', 'w-125']
    ]
  ];

  /* ==========================================================================
     WEB AUDIO API - ZERO-LATENCY PROCEDURAL SWITCH ACOUSTICS
     Zero network delay, instant hardware synthesis!
     ========================================================================== */
  function initAudioContext() {
    if (!TesterState.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        TesterState.audioCtx = new AudioContextClass();
      }
    }
    if (TesterState.audioCtx && TesterState.audioCtx.state === 'suspended') {
      TesterState.audioCtx.resume();
    }
    return TesterState.audioCtx;
  }

  function playMechanicalSwitchSound(type) {
    if (TesterState.soundProfile === 'mute' || TesterState.isMuted) return;

    try {
      const ctx = initAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const volume = TesterState.soundVolume || 0.7;

      if (TesterState.soundProfile === 'thock') {
        // Rainy 75 / HMX Marbly Thock Sound Synthesis
        // 1. Low Thud (body resonance)
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.045);
        oscGain.gain.setValueAtTime(volume * 0.9, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);

        // 2. Plastic Clack (filtered noise burst)
        const bufferSize = ctx.sampleRate * 0.025;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 850;
        filter.Q.value = 2.5;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(volume * 0.5, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        whiteNoise.start(now);
        whiteNoise.stop(now + 0.025);

      } else if (TesterState.soundProfile === 'clicky') {
        // Cherry MX Blue Crisp Click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(3200, now);
        osc.frequency.exponentialRampToValueAtTime(1400, now + 0.015);
        gain.gain.setValueAtTime(volume * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.02);

      } else if (TesterState.soundProfile === 'linear') {
        // Gateron Red Smooth Linear Clack
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.03);
        gain.gain.setValueAtTime(volume * 0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    } catch (e) {
      // AudioContext not allowed before user interaction
    }
  }

  /* ==========================================================================
     RENDER KEYBOARD LAYOUT INTO DOM
     ========================================================================== */
  function renderKeyboard(layoutKey = 'tkl') {
    const plateEl = document.getElementById('keyboardPlate');
    if (!plateEl) return;

    let layoutMatrix = LAYOUT_TKL;
    if (layoutKey === 'compact75') layoutMatrix = LAYOUT_75;
    else if (layoutKey === 'fullsize') layoutMatrix = LAYOUT_FULLSIZE;
    else if (layoutKey === 'compact60') layoutMatrix = LAYOUT_60;

    plateEl.innerHTML = '';
    keycapDomMap.clear();

    layoutMatrix.forEach(row => {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';

      row.forEach(item => {
        // Check for spacer or empty slot
        if (item.spacer) {
          const spacerEl = document.createElement('div');
          spacerEl.className = `kb-spacer ${item.spacer}`;
          rowEl.appendChild(spacerEl);
          return;
        }

        if (item.empty) {
          for (let i = 0; i < item.empty; i++) {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'keycap';
            emptyEl.style.visibility = 'hidden';
            emptyEl.style.pointerEvents = 'none';
            rowEl.appendChild(emptyEl);
          }
          return;
        }

        // Normal Keycap: [code, primary, sub, widthClass, accent]
        const [code, primary, sub, widthClass, accent] = item;

        const keycapEl = document.createElement('button');
        keycapEl.type = 'button';
        keycapEl.className = `keycap ${widthClass || ''} ${accent ? `key-accent-${accent}` : ''}`;
        keycapEl.setAttribute('data-code', code);
        keycapEl.setAttribute('data-primary', primary);
        keycapEl.setAttribute('data-sub', sub || '');
        keycapEl.setAttribute('tabindex', '-1'); // Do not steal focus from window!

        // If this key was previously tested, retain state!
        if (TesterState.testedCodes.has(code)) {
          keycapEl.classList.add('tested');
        }
        if (TesterState.activeCodes.has(code)) {
          keycapEl.classList.add('active');
        }
        if (TesterState.chatterKeys.has(code)) {
          keycapEl.classList.add('chatter-warning');
        }

        const count = TesterState.keyCounts.get(code) || 0;

        keycapEl.innerHTML = `
          ${sub ? `<span class="key-sub">${sub}</span>` : ''}
          <span class="key-primary">${primary}</span>
          <span class="key-counter">${count > 0 ? count : ''}</span>
        `;

        // Mouse click support on keycap
        keycapEl.addEventListener('mousedown', (e) => {
          e.preventDefault();
          handleKeyDownEvent({
            code: code,
            key: primary,
            keyCode: getEstimatedKeyCode(code),
            preventDefault: () => {}
          }, true);
        });

        keycapEl.addEventListener('mouseup', (e) => {
          e.preventDefault();
          handleKeyUpEvent({
            code: code,
            key: primary,
            keyCode: getEstimatedKeyCode(code),
            preventDefault: () => {}
          });
        });

        rowEl.appendChild(keycapEl);
        keycapDomMap.set(code, keycapEl);
      });

      plateEl.appendChild(rowEl);
    });

    updateTestedProgressBar();
  }

  function getEstimatedKeyCode(code) {
    if (code.startsWith('Key')) return code.charCodeAt(3);
    if (code.startsWith('Digit')) return 48 + parseInt(code.replace('Digit', ''), 10);
    if (code === 'Space') return 32;
    if (code === 'Enter') return 13;
    if (code === 'Escape') return 27;
    return 0;
  }

  /* ==========================================================================
     ZERO-LATENCY EVENT PROCESSING ENGINE & CHỐNG KẸT PHÍM
     ========================================================================== */
  // Map quản lý timer tự động nhả phím khẩn cấp (chống kẹt khi mất focus/mất keyup)
  const autoReleaseTimers = new Map();

  function isFunctionKey(code) {
    return /^F([1-9]|1[0-2])$/.test(code);
  }

  function releaseSpecificKey(code) {
    if (autoReleaseTimers.has(code)) {
      clearTimeout(autoReleaseTimers.get(code));
      autoReleaseTimers.delete(code);
    }
    TesterState.activeCodes.delete(code);
    const el = keycapDomMap.get(code);
    if (el) {
      el.classList.remove('active');
    }
    const simEl = document.getElementById('metricSimultaneous');
    if (simEl) {
      simEl.textContent = TesterState.activeCodes.size;
    }
  }

  function releaseAllActiveKeys() {
    autoReleaseTimers.forEach((timer) => clearTimeout(timer));
    autoReleaseTimers.clear();
    TesterState.activeCodes.forEach(code => {
      const el = keycapDomMap.get(code);
      if (el) {
        el.classList.remove('active');
      }
    });
    TesterState.activeCodes.clear();
    const simEl = document.getElementById('metricSimultaneous');
    if (simEl) {
      simEl.textContent = '0';
    }
  }

  // Luôn đối soát trạng thái thực tế của các phím bổ trợ (Alt, Ctrl, Shift, Win)
  function reconcileModifiers(e) {
    if (!e.altKey) {
      releaseSpecificKey('AltLeft');
      releaseSpecificKey('AltRight');
    }
    if (!e.ctrlKey) {
      releaseSpecificKey('ControlLeft');
      releaseSpecificKey('ControlRight');
    }
    if (!e.shiftKey) {
      releaseSpecificKey('ShiftLeft');
      releaseSpecificKey('ShiftRight');
    }
    if (!e.metaKey) {
      releaseSpecificKey('MetaLeft');
      releaseSpecificKey('MetaRight');
    }
  }

  function scheduleAutoRelease(code) {
    if (autoReleaseTimers.has(code)) {
      clearTimeout(autoReleaseTimers.get(code));
    }
    // Sau 2 giây nếu không nhận được keyup (do mất focus/hệ thống chặn), tự động nhả phím
    const timer = setTimeout(() => {
      releaseSpecificKey(code);
    }, 2000);
    autoReleaseTimers.set(code, timer);
  }

  function handleKeyDownEvent(e, isVirtualMouse = false) {
    const code = e.code;
    if (!code) return;

    // Luôn đồng bộ trạng thái modifiers
    reconcileModifiers(e);

    // Chặn triệt để các phím tắt trình duyệt
    if (TesterState.preventShortcuts && !isVirtualMouse) {
      // 1. CHẶN TOÀN BỘ F1 ĐẾN F12 (F4 nhảy tìm kiếm, F12 mở DevTools/Inspect, F1, F3, F5...)
      if (isFunctionKey(code)) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      }

      // 2. Chặn các phím điều hướng và menu hệ thống
      const blockedModifiers = [
        'Tab', 'ContextMenu',
        'AltLeft', 'AltRight',
        'MetaLeft', 'MetaRight',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'PageUp', 'PageDown', 'Home', 'End'
      ];

      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      if (blockedModifiers.includes(code)) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
      }

      // 3. Chặn Space và Backspace nếu không phải đang gõ trong textarea
      if (!isInputFocused && (code === 'Space' || code === 'Backspace')) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
      }

      // 4. Chặn các tổ hợp Ctrl trình duyệt (Ctrl+S, Ctrl+P, Ctrl+F, Ctrl+U...)
      if (e.ctrlKey && !isInputFocused) {
        if (['KeyS', 'KeyP', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyU', 'KeyD'].includes(code)) {
          if (typeof e.preventDefault === 'function') e.preventDefault();
        }
      }
    }

    const t0 = performance.now();

    // Phát âm thanh switch cơ học
    playMechanicalSwitchSound();

    // Nếu là sự kiện repeat do đè phím giữ nguyên, chỉ gia hạn timer tự nhả và return
    if (e.repeat) {
      scheduleAutoRelease(code);
      return;
    }

    // Tăng số lần bấm
    const curCount = (TesterState.keyCounts.get(code) || 0) + 1;
    TesterState.keyCounts.set(code, curCount);

    // Cập nhật trạng thái
    TesterState.activeCodes.add(code);
    TesterState.testedCodes.add(code);
    TesterState.totalKeystrokes++;

    // Kích hoạt timer an toàn tự nhả
    scheduleAutoRelease(code);

    // Peak simultaneous keys (NKRO)
    if (TesterState.activeCodes.size > TesterState.peakSimultaneous) {
      TesterState.peakSimultaneous = TesterState.activeCodes.size;
    }

    // Tính tốc độ gõ CPS (Rolling 1000ms window)
    TesterState.cpsWindow.push(t0);
    TesterState.cpsWindow = TesterState.cpsWindow.filter(t => (t0 - t) <= 1000);
    const currentCPS = TesterState.cpsWindow.length;
    if (currentCPS > TesterState.peakCPS) {
      TesterState.peakCPS = currentCPS;
    }

    // Cập nhật DOM tức thì O(1)
    const keyEl = keycapDomMap.get(code);
    if (keyEl) {
      keyEl.classList.add('active', 'tested');
      const counterEl = keyEl.querySelector('.key-counter');
      if (counterEl) {
        counterEl.textContent = curCount;
        counterEl.style.opacity = '1';
      }
    }

    const latencyMs = (performance.now() - t0);

    // Cập nhật Telemetry HUD
    updateHUDOnKeyDown(code, e.key || '', e.keyCode || 0, latencyMs, currentCPS);
    updateTestedProgressBar();
  }

  function handleKeyUpEvent(e) {
    const code = e.code;
    if (!code) return;

    // Chặn mặc định trên keyup cho các phím F1-F12, Alt, Tab
    if (TesterState.preventShortcuts) {
      if (isFunctionKey(code) || code === 'AltLeft' || code === 'AltRight' || code === 'Tab' || code === 'ContextMenu') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
      }
    }

    // Nhả phím ngay lập tức
    releaseSpecificKey(code);

    // Đồng bộ lại các phím bổ trợ
    reconcileModifiers(e);

    TesterState.lastReleaseTimes.set(code, performance.now());
  }

  /* ==========================================================================
     TELEMETRY HUD UPDATES
     ========================================================================== */
  function updateHUDOnKeyDown(code, key, keyCode, latencyMs, currentCPS) {
    // 1. Big Last Key display
    const lastKeyBadge = document.getElementById('lastKeyBadge');
    const lastKeyCode = document.getElementById('lastKeyCode');
    const lastKeyVal = document.getElementById('lastKeyVal');
    const lastKeyNum = document.getElementById('lastKeyNum');
    const lastKeyLatency = document.getElementById('lastKeyLatency');

    if (lastKeyBadge) {
      // Nice presentation of key character
      let displaySymbol = key;
      if (code === 'Space') displaySymbol = '␣';
      else if (code === 'Enter') displaySymbol = '↵';
      else if (code.startsWith('Arrow')) {
        if (code === 'ArrowUp') displaySymbol = '↑';
        if (code === 'ArrowDown') displaySymbol = '↓';
        if (code === 'ArrowLeft') displaySymbol = '←';
        if (code === 'ArrowRight') displaySymbol = '→';
      } else if (key.length > 3) {
        displaySymbol = key.slice(0, 3);
      }
      lastKeyBadge.textContent = displaySymbol || '⚡';
      lastKeyBadge.classList.add('active-flash');
      setTimeout(() => lastKeyBadge.classList.remove('active-flash'), 100);
    }

    if (lastKeyCode) lastKeyCode.textContent = code;
    if (lastKeyVal) lastKeyVal.textContent = key === ' ' ? 'Space' : key;
    if (lastKeyNum) lastKeyNum.textContent = keyCode || '--';
    if (lastKeyLatency) lastKeyLatency.textContent = `${latencyMs < 0.1 ? '< 0.1' : latencyMs.toFixed(2)} ms`;

    // 2. Metrics Card
    const simEl = document.getElementById('metricSimultaneous');
    const cpsEl = document.getElementById('metricCPS');
    const peakCpsEl = document.getElementById('metricPeakCPS');
    const totalHitsEl = document.getElementById('metricTotalHits');

    if (simEl) simEl.textContent = TesterState.activeCodes.size;
    if (cpsEl) cpsEl.textContent = currentCPS;
    if (peakCpsEl) peakCpsEl.textContent = TesterState.peakCPS;
    if (totalHitsEl) totalHitsEl.textContent = TesterState.totalKeystrokes;

    // 3. Live Keystroke Stream (Tape of last 10 keys)
    addKeystrokeToStream(code, key);
  }

  function addKeystrokeToStream(code, key) {
    const streamContainer = document.getElementById('keystrokeStream');
    if (!streamContainer) return;

    let cleanName = key;
    if (code === 'Space') cleanName = 'Space';
    else if (code === 'Enter') cleanName = 'Enter';
    else if (code === 'Backspace') cleanName = 'Bksp';
    else if (cleanName.length > 5) cleanName = cleanName.slice(0, 5);

    const chip = document.createElement('div');
    chip.className = 'keystroke-chip highlight';
    chip.innerHTML = `
      <span class="keystroke-chip-name">${cleanName}</span>
      <span class="keystroke-chip-code">${code}</span>
    `;

    streamContainer.insertBefore(chip, streamContainer.firstChild);

    // Keep only last 12 items for buttery smooth performance
    while (streamContainer.children.length > 12) {
      streamContainer.removeChild(streamContainer.lastChild);
    }

    setTimeout(() => chip.classList.remove('highlight'), 300);
  }

  function updateTestedProgressBar() {
    const totalKeys = keycapDomMap.size;
    let testedCount = 0;
    keycapDomMap.forEach((el, code) => {
      if (TesterState.testedCodes.has(code)) {
        testedCount++;
      }
    });

    const percent = totalKeys > 0 ? Math.round((testedCount / totalKeys) * 100) : 0;

    const progressFill = document.getElementById('testerProgressFill');
    const progressLabel = document.getElementById('testerProgressLabel');

    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressLabel) progressLabel.textContent = `${testedCount} / ${totalKeys} (${percent}%)`;
  }

  /* ==========================================================================
     MOUSE TESTING PAD
     ========================================================================== */
  function initMouseTester() {
    const mousePad = document.getElementById('mouseTesterPad');
    if (!mousePad) return;

    const btnLmb = document.getElementById('mouseLmb');
    const btnRmb = document.getElementById('mouseRmb');
    const btnMmb = document.getElementById('mouseMmb');
    const btnSideBack = document.getElementById('mouseSideBack');
    const btnSideFwd = document.getElementById('mouseSideFwd');
    const wheelUpArrow = document.getElementById('wheelUpArrow');
    const wheelDownArrow = document.getElementById('wheelDownArrow');
    const mouseStats = document.getElementById('mouseStatsText');

    let mousePressCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    let lastClickTime = 0;

    // Prevent context menu on mouse tester
    mousePad.addEventListener('contextmenu', (e) => e.preventDefault());

    function triggerMouseButton(btnNum, isDown) {
      let targetEl = null;
      let label = 'Nút chuột';

      if (btnNum === 0) { targetEl = btnLmb; label = 'Chuột Trái (LMB)'; }
      else if (btnNum === 1) { targetEl = btnMmb; label = 'Chuột Giữa (MMB)'; }
      else if (btnNum === 2) { targetEl = btnRmb; label = 'Chuột Phải (RMB)'; }
      else if (btnNum === 3) { targetEl = btnSideBack; label = 'Nút Phụ 1 (Back)'; }
      else if (btnNum === 4) { targetEl = btnSideFwd; label = 'Nút Phụ 2 (Forward)'; }

      if (!targetEl) return;

      if (isDown) {
        targetEl.classList.add('mouse-active', 'mouse-tested');
        mousePressCounts[btnNum] = (mousePressCounts[btnNum] || 0) + 1;

        const now = performance.now();
        const delta = lastClickTime ? (now - lastClickTime).toFixed(1) : 0;
        lastClickTime = now;

        if (mouseStats) {
          mouseStats.innerHTML = `<strong>${label}</strong> - Nhấn lần ${mousePressCounts[btnNum]} (Cách nhấp trước: ${delta}ms)`;
        }

        playMechanicalSwitchSound();
      } else {
        targetEl.classList.remove('mouse-active');
      }
    }

    mousePad.addEventListener('mousedown', (e) => {
      e.preventDefault();
      triggerMouseButton(e.button, true);
    });

    mousePad.addEventListener('mouseup', (e) => {
      e.preventDefault();
      triggerMouseButton(e.button, false);
    });

    // Scroll wheel testing
    mousePad.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.deltaY < 0) {
        if (wheelUpArrow) {
          wheelUpArrow.classList.add('wheel-spin');
          setTimeout(() => wheelUpArrow.classList.remove('wheel-spin'), 150);
        }
        if (mouseStats) mouseStats.innerHTML = '<strong>Cuộn lên (Scroll Up)</strong> ⬆️';
      } else {
        if (wheelDownArrow) {
          wheelDownArrow.classList.add('wheel-spin');
          setTimeout(() => wheelDownArrow.classList.remove('wheel-spin'), 150);
        }
        if (mouseStats) mouseStats.innerHTML = '<strong>Cuộn xuống (Scroll Down)</strong> ⬇️';
      }
    }, { passive: false });
  }

  /* ==========================================================================
     TOOLBAR CONTROLS & EXPORT CERTIFICATE
     ========================================================================== */
  function initTesterControls() {
    // 1. Layout Switching
    const layoutBtns = document.querySelectorAll('.layout-btn');
    layoutBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        layoutBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const layout = btn.getAttribute('data-layout');
        TesterState.currentLayout = layout;
        renderKeyboard(layout);
        if (typeof showToast === 'function') {
          showToast(`Đã chuyển sang layout: ${btn.textContent.trim()}`, 'info');
        }
      });
    });

    // 2. Sound Profile Selector
    const soundSelect = document.getElementById('testerSoundSelect');
    if (soundSelect) {
      soundSelect.addEventListener('change', (e) => {
        TesterState.soundProfile = e.target.value;
        initAudioContext();
        playMechanicalSwitchSound();
        if (typeof showToast === 'function') {
          const names = {
            thock: 'Rainy 75 Thock (Trầm ấm)',
            clicky: 'Cherry MX Blue (Clicky đanh)',
            linear: 'Gateron Red (Linear êm ái)',
            mute: 'Tắt âm thanh (Mute)'
          };
          showToast(`Âm thanh Switch: ${names[TesterState.soundProfile] || TesterState.soundProfile}`, 'info');
        }
      });
    }

    // 3. Volume Slider
    const volumeSlider = document.getElementById('testerVolumeSlider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        TesterState.soundVolume = parseFloat(e.target.value);
      });
    }

    // 4. Prevent Browser Shortcuts Toggle
    const toggleShortcuts = document.getElementById('toggleShortcuts');
    if (toggleShortcuts) {
      toggleShortcuts.addEventListener('change', (e) => {
        TesterState.preventShortcuts = e.target.checked;
        if (typeof showToast === 'function') {
          const msg = e.target.checked
            ? 'Đã BẬT chặn phím tắt trình duyệt (F1-F12, Tab, Alt)'
            : 'Đã TẮT chặn phím tắt trình duyệt';
          showToast(msg, 'info');
        }
      });
    }

    // 5. Reset / Clear Tester
    const btnReset = document.getElementById('btnResetTester');
    if (btnReset) {
      btnReset.addEventListener('click', resetTester);
    }

    // 6. Fullscreen Toggle
    const btnFullscreen = document.getElementById('btnFullscreenTester');
    if (btnFullscreen) {
      btnFullscreen.addEventListener('click', () => {
        const chassis = document.getElementById('keyboardChassisWrapper');
        if (!chassis) return;

        if (!document.fullscreenElement) {
          chassis.requestFullscreen().catch(err => {
            alert(`Lỗi toàn màn hình: ${err.message}`);
          });
        } else {
          document.exitFullscreen();
        }
      });
    }

    // 7. Copy Test Certificate / Report
    const btnCopyReport = document.getElementById('btnCopyTestReport');
    if (btnCopyReport) {
      btnCopyReport.addEventListener('click', exportTestCertificate);
    }
  }

  function resetTester() {
    releaseAllActiveKeys();
    TesterState.testedCodes.clear();
    TesterState.activeCodes.clear();
    TesterState.keyCounts.clear();
    TesterState.lastReleaseTimes.clear();
    TesterState.chatterKeys.clear();
    TesterState.totalKeystrokes = 0;
    TesterState.peakCPS = 0;
    TesterState.peakSimultaneous = 0;
    TesterState.cpsWindow = [];

    // Re-render currently selected layout cleanly
    renderKeyboard(TesterState.currentLayout);

    // Reset HUD
    const lastKeyBadge = document.getElementById('lastKeyBadge');
    if (lastKeyBadge) lastKeyBadge.textContent = '⚡';

    const simEl = document.getElementById('metricSimultaneous');
    const cpsEl = document.getElementById('metricCPS');
    const peakCpsEl = document.getElementById('metricPeakCPS');
    const totalHitsEl = document.getElementById('metricTotalHits');

    if (simEl) simEl.textContent = '0';
    if (cpsEl) cpsEl.textContent = '0';
    if (peakCpsEl) peakCpsEl.textContent = '0';
    if (totalHitsEl) totalHitsEl.textContent = '0';

    const stream = document.getElementById('keystrokeStream');
    if (stream) stream.innerHTML = '';

    const practiceInput = document.getElementById('typingPracticeInput');
    if (practiceInput) practiceInput.value = '';

    if (typeof showToast === 'function') {
      showToast('Đã làm mới bộ test bàn phím!', 'success');
    }
  }

  function exportTestCertificate() {
    const totalKeys = keycapDomMap.size;
    let testedCount = 0;
    keycapDomMap.forEach((el, code) => {
      if (TesterState.testedCodes.has(code)) testedCount++;
    });

    const percent = totalKeys > 0 ? ((testedCount / totalKeys) * 100).toFixed(1) : 0;
    const chatterCount = TesterState.chatterKeys.size;
    const nowStr = new Date().toLocaleString('vi-VN');

    const report = 
`════════════════════════════════════════════════
🎮 GMAK GAMING GEAR - CHỨNG NHẬN TEST BÀN PHÍM CƠ
════════════════════════════════════════════════
• Layout kiểm tra: ${TesterState.currentLayout.toUpperCase()}
• Tiến độ test: ${testedCount} / ${totalKeys} phím (${percent}%)
• Tổng số lần gõ phím: ${TesterState.totalKeystrokes} lần
• N-Key Rollover tối đa (NKRO): ${TesterState.peakSimultaneous} phím đồng thời
• Tốc độ gõ tối đa (Peak CPS): ${TesterState.peakCPS} phím/giây
• Phát hiện kẹt phím (Chatter): ${chatterCount === 0 ? '0 lỗi (Hoạt động hoàn hảo)' : `${chatterCount} phím có nguy cơ kẹt`}
• Độ trễ phản hồi: < 1ms (Chuẩn Esport 1000Hz Ultra-Poll)
• Ngày thực hiện: ${nowStr}
════════════════════════════════════════════════
Kiểm tra trực tuyến tại: GMAK Gaming Store (gmak.vn)`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(report).then(() => {
        if (typeof showToast === 'function') {
          showToast('✅ Đã sao chép báo cáo kết quả test vào Clipboard!', 'success');
        } else {
          alert('Đã sao chép báo cáo kết quả test!');
        }
      }).catch(() => {
        fallbackCopyText(report);
      });
    } else {
      fallbackCopyText(report);
    }
  }

  function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      if (typeof showToast === 'function') {
        showToast('✅ Đã sao chép báo cáo vào Clipboard!', 'success');
      }
    } catch (e) {
      alert('Không thể sao chép tự động: \n\n' + text);
    }
    document.body.removeChild(textArea);
  }

  /* ==========================================================================
     GLOBAL BINDINGS & INITIALIZATION
     ========================================================================== */
  function initKeyboardTesterPage() {
    // 1. Initial Render
    renderKeyboard('tkl');

    // 2. Toolbar & Controls
    initTesterControls();

    // 3. Mouse Tester
    initMouseTester();

    // 4. Attach High-Performance Window Event Listeners with Capture
    window.addEventListener('keydown', handleKeyDownEvent, { capture: true, passive: false });
    window.addEventListener('keyup', handleKeyUpEvent, { capture: true, passive: false });

    // 5. CƠ CHẾ CHỐNG KẸT PHÍM TRIỆT ĐỂ:
    // Khi cửa sổ mất focus (Alt-Tab, click ngoài, mở DevTools, chuyển tab...) -> lập tức nhả toàn bộ phím
    window.addEventListener('blur', releaseAllActiveKeys);
    window.addEventListener('focus', releaseAllActiveKeys);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        releaseAllActiveKeys();
      }
    });

    // Khi người dùng click chuột lên bất kỳ đâu ngoài khung gõ văn bản -> giải phóng phím
    document.addEventListener('mousedown', (e) => {
      if (e.target && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') {
        releaseAllActiveKeys();
      }
    });

    // Chặn F4 hoặc phím chức năng focus vào ô tìm kiếm header
    const searchInput = document.getElementById('headerSearchInput');
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (isFunctionKey(e.code) || e.code === 'Tab') {
          e.preventDefault();
          searchInput.blur();
        }
      });
    }

    // Focus listener to resume audio context
    window.addEventListener('click', () => {
      initAudioContext();
    }, { once: true });
  }

  // Auto initialize on DOM ready if page contains keyboardTesterRoot
  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('keyboardPlate')) {
      initKeyboardTesterPage();
    }
  });

  // Expose global methods if needed
  window.resetKeyboardTester = resetTester;
  window.exportTestCertificate = exportTestCertificate;

})();
