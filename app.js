(function () {
  "use strict";

  const cfg = window.SURPRISE_CONFIG;
  const STORAGE_KEY = "midnight_vault_2027_state_v1";

  const defaultState = {
    unlockedStage: 0,
    currentStage: 0,
    vaultOpened: false,
    claimedTickets: [],
    lanternWishes: []
  };

  let state = loadState();
  let soundEnabled = true;
  let audioCtx = null;

  // -----------------------------
  // State Persistence
  // -----------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        ...defaultState,
        ...parsed,
        claimedTickets: Array.isArray(parsed.claimedTickets) ? parsed.claimedTickets : [],
        lanternWishes: Array.isArray(parsed.lanternWishes) ? parsed.lanternWishes : []
      };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  // -----------------------------
  // Gentle Web Audio Music Box
  // -----------------------------
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, delay = 0, duration = 0.28, volume = 0.06) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playChime(type) {
    if (!soundEnabled) return;
    if (type === "step") {
      playTone(587.33, 0, 0.16, 0.045);
    } else if (type === "match") {
      playTone(523.25, 0, 0.22, 0.05);
      playTone(659.25, 0.08, 0.24, 0.05);
    } else if (type === "error") {
      playTone(261.63, 0, 0.18, 0.04);
      playTone(220.0, 0.09, 0.22, 0.04);
    } else if (type === "unlock") {
      playTone(523.25, 0, 0.26, 0.055);
      playTone(659.25, 0.09, 0.26, 0.055);
      playTone(783.99, 0.18, 0.32, 0.06);
      playTone(1046.5, 0.28, 0.45, 0.06);
    } else if (type === "finale") {
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51].forEach((n, idx) => {
        playTone(n, idx * 0.08, 0.55, 0.06);
      });
    }
  }

  // -----------------------------
  // Canvas 1: Starfield & Sparklers
  // -----------------------------
  const bgCanvas = document.getElementById("bg-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  const fwCanvas = document.getElementById("fireworks-canvas");
  const fwCtx = fwCanvas.getContext("2d");

  let stars = [];
  let sparklers = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [bgCanvas, fwCanvas].forEach((canvas) => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      const c = canvas.getContext("2d");
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    initStars();
  }

  function initStars() {
    const count = Math.min(130, Math.floor((window.innerWidth * window.innerHeight) / 11000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.4,
      alpha: Math.random() * 0.7 + 0.2,
      speed: Math.random() * 0.02 + 0.006,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.65
    }));
  }

  function spawnSparkler(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = Math.random() * 2.8 + 0.9;
      sparklers.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.022 + 0.018,
        size: Math.random() * 2.4 + 1.2,
        color: Math.random() > 0.45 ? "#fde8bc" : "#f7a8b8"
      });
    }
  }

  function animateBackground(time) {
    bgCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const s of stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(time * s.speed * 0.08 + s.phase);
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fillStyle = s.gold
        ? `rgba(253, 232, 188, ${s.alpha * twinkle})`
        : `rgba(255, 246, 234, ${s.alpha * twinkle})`;
      bgCtx.fill();
    }

    for (let i = sparklers.length - 1; i >= 0; i--) {
      const p = sparklers[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.life -= p.decay;
      if (p.life <= 0) {
        sparklers.splice(i, 1);
        continue;
      }
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      bgCtx.fillStyle = p.color;
      bgCtx.globalAlpha = p.life;
      bgCtx.fill();
      bgCtx.globalAlpha = 1;
    }

    requestAnimationFrame(animateBackground);
  }

  // -----------------------------
  // Canvas 2: Fireworks & Sky Lanterns
  // -----------------------------
  let rockets = [];
  let fwParticles = [];
  let lanterns = [];
  let fireworkInterval = null;

  const FIREWORK_COLORS = ["#f2c472", "#f7a8b8", "#fde8bc", "#a9f4ff", "#ffb4a2", "#e0c3fc"];

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function launchFirework(targetX, targetY) {
    const startX = targetX !== undefined
      ? targetX + (Math.random() * 60 - 30)
      : Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.1;
    const goalX = targetX !== undefined ? targetX : startX;
    const goalY = targetY !== undefined ? targetY : Math.random() * window.innerHeight * 0.42 + 60;
    const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    rockets.push({
      x: startX,
      y: window.innerHeight + 10,
      goalX,
      goalY,
      vx: (goalX - startX) / 28,
      vy: (goalY - (window.innerHeight + 10)) / 28,
      steps: 28,
      color
    });
  }

  function explodeFirework(x, y, baseColor) {
    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.15;
      const speed = Math.random() * 4.5 + 1.4;
      fwParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.015 + 0.012,
        color: Math.random() > 0.3 ? baseColor : "#fff6ea",
        size: Math.random() * 2.4 + 1.2
      });
    }
  }

  function spawnSkyLantern(text) {
    lanterns.push({
      x: Math.random() * Math.max(120, window.innerWidth - 140) + 70,
      y: window.innerHeight + 40,
      vy: -(Math.random() * 0.55 + 0.55),
      swayPhase: Math.random() * Math.PI * 2,
      text: text || String(cfg.year)
    });
  }

  function startCelebrationSky() {
    if (fireworkInterval) return;
    launchFirework(window.innerWidth * 0.25, window.innerHeight * 0.24);
    setTimeout(() => launchFirework(window.innerWidth * 0.72, window.innerHeight * 0.2), 260);
    setTimeout(() => launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.18), 520);

    fireworkInterval = setInterval(() => {
      if (state.currentStage === 5 && state.vaultOpened) {
        launchFirework();
      }
    }, 1900);

    if (lanterns.length === 0) {
      state.lanternWishes.forEach((wish, idx) => {
        setTimeout(() => spawnSkyLantern(wish), idx * 700);
      });
    }
  }

  function stopCelebrationSky() {
    if (fireworkInterval) {
      clearInterval(fireworkInterval);
      fireworkInterval = null;
    }
    rockets = [];
    fwParticles = [];
    lanterns = [];
  }

  function animateFireworks(time) {
    fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.steps -= 1;

      fwCtx.beginPath();
      fwCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      fwCtx.fillStyle = r.color;
      fwCtx.fill();

      if (r.steps <= 0) {
        explodeFirework(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fwCtx.fillStyle = p.color;
      fwCtx.globalAlpha = Math.max(0, p.life);
      fwCtx.fill();
      fwCtx.globalAlpha = 1;
    }

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.y += l.vy;
      const swayX = l.x + Math.sin(time * 0.0014 + l.swayPhase) * 16;

      const glow = fwCtx.createRadialGradient(swayX, l.y, 4, swayX, l.y, 42);
      glow.addColorStop(0, "rgba(255, 224, 150, 0.55)");
      glow.addColorStop(1, "rgba(247, 168, 184, 0)");
      fwCtx.fillStyle = glow;
      fwCtx.beginPath();
      fwCtx.arc(swayX, l.y, 42, 0, Math.PI * 2);
      fwCtx.fill();

      fwCtx.fillStyle = "#f4b96a";
      fwCtx.strokeStyle = "#fde8bc";
      fwCtx.lineWidth = 1.2;
      drawRoundedRect(fwCtx, swayX - 15, l.y - 20, 30, 36, 7);
      fwCtx.fill();
      fwCtx.stroke();

      fwCtx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
      fwCtx.fillStyle = "rgba(255, 246, 234, 0.9)";
      fwCtx.textAlign = "center";
      fwCtx.fillText(l.text, swayX, l.y + 32);

      if (l.y < -80) {
        l.y = window.innerHeight + 50;
      }
    }

    requestAnimationFrame(animateFireworks);
  }

  // -----------------------------
  // Stage Navigation & Modal
  // -----------------------------
  const stageIds = [
    "stage-welcome",
    "stage-cipher",
    "stage-memory",
    "stage-uv",
    "stage-riddles",
    "stage-finale"
  ];

  const navNodes = Array.from(document.querySelectorAll(".key-node"));

  function goToStage(index) {
    state.currentStage = index;
    if (index > state.unlockedStage) {
      state.unlockedStage = index;
    }
    saveState();

    stageIds.forEach((id, idx) => {
      document.getElementById(id).classList.toggle("active", idx === index);
    });

    navNodes.forEach((node, idx) => {
      node.disabled = idx > state.unlockedStage;
      node.classList.toggle("unlocked", idx <= state.unlockedStage);
      node.classList.toggle("active", idx === index);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const unlockModal = document.getElementById("unlock-modal");
  const unlockModalTitle = document.getElementById("unlock-modal-title");
  const unlockModalNote = document.getElementById("unlock-modal-note");
  const unlockModalNext = document.getElementById("unlock-modal-next");
  let pendingNextStage = null;

  function showUnlockModal(keyTitle, note, nextStage) {
    playChime("unlock");
    unlockModalTitle.textContent = keyTitle;
    unlockModalNote.textContent = note;
    pendingNextStage = nextStage;
    unlockModalNext.textContent = nextStage === 5
      ? `Enter the ${cfg.year} Vault ✦`
      : "Continue to Next Clue ✦";
    unlockModal.classList.remove("hidden");
  }

  unlockModalNext.addEventListener("click", () => {
    unlockModal.classList.add("hidden");
    if (pendingNextStage !== null) {
      goToStage(pendingNextStage);
      pendingNextStage = null;
    }
  });

  // -----------------------------
  // Personalization Hydrator
  // -----------------------------
  function hydrateBranding() {
    document.title = `${cfg.siteTitle} — A New Year Mystery`;
    document.getElementById("brand-title").textContent = cfg.siteTitle;
    document.getElementById("recipient-name").textContent = cfg.recipientName;
    document.getElementById("welcome-subtitle").textContent = cfg.welcomeSubtitle;
    document.getElementById("welcome-eyebrow").textContent = `A NEW YEAR MYSTERY · ${cfg.year}`;

    document.getElementById("finale-title").textContent = `${cfg.finale.titlePrefix} ${cfg.recipientName}!`;
    document.getElementById("finale-subtitle").textContent = cfg.finale.subtitle;
    document.getElementById("letter-heading").textContent = cfg.finale.letterHeading;

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    cfg.finale.letterParagraphs.forEach((para) => {
      const p = document.createElement("p");
      p.textContent = para;
      letterBody.appendChild(p);
    });
    document.getElementById("letter-signature").textContent = `— ${cfg.senderName}`;
  }

  // -----------------------------
  // Chapter I: Starlight Cipher
  // -----------------------------
  function caesarShift(str, shiftAmount) {
    const shift = ((shiftAmount % 26) + 26) % 26;
    return str.toUpperCase().replace(/[A-Z]/g, (ch) => {
      const code = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((code + shift) % 26) + 65);
    });
  }

  function createCipherGame() {
    const targetPlain = cfg.cipher.plaintext.toUpperCase();
    const targetShift = ((cfg.cipher.shift % 26) + 26) % 26;
    const encoded = caesarShift(targetPlain, targetShift);

    const riddleEl = document.getElementById("cipher-riddle");
    const encodedEl = document.getElementById("cipher-encoded");
    const decodedEl = document.getElementById("cipher-decoded");
    const shiftValEl = document.getElementById("cipher-shift-val");
    const slider = document.getElementById("cipher-slider");
    const ring = document.getElementById("astrolabe-ring");
    const hintBtn = document.getElementById("cipher-hint-btn");
    const hintBox = document.getElementById("cipher-hint-box");
    const feedback = document.getElementById("cipher-feedback");

    riddleEl.textContent = cfg.cipher.riddle;
    encodedEl.textContent = encoded;
    hintBox.textContent = cfg.cipher.hint;

    let currentShift = 0;

    function updateShift(val) {
      currentShift = ((val % 26) + 26) % 26;
      slider.value = String(currentShift);
      shiftValEl.textContent = String(currentShift);
      ring.style.transform = `rotate(${currentShift * (360 / 26)}deg)`;
      decodedEl.textContent = caesarShift(encoded, -currentShift);
      feedback.textContent = "";
      feedback.classList.remove("success");
    }

    function reset() {
      hintBox.classList.add("hidden");
      updateShift(0);
    }

    slider.addEventListener("input", (e) => {
      updateShift(Number(e.target.value));
      playChime("step");
    });

    document.getElementById("cipher-prev").addEventListener("click", () => {
      updateShift(currentShift - 1);
      playChime("step");
    });

    document.getElementById("cipher-next").addEventListener("click", () => {
      updateShift(currentShift + 1);
      playChime("step");
    });

    hintBtn.addEventListener("click", () => {
      hintBox.classList.toggle("hidden");
    });

    document.getElementById("cipher-submit-btn").addEventListener("click", () => {
      const attempt = caesarShift(encoded, -currentShift);
      if (attempt === targetPlain) {
        feedback.textContent = "Crystal clear! The stars aligned!";
        feedback.classList.add("success");
        showUnlockModal("First Star Key Unlocked!", cfg.cipher.unlockNote, 2);
      } else {
        playChime("error");
        feedback.textContent = "The message is still scrambled — adjust the Star Shift dial until the words become readable.";
      }
    });

    reset();
    return { reset };
  }

  // -----------------------------
  // Chapter II: Enchanted Tarot Memory
  // -----------------------------
  function getCharmSvg(id) {
    const svgs = {
      moon: `<svg class="charm-icon" viewBox="0 0 64 64"><path d="M38 12a20 20 0 1 0 16 32 16 16 0 1 1-16-32z" fill="#f2c472"/><circle cx="44" cy="20" r="2.5" fill="#f7a8b8"/></svg>`,
      champagne: `<svg class="charm-icon" viewBox="0 0 64 64"><path d="M22 14h20l-3 18a7 7 0 0 1-14 0l-3-18z" fill="#fde8bc" opacity="0.9"/><path d="M32 38v14M23 52h18" stroke="#f2c472" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="22" r="2" fill="#f7a8b8"/><circle cx="36" cy="26" r="1.5" fill="#f7a8b8"/></svg>`,
      key: `<svg class="charm-icon" viewBox="0 0 64 64"><circle cx="22" cy="32" r="9" fill="none" stroke="#f2c472" stroke-width="3.5"/><path d="M31 32h21M44 32v7M50 32v5" stroke="#f2c472" stroke-width="3.5" stroke-linecap="round"/></svg>`,
      rose: `<svg class="charm-icon" viewBox="0 0 64 64"><path d="M32 16c6 0 12 5 12 12s-6 13-12 13-12-6-12-13 6-12 12-12z" fill="#f7a8b8"/><path d="M32 41v13M32 46c5-2 8-5 8-8" stroke="#9fd3a8" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
      star: `<svg class="charm-icon" viewBox="0 0 64 64"><path d="M32 10l6 14 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2z" fill="#fde8bc"/></svg>`,
      lantern: `<svg class="charm-icon" viewBox="0 0 64 64"><rect x="20" y="16" width="24" height="30" rx="8" fill="#f2c472" stroke="#fde8bc" stroke-width="2"/><path d="M26 46h12M32 10v6" stroke="#f7a8b8" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="31" r="4" fill="#fff6ea"/></svg>`
    };
    return svgs[id] || `<svg class="charm-icon" viewBox="0 0 64 64"><path d="M32 50S14 38 14 25a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 25-18 25z" fill="#f7a8b8"/></svg>`;
  }

  function createMemoryGame() {
    const cardsConfig = cfg.memory.cards;
    const grid = document.getElementById("memory-grid");
    const poemTray = document.getElementById("memory-poem-tray");
    const pairsEl = document.getElementById("memory-pairs");
    const movesEl = document.getElementById("memory-moves");
    const unlockBtn = document.getElementById("memory-unlock-btn");
    const feedback = document.getElementById("memory-feedback");

    let deck = [];
    let flipped = [];
    let matchedIds = new Set();
    let moves = 0;
    let locked = false;

    function renderPoemTray() {
      poemTray.innerHTML = "";
      cardsConfig.forEach((item) => {
        const span = document.createElement("span");
        const isFound = matchedIds.has(item.id);
        span.className = `poem-word ${isFound ? "revealed" : ""}`;
        span.textContent = isFound ? item.word : "•••••";
        poemTray.appendChild(span);
      });
    }

    function setupBoard() {
      matchedIds = new Set();
      flipped = [];
      moves = 0;
      locked = false;
      unlockBtn.classList.add("hidden");
      feedback.textContent = "";
      feedback.classList.remove("success");

      pairsEl.textContent = `0 / ${cardsConfig.length}`;
      movesEl.textContent = "0";

      deck = [...cardsConfig, ...cardsConfig].map((item, i) => ({
        ...item,
        uid: `${item.id}-${i}`
      }));

      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }

      grid.innerHTML = "";
      deck.forEach((card) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tarot-card";
        btn.dataset.id = card.id;
        btn.setAttribute("aria-label", "Hidden tarot charm");

        const inner = document.createElement("div");
        inner.className = "tarot-inner";

        const back = document.createElement("div");
        back.className = "tarot-face tarot-back";

        const front = document.createElement("div");
        front.className = "tarot-face tarot-front";
        front.innerHTML = getCharmSvg(card.id);

        const label = document.createElement("span");
        label.className = "charm-label";
        label.textContent = card.label;
        front.appendChild(label);

        inner.append(back, front);
        btn.appendChild(inner);
        btn.addEventListener("click", () => handleFlip(btn, card));
        grid.appendChild(btn);
      });

      renderPoemTray();
    }

    function handleFlip(btn, card) {
      if (locked || btn.classList.contains("flipped") || btn.classList.contains("matched")) {
        return;
      }
      playChime("step");
      btn.classList.add("flipped");
      flipped.push({ btn, card });

      if (flipped.length < 2) return;

      moves += 1;
      movesEl.textContent = String(moves);
      const [first, second] = flipped;

      if (first.card.id === second.card.id) {
        first.btn.classList.add("matched");
        second.btn.classList.add("matched");
        matchedIds.add(first.card.id);
        flipped = [];
        pairsEl.textContent = `${matchedIds.size} / ${cardsConfig.length}`;
        renderPoemTray();
        playChime("match");

        if (matchedIds.size === cardsConfig.length) {
          feedback.textContent = "All six charms paired! The midnight phrase is complete.";
          feedback.classList.add("success");
          unlockBtn.classList.remove("hidden");
        }
      } else {
        locked = true;
        setTimeout(() => {
          first.btn.classList.remove("flipped");
          second.btn.classList.remove("flipped");
          flipped = [];
          locked = false;
        }, 720);
      }
    }

    document.getElementById("memory-shuffle-btn").addEventListener("click", setupBoard);
    unlockBtn.addEventListener("click", () => {
      showUnlockModal("Second Star Key Unlocked!", cfg.memory.unlockNote, 3);
    });

    setupBoard();
    return { reset: setupBoard };
  }

  // -----------------------------
  // Chapter III: UV Moonlight Postcard & Cryptex
  // -----------------------------
  function createUvCryptexGame() {
    const codeStr = String(cfg.uvLock.code).padStart(4, "0").slice(0, 4);
    const digits = codeStr.split("").map((d) => Number(d) || 0);
    const romans = ["I", "II", "III", "IV"];
    const positions = [
      { top: "14%", left: "8%" },
      { top: "14%", right: "8%" },
      { bottom: "14%", left: "8%" },
      { bottom: "14%", right: "8%" }
    ];

    document.getElementById("uv-poem").textContent = cfg.uvLock.poem;

    const cluesContainer = document.getElementById("uv-clues-container");
    cluesContainer.innerHTML = "";
    digits.forEach((digit, idx) => {
      const badge = document.createElement("div");
      badge.className = "uv-clue-badge";
      Object.assign(badge.style, positions[idx]);
      badge.textContent = `${romans[idx]} · ${digit}`;
      cluesContainer.appendChild(badge);
    });

    const uvCard = document.getElementById("uv-card");
    const uvLayer = document.getElementById("uv-secret-layer");
    const ring = document.getElementById("uv-spotlight-ring");
    const revealBtn = document.getElementById("uv-reveal-btn");

    function updateSpot(clientX, clientY) {
      const rect = uvCard.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      uvCard.style.setProperty("--mx", `${x}px`);
      uvCard.style.setProperty("--my", `${y}px`);
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
    }

    uvCard.addEventListener("pointermove", (e) => updateSpot(e.clientX, e.clientY));
    uvCard.addEventListener("pointerdown", (e) => updateSpot(e.clientX, e.clientY));
    uvCard.addEventListener("pointerleave", () => {
      if (!uvLayer.classList.contains("reveal-all")) {
        uvCard.style.setProperty("--mx", "-220px");
        uvCard.style.setProperty("--my", "-220px");
        ring.style.left = "-220px";
        ring.style.top = "-220px";
      }
    });

    revealBtn.addEventListener("click", () => {
      uvLayer.classList.toggle("reveal-all");
      playChime("step");
    });

    const dialValues = [0, 0, 0, 0];
    const windowEls = [];
    const dialsWrap = document.getElementById("cryptex-dials");
    const feedback = document.getElementById("uv-feedback");

    dialsWrap.innerHTML = "";
    romans.forEach((roman, idx) => {
      const unit = document.createElement("div");
      unit.className = "dial-unit";

      const label = document.createElement("span");
      label.className = "dial-roman";
      label.textContent = roman;

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "dial-btn";
      upBtn.textContent = "▲";
      upBtn.setAttribute("aria-label", `Increase digit ${roman}`);

      const windowEl = document.createElement("div");
      windowEl.className = "dial-window";
      windowEl.textContent = "0";
      windowEls.push(windowEl);

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "dial-btn";
      downBtn.textContent = "▼";
      downBtn.setAttribute("aria-label", `Decrease digit ${roman}`);

      upBtn.addEventListener("click", () => {
        dialValues[idx] = (dialValues[idx] + 1) % 10;
        windowEl.textContent = String(dialValues[idx]);
        feedback.textContent = "";
        playChime("step");
      });

      downBtn.addEventListener("click", () => {
        dialValues[idx] = (dialValues[idx] + 9) % 10;
        windowEl.textContent = String(dialValues[idx]);
        feedback.textContent = "";
        playChime("step");
      });

      unit.append(label, upBtn, windowEl, downBtn);
      dialsWrap.appendChild(unit);
    });

    document.getElementById("cryptex-submit-btn").addEventListener("click", () => {
      if (dialValues.join("") === codeStr) {
        feedback.textContent = "The golden cryptex clicks open!";
        feedback.classList.add("success");
        showUnlockModal("Third Star Key Unlocked!", cfg.uvLock.unlockNote, 4);
      } else {
        playChime("error");
        feedback.textContent = "Not quite — shine the Moonlight Lens in all four corners of the postcard (I, II, III, IV).";
      }
    });

    function reset() {
      uvLayer.classList.remove("reveal-all");
      uvCard.style.setProperty("--mx", "-220px");
      uvCard.style.setProperty("--my", "-220px");
      ring.style.left = "-220px";
      ring.style.top = "-220px";
      dialValues.fill(0);
      windowEls.forEach((el) => { el.textContent = "0"; });
      feedback.textContent = "";
      feedback.classList.remove("success");
    }

    return { reset };
  }

  // -----------------------------
  // Chapter IV: Midnight Riddles
  // -----------------------------
  function createRiddlesGame() {
    const riddles = cfg.riddles;
    let currentRiddle = 0;
    let transitioning = false;

    const dotsWrap = document.getElementById("riddle-dots");
    const numEl = document.getElementById("riddle-number");
    const questionEl = document.getElementById("riddle-question");
    const optionsEl = document.getElementById("riddle-options");
    const textWrap = document.getElementById("riddle-text-wrap");
    const textInput = document.getElementById("riddle-text-input");
    const textSubmit = document.getElementById("riddle-text-submit");
    const hintBtn = document.getElementById("riddle-hint-btn");
    const hintBox = document.getElementById("riddle-hint-box");
    const feedback = document.getElementById("riddle-feedback");

    function renderDots() {
      dotsWrap.innerHTML = "";
      riddles.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = "riddle-dot";
        if (idx < currentRiddle) dot.classList.add("done");
        else if (idx === currentRiddle) dot.classList.add("active");
        dotsWrap.appendChild(dot);
      });
    }

    function renderCurrentRiddle() {
      transitioning = false;
      const item = riddles[currentRiddle];
      renderDots();
      numEl.textContent = `RIDDLE ${currentRiddle + 1} OF ${riddles.length}`;
      questionEl.textContent = item.question;
      hintBox.textContent = item.hint || "Follow your heart!";
      hintBox.classList.add("hidden");
      feedback.textContent = "";
      feedback.classList.remove("success");

      optionsEl.innerHTML = "";
      if (item.type === "text") {
        optionsEl.classList.add("hidden");
        textWrap.classList.remove("hidden");
        textInput.value = "";
      } else {
        textWrap.classList.add("hidden");
        optionsEl.classList.remove("hidden");
        item.options.forEach((optText, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.textContent = optText;
          btn.addEventListener("click", () => handleChoice(btn, idx));
          optionsEl.appendChild(btn);
        });
      }
    }

    function advanceRiddle() {
      playChime("match");
      feedback.textContent = "Spot on ♥";
      feedback.classList.add("success");
      transitioning = true;

      setTimeout(() => {
        if (currentRiddle + 1 < riddles.length) {
          currentRiddle += 1;
          renderCurrentRiddle();
        } else {
          showUnlockModal("All Four Star Keys Unlocked!", cfg.riddlesUnlockNote, 5);
        }
      }, 650);
    }

    function handleChoice(btn, idx) {
      if (transitioning) return;
      const item = riddles[currentRiddle];
      if (idx === item.correctIndex) {
        btn.classList.add("correct");
        advanceRiddle();
      } else {
        playChime("error");
        btn.classList.add("wrong");
        setTimeout(() => btn.classList.remove("wrong"), 380);
        feedback.textContent = item.wrongFeedback || "Almost! Try another answer.";
      }
    }

    textSubmit.addEventListener("click", () => {
      if (transitioning) return;
      const item = riddles[currentRiddle];
      const val = textInput.value.trim().toLowerCase();
      const expected = String(item.answer || "").trim().toLowerCase();
      if (val && val === expected) {
        advanceRiddle();
      } else {
        playChime("error");
        feedback.textContent = item.wrongFeedback || "Not quite — try again!";
      }
    });

    textInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        textSubmit.click();
      }
    });

    hintBtn.addEventListener("click", () => {
      hintBox.classList.toggle("hidden");
    });

    function reset() {
      currentRiddle = 0;
      renderCurrentRiddle();
    }

    reset();
    return { reset };
  }

  // -----------------------------
  // Chapter V: Finale Vault
  // -----------------------------
  function getKeepsakeArt(type) {
    if (type === "coffee") {
      return `<svg viewBox="0 0 240 180" width="100%" height="100%">
        <rect width="240" height="180" fill="#211438"/>
        <circle cx="120" cy="95" r="56" fill="#f2c472" opacity="0.14"/>
        <path d="M84 84h64v32a24 24 0 0 1-24 24h-16a24 24 0 0 1-24-24V84z" fill="#fde8bc"/>
        <path d="M148 92h12a10 10 0 0 1 0 20h-12" fill="none" stroke="#fde8bc" stroke-width="6"/>
        <path d="M104 68c-4-10 6-14 2-24M122 66c-4-10 6-14 2-24" stroke="#f7a8b8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <ellipse cx="116" cy="142" rx="46" ry="6" fill="#f2c472" opacity="0.5"/>
      </svg>`;
    }
    if (type === "fireworks") {
      return `<svg viewBox="0 0 240 180" width="100%" height="100%">
        <rect width="240" height="180" fill="#160f2c"/>
        <g stroke-linecap="round" stroke-width="2.5">
          <path d="M90 65l-18-18M90 65l18-18M90 65l-24 4M90 65l24 4M90 65l-14 22M90 65l14 22M90 65v-26" stroke="#f2c472"/>
          <path d="M162 88l-14-14M162 88l14-14M162 88l-19 2M162 88l19 2M162 88l-12 16M162 88l12 16M162 88v-20" stroke="#f7a8b8"/>
        </g>
        <path d="M0 155 Q60 138 120 152 T240 148 L240 180 L0 180 Z" fill="#0d081a"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 240 180" width="100%" height="100%">
      <rect width="240" height="180" fill="#171030"/>
      <path d="M72 44a24 24 0 1 0 22 36 18 18 0 1 1-22-36z" fill="#f2c472"/>
      <circle cx="156" cy="52" r="2.5" fill="#fde8bc"/>
      <circle cx="182" cy="78" r="2" fill="#f7a8b8"/>
      <circle cx="128" cy="88" r="2.5" fill="#fff6ea"/>
      <path d="M156 52L128 88L182 78Z" fill="none" stroke="#f2c472" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
      <path d="M0 152 Q120 128 240 152 L240 180 L0 180 Z" fill="#0b0716"/>
    </svg>`;
  }

  function renderFinaleContents() {
    const keepsakeGrid = document.getElementById("keepsake-grid");
    keepsakeGrid.innerHTML = "";
    cfg.finale.keepsakes.forEach((item) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";

      const artWrap = document.createElement("div");
      artWrap.className = "polaroid-art";
      if (item.imageUrl) {
        const img = document.createElement("img");
        img.src = item.imageUrl;
        img.alt = item.title;
        artWrap.appendChild(img);
      } else {
        artWrap.innerHTML = getKeepsakeArt(item.artType);
      }

      const titleEl = document.createElement("div");
      titleEl.className = "polaroid-title";
      titleEl.textContent = item.title;

      const captionEl = document.createElement("div");
      captionEl.className = "polaroid-caption";
      captionEl.textContent = item.caption;

      card.append(artWrap, titleEl, captionEl);
      keepsakeGrid.appendChild(card);
    });

    const couponsGrid = document.getElementById("coupons-grid");
    couponsGrid.innerHTML = "";
    cfg.finale.tickets.forEach((ticket) => {
      const isClaimed = state.claimedTickets.includes(ticket.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ticket-card ${isClaimed ? "claimed" : ""}`;

      const badge = document.createElement("div");
      badge.className = "ticket-badge";
      badge.textContent = `${cfg.year} LOVE TICKET`;

      const titleEl = document.createElement("div");
      titleEl.className = "ticket-title";
      titleEl.textContent = ticket.title;

      const descEl = document.createElement("div");
      descEl.className = "ticket-desc";
      descEl.textContent = ticket.desc;

      const statusEl = document.createElement("div");
      statusEl.className = "ticket-status";
      statusEl.textContent = isClaimed
        ? `✓ Claimed for ${cfg.year}!`
        : "Tap to claim this ticket ✦";

      btn.append(badge, titleEl, descEl, statusEl);

      btn.addEventListener("click", (e) => {
        const idx = state.claimedTickets.indexOf(ticket.id);
        if (idx === -1) {
          state.claimedTickets.push(ticket.id);
          btn.classList.add("claimed");
          statusEl.textContent = `✓ Claimed for ${cfg.year}!`;
          playChime("match");
          spawnSparkler(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 20);
        } else {
          state.claimedTickets.splice(idx, 1);
          btn.classList.remove("claimed");
          statusEl.textContent = "Tap to claim this ticket ✦";
        }
        saveState();
      });

      couponsGrid.appendChild(btn);
    });

    updateLanternCounter();
  }

  function updateLanternCounter() {
    const count = state.lanternWishes.length;
    document.getElementById("lantern-count-msg").textContent =
      count > 0 ? `${count} ${count === 1 ? "wish lantern" : "wish lanterns"} glowing in your ${cfg.year} sky.` : "";
  }

  function createFinale() {
    const sealedView = document.getElementById("vault-sealed-view");
    const openView = document.getElementById("vault-open-view");
    const openBtn = document.getElementById("open-vault-btn");
    const lanternForm = document.getElementById("lantern-form");
    const lanternInput = document.getElementById("lantern-input");

    function syncVaultView() {
      if (state.vaultOpened) {
        sealedView.classList.add("hidden");
        openView.classList.remove("hidden");
        startCelebrationSky();
      } else {
        sealedView.classList.remove("hidden");
        openView.classList.add("hidden");
        stopCelebrationSky();
      }
    }

    openBtn.addEventListener("click", () => {
      state.vaultOpened = true;
      saveState();
      playChime("finale");
      syncVaultView();
    });

    lanternForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const wish = lanternInput.value.trim();
      if (!wish) return;
      state.lanternWishes.push(wish);
      saveState();
      spawnSkyLantern(wish);
      playChime("match");
      lanternInput.value = "";
      updateLanternCounter();
    });

    renderFinaleContents();
    syncVaultView();
    return { reset: () => { renderFinaleContents(); syncVaultView(); } };
  }

  // -----------------------------
  // Bootstrap & Global Controls
  // -----------------------------
  resizeCanvases();
  requestAnimationFrame(animateBackground);
  requestAnimationFrame(animateFireworks);

  hydrateBranding();
  const cipherGame = createCipherGame();
  const memoryGame = createMemoryGame();
  const uvGame = createUvCryptexGame();
  const riddlesGame = createRiddlesGame();
  const finaleView = createFinale();

  document.getElementById("start-journey-btn").addEventListener("click", () => {
    playChime("unlock");
    goToStage(1);
  });

  navNodes.forEach((node) => {
    node.addEventListener("click", () => {
      const target = Number(node.dataset.stage);
      if (target <= state.unlockedStage) {
        playChime("step");
        goToStage(target);
      }
    });
  });

  const soundToggle = document.getElementById("sound-toggle");
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle("muted", !soundEnabled);
    if (soundEnabled) playChime("step");
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!window.confirm(`Restart the ${cfg.year} New Year mystery from the beginning?`)) return;
    localStorage.removeItem(STORAGE_KEY);
    state = { ...defaultState };
    stopCelebrationSky();
    cipherGame.reset();
    memoryGame.reset();
    uvGame.reset();
    riddlesGame.reset();
    finaleView.reset();
    goToStage(0);
  });

  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, a, .uv-card")) return;
    spawnSparkler(e.clientX, e.clientY, 12);
    if (state.currentStage === 5 && state.vaultOpened) {
      launchFirework(e.clientX, e.clientY);
    }
  });

  window.addEventListener("resize", resizeCanvases);
  goToStage(state.currentStage);
})();
