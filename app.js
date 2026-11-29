/* Lullock — one slow evening, in three movements.
 *
 * 1. The puzzle: nine tiles of a night sky, each starting a little turned,
 *    easing back toward upright over minutes, never in a hurry.
 * 2. The dusk: the page grows darker and the sound grows quieter, smoothly.
 * 3. The breath: three slow breaths, then good night.
 *
 * Everything is drawn and sounded locally. No network, no score, no timer
 * shown, no way to fail.
 */

(function () {
  "use strict";

  var SESSION_MS = 4 * 60 * 1000;   // the slow middle of the evening
  var BREATHS = 3;                  // closing breaths
  var IN_MS = 4000, OUT_MS = 6000;  // one breath: 4s in, 6s out

  var canvas = document.getElementById("puzzle");
  var ctx = canvas.getContext("2d");
  var dusk = document.getElementById("dusk");
  var phaseEl = document.getElementById("phase");
  var beginBtn = document.getElementById("begin");
  var soundBtn = document.getElementById("sound");
  var breathEl = document.getElementById("breath");
  var breathCircle = document.getElementById("breath-circle");
  var breathWord = document.getElementById("breath-word");
  var breathCount = document.getElementById("breath-count");
  var goodnightEl = document.getElementById("goodnight");

  var SIZE = canvas.width;      // 600
  var TILE = SIZE / 3;          // 200
  var started = false;
  var startTime = 0;
  var finished = false;

  /* ---- the night scene, painted once onto an offscreen canvas ---- */
  var scene = document.createElement("canvas");
  scene.width = SIZE; scene.height = SIZE;
  (function paintScene() {
    var s = scene.getContext("2d");
    var sky = s.createLinearGradient(0, 0, 0, SIZE);
    sky.addColorStop(0, "#1d2440");
    sky.addColorStop(0.55, "#2c3a5e");
    sky.addColorStop(1, "#4a4460");
    s.fillStyle = sky;
    s.fillRect(0, 0, SIZE, SIZE);

    // stars
    var i, x, y, r;
    for (i = 0; i < 90; i++) {
      x = Math.random() * SIZE; y = Math.random() * SIZE * 0.62;
      r = Math.random() * 1.6 + 0.4;
      s.fillStyle = "rgba(255, 244, 214," + (0.35 + Math.random() * 0.6) + ")";
      s.beginPath(); s.arc(x, y, r, 0, Math.PI * 2); s.fill();
    }

    // moon
    s.fillStyle = "#f2e6bd";
    s.beginPath(); s.arc(430, 130, 62, 0, Math.PI * 2); s.fill();
    s.fillStyle = "rgba(29, 36, 64, 0.25)";
    s.beginPath(); s.arc(410, 115, 12, 0, Math.PI * 2); s.fill();
    s.beginPath(); s.arc(448, 148, 8, 0, Math.PI * 2); s.fill();

    // sleepy hills
    s.fillStyle = "#232c47";
    s.beginPath();
    s.moveTo(0, 470);
    s.quadraticCurveTo(180, 380, 360, 460);
    s.quadraticCurveTo(480, 510, 600, 450);
    s.lineTo(600, 600); s.lineTo(0, 600);
    s.closePath(); s.fill();

    s.fillStyle = "#1a2138";
    s.beginPath();
    s.moveTo(0, 520);
    s.quadraticCurveTo(220, 450, 420, 520);
    s.quadraticCurveTo(520, 555, 600, 530);
    s.lineTo(600, 600); s.lineTo(0, 600);
    s.closePath(); s.fill();

    // a small house with one lit window
    s.fillStyle = "#12172a";
    s.fillRect(120, 470, 90, 70);
    s.beginPath();
    s.moveTo(105, 472); s.lineTo(165, 425); s.lineTo(225, 472);
    s.closePath(); s.fill();
    s.fillStyle = "#ffdf8a";
    s.fillRect(152, 492, 26, 30);
  })();

  /* ---- the nine tiles: each starts turned a little, settles slowly ---- */
  var tiles = [];
  (function makeTiles() {
    var row, col;
    for (row = 0; row < 3; row++) {
      for (col = 0; col < 3; col++) {
        tiles.push({
          row: row, col: col,
          angle: (Math.random() * 56 - 28) * Math.PI / 180, // -28..28 deg
          target: 0,
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.00012 + Math.random() * 0.0001,    // a breath of sway
          userTurn: 0                                        // extra turn from touch
        });
      }
    }
  })();

  function draw(now) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    var elapsed = started ? now - startTime : 0;
    var settle = started ? Math.min(1, elapsed / SESSION_MS) : 0;
    // ease-out cubic: fast enough to notice, slow enough to stay calm
    var ease = 1 - Math.pow(1 - settle, 3);

    tiles.forEach(function (t) {
      var cx = t.col * TILE + TILE / 2;
      var cy = t.row * TILE + TILE / 2;
      var angle = t.angle * (1 - ease) + t.userTurn;
      angle += Math.sin(now * t.wobbleSpeed + t.wobblePhase) * 0.02 * (1 - ease * 0.7);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.drawImage(scene, t.col * TILE, t.row * TILE, TILE, TILE, -TILE / 2, -TILE / 2, TILE, TILE);
      ctx.restore();
    });

    // faint seams, so the puzzle reads as pieces, not one picture
    ctx.strokeStyle = "rgba(10, 12, 26, 0.35)";
    ctx.lineWidth = 2;
    var g;
    for (g = 1; g < 3; g++) {
      ctx.beginPath(); ctx.moveTo(g * TILE, 0); ctx.lineTo(g * TILE, SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g * TILE); ctx.lineTo(SIZE, g * TILE); ctx.stroke();
    }
  }

  /* Touch a tile: turn it a quarter-turn toward upright, slowly. */
  function tileAt(px, py) {
    var rect = canvas.getBoundingClientRect();
    var x = (px - rect.left) * (SIZE / rect.width);
    var y = (py - rect.top) * (SIZE / rect.height);
    var col = Math.floor(x / TILE), row = Math.floor(y / TILE);
    if (col < 0 || col > 2 || row < 0 || row > 2) return null;
    return tiles[row * 3 + col];
  }

  var dragTile = null, dragStartY = 0, dragStartTurn = 0;
  canvas.addEventListener("pointerdown", function (e) {
    dragTile = tileAt(e.clientX, e.clientY);
    if (!dragTile) return;
    dragStartY = e.clientY;
    dragStartTurn = dragTile.userTurn;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragTile) return;
    dragTile.userTurn = dragStartTurn + (e.clientY - dragStartY) * 0.004;
  });
  canvas.addEventListener("pointerup", function () {
    if (!dragTile) return;
    // let go: the tile drifts the rest of the way home on its own
    var t = dragTile;
    dragTile = null;
    var start = t.userTurn, t0 = performance.now();
    (function settleBack(now) {
      var k = Math.min(1, (now - t0) / 4000);
      t.userTurn = start * (1 - k * k * (3 - 2 * k));
      if (k < 1) requestAnimationFrame(settleBack);
      else t.userTurn = 0;
    })(performance.now());
  });

  /* ---- the dusk: light and sound fade together, smoothly ---- */
  var audio = null;   // { ctx, master, noiseGain, padGain }

  function startAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ac = new AC();

    // soft brown noise, like a room with the windows shut
    var len = ac.sampleRate * 2;
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0), last = 0, i;
    for (i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.0;
    }
    var noise = ac.createBufferSource();
    noise.buffer = buf; noise.loop = true;
    var low = ac.createBiquadFilter();
    low.type = "lowpass"; low.frequency.value = 420;
    var noiseGain = ac.createGain(); noiseGain.gain.value = 0.10;

    // a low, warm pad: two sines a fifth apart, barely there
    var padGain = ac.createGain(); padGain.gain.value = 0.045;
    var o1 = ac.createOscillator(); o1.type = "sine"; o1.frequency.value = 110;
    var o2 = ac.createOscillator(); o2.type = "sine"; o2.frequency.value = 164.81;
    var o3 = ac.createOscillator(); o3.type = "sine"; o3.frequency.value = 220;
    o1.connect(padGain); o2.connect(padGain); o3.connect(padGain);
    noise.connect(low); low.connect(noiseGain);
    noiseGain.connect(ac.destination); padGain.connect(ac.destination);
    noise.start(); o1.start(); o2.start(); o3.start();

    audio = { ctx: ac, master: null, noiseGain: noiseGain, padGain: padGain, on: true };
  }

  function setSound(on) {
    if (on && !audio) startAudio();
    if (!audio) return;
    if (on && audio.ctx.state === "suspended") audio.ctx.resume();
    audio.on = on;
    var target = on ? 1 : 0;
    var t = audio.ctx.currentTime;
    audio.noiseGain.gain.setTargetAtTime(on ? 0.10 : 0, t, 1.5);
    audio.padGain.gain.setTargetAtTime(on ? 0.045 : 0, t, 1.5);
    soundBtn.textContent = on ? "Sound: on" : "Sound: off";
    soundBtn.setAttribute("aria-pressed", String(on));
  }
  soundBtn.addEventListener("click", function () {
    setSound(!audio || !audio.on);
  });

  /* ---- the session clock: dimming follows elapsed time ---- */
  function tick(now) {
    draw(now);
    if (started && !finished) {
      var elapsed = now - startTime;
      var k = Math.min(1, elapsed / SESSION_MS);
      // dusk deepens from clear to 62% dark, eased so no step is felt
      var eased = k * k * (3 - 2 * k);
      dusk.style.opacity = (eased * 0.62).toFixed(3);
      if (audio && audio.on) {
        // the room gets quieter as it gets darker: full volume to a whisper
        var vol = 1 - eased * 0.8;
        var t = audio.ctx.currentTime;
        audio.noiseGain.gain.setTargetAtTime(0.10 * vol, t, 2);
        audio.padGain.gain.setTargetAtTime(0.045 * vol, t, 2);
      }
      if (k < 0.33) phaseEl.textContent = "The tiles are turning. The room is still bright.";
      else if (k < 0.66) phaseEl.textContent = "Halfway through the evening. The light is going soft.";
      else if (k < 1) phaseEl.textContent = "Almost dark now. Nearly time to breathe.";
      else beginBreath();
    }
    if (!finished) requestAnimationFrame(tick);
  }

  /* ---- the close: three slow breaths ---- */
  function beginBreath() {
    finished = true;
    phaseEl.textContent = "The puzzle has settled. Time for three slow breaths.";
    breathEl.classList.remove("hidden");
    document.getElementById("puzzle-wrap").style.opacity = "0.35";
    var n = 0;
    (function oneBreath() {
      n++;
      breathCount.textContent = "Breath " + n + " of " + BREATHS;
      breathWord.textContent = "breathe in";
      breathCircle.style.transitionDuration = (IN_MS / 1000) + "s";
      breathCircle.style.transform = "scale(1.25)";
      setTimeout(function () {
        breathWord.textContent = "breathe out";
        breathCircle.style.transitionDuration = (OUT_MS / 1000) + "s";
        breathCircle.style.transform = "scale(1)";
        setTimeout(function () {
          if (n < BREATHS) oneBreath();
          else {
            breathEl.classList.add("hidden");
            goodnightEl.classList.remove("hidden");
            dusk.style.opacity = "0.78";
            phaseEl.textContent = "Good night.";
            beginBtn.textContent = "Good night.";
            if (audio && audio.on) {
              var t = audio.ctx.currentTime;
              audio.noiseGain.gain.setTargetAtTime(0, t, 4);
              audio.padGain.gain.setTargetAtTime(0, t, 4);
            }
          }
        }, OUT_MS);
      }, IN_MS);
    })();
  }

  beginBtn.addEventListener("click", function () {
    if (started) return;
    started = true;
    startTime = performance.now();
    beginBtn.disabled = true;
    beginBtn.textContent = "Evening in progress…";
    phaseEl.textContent = "The tiles are turning. The room is still bright.";
  });

  requestAnimationFrame(tick);
})();
