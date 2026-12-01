/* Benmales — pemutar album. Lagu tertanam, tidak bisa ditambah atau dihapus. */
(function () {
  'use strict';

  const TRACKS = [
    { title: 'Indah dan Seimbang',      file: 'songs/01-indah-dan-seimbang.mp3',      dur: 102 },
    { title: 'Kamu dan Angin',          file: 'songs/02-kamu-dan-angin.mp3',          dur: 338 },
    { title: 'Hujan di Luar',           file: 'songs/03-hujan-di-luar.mp3',           dur: 234 },
    { title: 'Bintang dan Bulan',       file: 'songs/04-bintang-dan-bulan.mp3',       dur: 308 },
    { title: 'Lagu Untuk Dinda',        file: 'songs/05-lagu-untuk-dinda.mp3',        dur: 242 },
    { title: 'Lima Titik Waktu',        file: 'songs/06-lima-titik-waktu.mp3',        dur: 326 },
    { title: 'Males Bikin Lagu',        file: 'songs/07-males-bikin-lagu.mp3',        dur: 106 },
    { title: 'Beda yang Sama',          file: 'songs/08-beda-yang-sama.mp3',          dur: 210 },
    { title: 'Bumi Terlalu Tua',        file: 'songs/09-bumi-terlalu-tua.mp3',        dur: 224 },
    { title: 'Na Na Nay',               file: 'songs/10-na-na-nay.mp3',               dur: 260 },
    { title: 'Pagi Masih Jauh',         file: 'songs/11-pagi-masih-jauh.mp3',         dur: 332 },
    { title: 'Masih di Jogja',          file: 'songs/12-masih-di-jogja.mp3',          dur: 258 },
    { title: 'Terbatabata Berkacakaca', file: 'songs/13-terbatabata-berkacakaca.mp3', dur: 228 }
  ];

  const $ = (id) => document.getElementById(id);
  const audio = $('audio');
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };

  let idx = 0;
  let playing = false;
  let vol = 7;
  try { const v = parseInt(localStorage.getItem('bm-vol'), 10); if (v >= 0 && v <= 10) vol = v; } catch (e) {}

  /* ---------- Audio graph (dibuat saat tombol pertama ditekan) ---------- */
  let ctx = null, analyser = null, gain = null, freq = null;
  function ensureAudio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { audio.volume = vol / 10; return; }
    ctx = new AC();
    const src = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    gain = ctx.createGain();
    src.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);
    freq = new Uint8Array(analyser.frequencyBinCount);
    applyVolume();
  }
  function applyVolume() {
    const g = Math.pow(vol / 10, 1.6);
    if (gain) gain.gain.value = g; else audio.volume = g;
  }

  /* ---------- Daftar lagu ---------- */
  const list = $('list');
  const rows = TRACKS.map((t, i) => {
    const b = document.createElement('button');
    b.className = 'row';
    b.setAttribute('aria-label', 'Putar ' + t.title);
    b.innerHTML = '<span class="num">' + pad(i + 1) + '</span><span class="ttl"></span><span class="dur">' +
      Math.floor(t.dur / 60) + ':' + pad(t.dur % 60) + '</span>';
    b.querySelector('.ttl').textContent = t.title;
    b.addEventListener('click', () => { load(i); play(); });
    list.appendChild(b);
    return b;
  });

  function load(i) {
    idx = (i + TRACKS.length) % TRACKS.length;
    audio.src = TRACKS[idx].file;
    audio.load();
    rows.forEach((r, j) => r.classList.toggle('active', j === idx));
    rows[idx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('title').textContent = TRACKS[idx].title.toUpperCase();
    updateStatus();
    updateMediaSession();
  }
  function play() {
    ensureAudio();
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
    playing = true;
    updateStatus();
  }
  function stop() {
    audio.pause();
    audio.currentTime = 0;
    playing = false;
    pose = 0;
    updateStatus();
  }
  function updateStatus() {
    $('status').textContent = (playing ? '▶' : '■') + ' TRK ' + pad(idx + 1) + '/' + TRACKS.length;
  }

  $('play').addEventListener('click', () => { if (!playing) play(); });
  $('stop').addEventListener('click', stop);
  $('prev').addEventListener('click', () => { const was = playing; load(idx - 1); if (was) play(); });
  $('next').addEventListener('click', () => { const was = playing; load(idx + 1); if (was) play(); });
  audio.addEventListener('ended', () => { load(idx + 1); play(); });

  /* ---------- Volume ---------- */
  const segs = $('segs');
  for (let i = 0; i < 10; i++) segs.appendChild(document.createElement('div'));
  function setVol(v) {
    vol = Math.max(0, Math.min(10, v));
    applyVolume();
    $('volText').textContent = 'VOLUME ' + pad(vol);
    [...segs.children].forEach((s, i) => s.classList.toggle('on', i < vol));
    $('knob').style.transform = 'rotate(' + (-135 + vol * 27) + 'deg)';
    $('knob').setAttribute('aria-valuenow', vol);
    try { localStorage.setItem('bm-vol', vol); } catch (e) {}
  }
  $('volDown').addEventListener('click', () => setVol(vol - 1));
  $('volUp').addEventListener('click', () => setVol(vol + 1));
  // Kenop: geser ke atas/bawah untuk mengubah volume
  (function knobDrag() {
    const k = $('knob');
    let y0 = 0, v0 = 0, active = false;
    k.addEventListener('pointerdown', (e) => { active = true; y0 = e.clientY; v0 = vol; k.setPointerCapture(e.pointerId); });
    k.addEventListener('pointermove', (e) => { if (active) setVol(v0 + Math.round((y0 - e.clientY) / 14)); });
    const end = () => { active = false; };
    k.addEventListener('pointerup', end);
    k.addEventListener('pointercancel', end);
    k.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') setVol(vol + 1);
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') setVol(vol - 1);
    });
  })();

  /* ---------- Media Session (kontrol di notifikasi / layar kunci bila didukung) ---------- */
  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: TRACKS[idx].title, artist: 'Benmales' });
      navigator.mediaSession.setActionHandler('play', play);
      navigator.mediaSession.setActionHandler('pause', stop);
      navigator.mediaSession.setActionHandler('previoustrack', () => { load(idx - 1); play(); });
      navigator.mediaSession.setActionHandler('nexttrack', () => { load(idx + 1); play(); });
    } catch (e) {}
  }

  /* ---------- Layar LCD: sprite piksel + ombak ---------- */
  const SP = window.BM_SPRITES;
  const cv = $('scene');
  const g = cv.getContext('2d');
  const W = 96, H = 54, LCD = '#C8D2B2', INK = '#26301F';

  function drawGrid(rowsArr, alpha) {
    g.globalAlpha = alpha;
    for (let y = 0; y < rowsArr.length; y++) {
      const r = rowsArr[y];
      for (let x = 0; x < r.length; x++) if (r.charCodeAt(x) === 35) g.fillRect(x, y, 1, 1);
    }
    g.globalAlpha = 1;
  }

  let pose = 0;
  let lastBeat = 0;
  let bassAvg = 0;
  let level = 0;       // tingkat suara yang dihaluskan 0..1
  let pulse = 0;       // dorongan sesaat setiap beat
  let phase = 0;
  let lastT = performance.now();

  function analyse(now) {
    if (!analyser || !playing || audio.paused) {
      level += (0 - level) * 0.05;
      pulse *= 0.9;
      return;
    }
    analyser.getByteFrequencyData(freq);
    let bass = 0; for (let i = 1; i <= 8; i++) bass += freq[i]; bass /= 8;          // ±40–350 Hz
    let all = 0; for (let i = 1; i < 200; i++) all += freq[i]; all /= 199;
    const lv = Math.min(1, all / 140);
    level += (lv - level) * (lv > level ? 0.35 : 0.06);
    bassAvg = bassAvg ? bassAvg * 0.94 + bass * 0.06 : bass;

    const since = now - lastBeat;
    const isBeat = bass > bassAvg * 1.18 && bass > 70 && since > 260;
    if (isBeat || (since > 900 && level > 0.08)) {
      lastBeat = now;
      pose ^= 1;
      if (isBeat) pulse = 1;
    }
    pulse *= 0.9;
  }

  function drawScene(now) {
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    analyse(now);
    phase += dt * (1.2 + level * 3);

    g.fillStyle = LCD; g.fillRect(0, 0, W, H);
    g.fillStyle = INK;
    drawGrid(SP.S, 1);
    drawGrid(pose ? SP.B : SP.A, 1);
    drawGrid(pose ? SP.A : SP.B, 0.07);

    // Ombak: tinggi mengikuti tingkat suara & beat
    const amp = playing ? 0.25 + level * 0.55 + pulse * 0.35 : 0.06;
    for (let x = 0; x < W; x++) {
      const w = Math.sin(x * 0.22 - phase) * 0.6 + Math.sin(x * 0.53 + phase * 1.6) * 0.4;
      const h = Math.max(1, Math.round(2 + amp * (5 + 4 * w)));
      const top = H - 1 - h;
      const gTop = H - 1 - Math.round(2 + 1.15 * (5 + 4 * w));     // bayangan ombak tertinggi (gaya LCD)
      if (gTop < top) { g.globalAlpha = 0.08; g.fillRect(x, Math.max(41, gTop), 1, 1); g.globalAlpha = 1; }
      g.fillRect(x, top, 1, 1);                                    // puncak ombak
      if (w > 0.55 && amp > 0.3) g.fillRect(x, top - 1, 1, 1);     // buih
      for (let y = top + 1; y < H; y++) if ((x + y) % 2 === 0 || y > H - 3) g.fillRect(x, y, 1, 1);
    }

    // Waktu & progres
    const d = audio.duration && isFinite(audio.duration) ? audio.duration : TRACKS[idx].dur;
    const t = audio.currentTime || 0;
    $('time').textContent = fmt(t) + ' / ' + fmt(d);
    $('progress').style.width = (d ? (t / d) * 100 : 0) + '%';

    requestAnimationFrame(drawScene);
  }

  /* ---------- Mulai ---------- */
  setVol(vol);
  load(0);
  requestAnimationFrame(drawScene);
})();
