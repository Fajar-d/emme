/* ==========================================================
   1. KONFIGURASI — EDIT ISI WEBSITE DI SINI
   ========================================================== */
// FOTO UNTUK MARQUEE — ganti dengan fotomu sendiri.
// Isi dengan path file atau URL, contoh: "photos/kita-1.jpg". Minimal 1 foto, tidak ada batas maksimal.
// Jika array ini kosong, website memakai gambar gradien bawaan agar tampilan tetap utuh.
const PHOTOS = [
  "assets/foto/8acee83a06d404fbcdcfa8b6f78502f6_0.webp",
  "assets/foto/38169e28dea93761176c5a31e8064916_0.webp",
  "assets/foto/foto-1.jpg",
  "assets/foto/03081905b8b50e000eab3091c7e55e53_0.jpg",
  "assets/foto/3c73761f8662e1b0c166aabcb09aa3bc_0.webp",
  "assets/foto/8acee83a06d404fbcdcfa8b6f78502f6_0.webp",
  "assets/foto/38169e28dea93761176c5a31e8064916_0.webp",
  "assets/foto/foto-1.jpg",
  "assets/foto/03081905b8b50e000eab3091c7e55e53_0.jpg",
  "assets/foto/3c73761f8662e1b0c166aabcb09aa3bc_0.webp",

];
// MEMBUAT FOTO MARQUEE
(function createMarquee() {
  if (!PHOTOS.length) return;

  const tracks = [
    document.querySelector("#track1"),
    document.querySelector("#track2")
  ];

  tracks.forEach(track => {
    if (!track) return;

    track.style.setProperty("--n", PHOTOS.length);

    // Dua salinan agar animasi bisa berputar mulus
    for (let copy = 0; copy < 2; copy++) {
      PHOTOS.forEach(src => {
        const frame = document.createElement("div");
        frame.className = "ph";

        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "eager";
        img.draggable = false;

        frame.appendChild(img);
        track.appendChild(frame);
      });
    }
  });
})();

const CONFIG = {
  enableEditor: false,      // tombol ✎ untuk mengedit pesan di halaman. Ubah ke false sebelum dikirim ke dia.
  autoMusic: true,         // musik mulai saat tombol pembuka diklik
  musicSrc: "assets/music/ssstik.io_1796363439718.mp3",           // isi mis. "lagu.mp3" untuk lagu sendiri. Kosong = musik ambient bawaan
  typingSpeed: 38,         // milidetik per huruf (makin kecil makin cepat)

  recipient: "Astra",   // nama penerima
  sender: "Fajar",        // namamu (tampil sebagai tanda tangan)

  opening: {
    eyebrow: "For u, someone that i love",
    title: "Hey, there's something I've been wanting to tell you.",
  },

  greeting: "Hi, {name}.",   // {name} otomatis diganti nama penerima

  // Setiap item = satu paragraf yang diketik bertahap
  message: [ 
  "I'm not sure how to put all of this into words, but I guess writing it down is the best way I can express what's been on my mind.",
  "Somehow, getting to know you has made even the simplest moments feel more meaningful. There's something about your presence, your little habits, and the way you see the world that I've grown to appreciate more than I can explain.",
  "I didn't think much of it at first. I simply enjoyed talking to you. But eventually, I found myself looking forward to our conversations, hoping to hear from you, and smiling at the little moments we share.",
  "I don't want this to feel like an expectation or an obligation. I just wanted to be honest with you, because keeping these feelings to myself no longer felt right."
  ],

  confession: {
    lines: [               // muncul satu per satu
    "I like the way things feel when I'm around you.",
    "I like our conversations, even the most random ones.",
    "And honestly, I'd like to get to know you a little more."
    ],
    big: "I think I like you. More than I planned to."   // kalimat inti (highlight)
  },

  question: "Would you like to give us a chance?",

  yes: {
    title: "Well, I guess this is where we begin",
    text:  "Thank you for giving this a chance. I don't know what the future holds, but I'd really like to make the most of whatever comes next with you."
  },

  wait: {
    title: "That's completely okay.",
    text: "Take all the time you need. I don't want you to feel pressured. I'm just glad I got to be honest with you."
  }
};

/* ==========================================================
   2. HELPER & STATE
   ========================================================== */
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const KEY = 'confession-edits';

// Gabungkan CONFIG dengan hasil edit yang tersimpan di browser
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
const S = {
  recipient: saved.recipient || CONFIG.recipient,
  sender: saved.sender || CONFIG.sender,
  message: saved.message && saved.message.length ? saved.message : CONFIG.message
};

// Isi semua teks statis dari CONFIG
function fillTexts() {
  $('#openEyebrow').textContent = CONFIG.opening.eyebrow;
  $('#openTitle').textContent = CONFIG.opening.title;
  $('#openSub').textContent = CONFIG.opening.sub;
  $('#greeting').textContent = CONFIG.greeting.replace('{name}', S.recipient);
  $('#question').textContent = CONFIG.question;
  $('#yesTitle').textContent = CONFIG.yes.title;
  $('#yesText').textContent = CONFIG.yes.text;
  $('#waitTitle').textContent = CONFIG.wait.title;
  $('#waitText').textContent = CONFIG.wait.text;
}
fillTexts();

/* ==========================================================
   3. LANGIT: bintang, partikel melayang, kembang api, kelopak
   ========================================================== */
const sky = (() => {
  const cv = $('#sky'), c = cv.getContext('2d');
  const D = Math.min(window.devicePixelRatio || 1, 2);
  const PAL = ['243,223,193', '240,168,189', '185,162,255'];   // emas, mawar, ungu
  let W, H, speed = 1, shoot = null, petals = null;
  const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.3, 1.4), p: rand(0, 6.28), s: rand(.5, 2) }));
  const fx = [];

  function resize() {
    W = innerWidth; H = innerHeight;
    cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0);
  }
  addEventListener('resize', resize); resize();

  const mkFloat = init => ({
    x: rand(0, W), y: init ? rand(0, H) : H + 20, r: rand(1, 3.2), vy: rand(.12, .4), ph: rand(0, 6.28),
    heart: Math.random() < .18, col: PAL[(Math.random() * 3) | 0], a: rand(.25, .7)
  });
  const floats = Array.from({ length: 36 }, () => mkFloat(true));

  // Ledakan percikan cahaya
  function burst(x, y, n = 26, power = 3, life = 80) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.28), s = rand(.4, 1) * power;
      fx.push({ t: 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .03, fr: .97, life: 0, max: rand(life * .6, life * 1.2), r: rand(1, 2.4), col: PAL[(Math.random() * 3) | 0] });
    }
  }
  // Kelopak jatuh
  function petal() {
    fx.push({ t: 'p', x: rand(0, W), y: -12, vx: rand(-.3, .3), vy: rand(.6, 1.4), g: 0, fr: 1, life: 0, max: 1e9, r: rand(4, 8), rot: rand(0, 6.28), vr: rand(-.03, .03), ph: rand(0, 6.28), col: Math.random() < .5 ? '240,168,189' : '243,223,193' });
  }
  // Perayaan: kembang api bertahap + hujan kelopak
  function celebrate() {
    let n = 0;
    const t = setInterval(() => { burst(rand(.15, .85) * W, rand(.12, .5) * H, 70, 4.5, 100); if (++n > 9) clearInterval(t); }, 700);
    clearInterval(petals); petals = setInterval(petal, 170);
    setTimeout(() => clearInterval(petals), 14000);
  }
  const calm = on => { speed = on ? .35 : 1; };

  // Jejak kilau mengikuti jari / kursor
  let lastMove = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastMove > 60) { lastMove = now; burst(e.clientX, e.clientY, 2, .7, 45); }
  });

  function frame(t) {
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    // bintang berkelip
    for (const s of stars) {
      c.fillStyle = `rgba(236,230,247,${.25 + .6 * Math.abs(Math.sin(t / 1000 * s.s + s.p))})`;
      c.beginPath(); c.arc(s.x * W, s.y * H, s.r, 0, 6.28); c.fill();
    }
    // bintang jatuh sesekali
    if (!shoot && Math.random() < .003) shoot = { x: rand(.3, 1) * W, y: rand(0, .4) * H, k: 0 };
    if (shoot) {
      const x = shoot.x - shoot.k * 9, y = shoot.y + shoot.k * 4, g = c.createLinearGradient(x, y, x + 60, y - 26);
      g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = g; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60, y - 26); c.stroke();
      if (++shoot.k > 55) shoot = null;
    }
    // partikel melayang
    floats.forEach((p, i) => {
      p.y -= p.vy * speed; p.x += Math.sin(t / 1500 + p.ph) * .3;
      if (p.y < -20) floats[i] = mkFloat(false);
      if (p.heart) { c.fillStyle = `rgba(${p.col},${p.a * .8})`; c.font = `${p.r * 5}px serif`; c.fillText('♥', p.x, p.y); }
      else {
        c.fillStyle = `rgba(${p.col},${p.a * .18})`; c.beginPath(); c.arc(p.x, p.y, p.r * 3.2, 0, 6.28); c.fill();
        c.fillStyle = `rgba(${p.col},${p.a})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.28); c.fill();
      }
    });
    // percikan & kelopak
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.vx *= p.fr; p.vy = p.vy * p.fr + p.g; p.x += p.vx; p.y += p.vy; p.life++;
      if (p.life > p.max || p.y > H + 30) { fx.splice(i, 1); continue; }
      if (p.t === 's') {
        c.fillStyle = `rgba(${p.col},${1 - p.life / p.max})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.28); c.fill();
      } else {
        p.rot += p.vr; p.x += Math.sin(p.life / 30 + p.ph) * .6;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = `rgba(${p.col},.7)`;
        c.beginPath(); c.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); c.fill(); c.restore();
      }
    }
    c.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { burst, celebrate, calm };
})();

/* ==========================================================
   4. MUSIK — ambient sintetis (atau file mp3 via CONFIG.musicSrc)
   ========================================================== */
const music = (() => {
  const btn = $('#musicBtn');
  let on = false, ac, lp, audio;
  const CHORDS = [[110, 220, 261.63, 329.63], [87.31, 174.61, 261.63, 349.23], [130.81, 196, 261.63, 329.63], [98, 196, 246.94, 293.66]];
  const PENTA = [440, 523.25, 587.33, 659.25, 783.99];
  let ci = 0;

  function tone(f, dur, type, vol, att) {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + dur + .1);
  }
  function initSynth() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain(); master.gain.value = .6; master.connect(ac.destination);
    lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(master);
    // gema lembut agar terasa luas
    const dl = ac.createDelay(); dl.delayTime.value = .45;
    const fb = ac.createGain(); fb.gain.value = .45; const wet = ac.createGain(); wet.gain.value = .5;
    lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
    const chord = () => { if (ac.state !== 'running') return; CHORDS[ci++ % 4].forEach(f => tone(f, 8, 'triangle', .05, 2.5)); };
    chord(); setInterval(chord, 6000);
    setInterval(() => { if (ac.state === 'running' && Math.random() < .65) tone(PENTA[(Math.random() * 5) | 0], 3.2, 'sine', .07, .02); }, 1700);
  }
  function toggle(force) {
    const want = force === undefined ? !on : force;
    if (want === on) return;
    on = want; btn.classList.toggle('on', on);
    if (CONFIG.musicSrc) {
      audio = audio || Object.assign(new Audio(CONFIG.musicSrc), { loop: true, volume: .5 });
      on ? audio.play().catch(() => {}) : audio.pause();
    } else if (on) { if (!ac) initSynth(); ac.resume(); }
    else if (ac) ac.suspend();
  }
  btn.addEventListener('click', () => toggle());
  return { toggle };
})();

/* ==========================================================
   5. ALUR SCENE (dengan fade in/out)
   ========================================================== */
let current = 's-open', runId = 0;   // runId membatalkan animasi yang sedang berjalan saat pindah scene
const hooks = { 's-message': runMessage, 's-confession': runConfession, 's-yes': () => { sky.celebrate(); }, 's-wait': () => sky.calm(true) };

async function go(id, delay = 750) {
  runId++;
  $('#' + current).classList.remove('active');
  sky.calm(false);
  document.body.classList.toggle('glow', ['s-confession', 's-question', 's-yes'].includes(id));
  await sleep(delay);
  const el = $('#' + id);
  el.scrollTop = 0; el.classList.add('active'); current = id;
  if (hooks[id]) hooks[id]();
}

// Efek ripple pada semua tombol
document.addEventListener('click', e => {
  const b = e.target.closest('.btn'); if (!b) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
  s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(s); setTimeout(() => s.remove(), 700);
});

/* ---- Scene 1: Opening ---- */
$('#openBtn').addEventListener('click', e => {
  const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const bloom = $('#bloom'); bloom.style.left = x + 'px'; bloom.style.top = y + 'px'; bloom.classList.add('go');
  sky.burst(x, y, 60, 4, 90);
  if (CONFIG.autoMusic) music.toggle(true);
  go('s-message', 1000);
  setTimeout(() => bloom.classList.remove('go'), 1600);
});

/* ---- Scene 2: Pesan personal (typing) ---- */
let fast = false;
$('#letter').addEventListener('click', () => { fast = true; });   // klik surat = percepat
const wait = ms => fast ? Promise.resolve() : sleep(ms);

async function runMessage() {
  const id = ++runId, box = $('#typed'), btn = $('#toConfession');
  fast = false; box.innerHTML = ''; btn.classList.add('is-hidden');
  await sleep(1200);
  for (const text of S.message) {
    const p = document.createElement('p'), caret = document.createElement('span');
    caret.className = 'caret'; p.appendChild(caret); box.appendChild(p);
    for (const ch of text) {
      if (id !== runId) return;
      caret.before(ch);
      await wait(/[.,!?]/.test(ch) ? CONFIG.typingSpeed * 7 : CONFIG.typingSpeed + Math.random() * 22);
    }
    caret.remove();
    $('#s-message').scrollTo({ top: 1e5, behavior: 'smooth' });   // scroll halus mengikuti teks
    await wait(700);
  }
  if (id === runId) btn.classList.remove('is-hidden');
}
$('#toConfession').addEventListener('click', () => go('s-confession'));

/* ---- Scene 3: The Confession ---- */
async function runConfession() {
  const id = ++runId, box = $('#confLines'), big = $('#confBig'), sig = $('#confSign'), btn = $('#toQuestion');
  box.innerHTML = ''; big.innerHTML = ''; big.classList.remove('show'); sig.classList.remove('show'); btn.classList.add('is-hidden');
  await sleep(1600);
  for (const t of CONFIG.confession.lines) {
    if (id !== runId) return;
    const p = document.createElement('p'); p.className = 'line'; p.textContent = t; box.appendChild(p);
    void p.offsetWidth; p.classList.add('in');
    await sleep(2300);
  }
  if (id !== runId) return;
  // Kalimat inti: huruf muncul satu per satu
  let n = 0;
  CONFIG.confession.big.split(' ').forEach(word => {
    const w = document.createElement('span'); w.className = 'w';
    [...word].forEach(ch => { const s = document.createElement('span'); s.textContent = ch; s.style.animationDelay = (n++ * 75) + 'ms'; w.appendChild(s); });
    big.append(w, ' ');
  });
  big.classList.add('show');
  sky.burst(innerWidth / 2, innerHeight * .45, 90, 3.2, 110);
  await sleep(n * 75 + 1400);
  if (id !== runId) return;
  sig.textContent = '— ' + S.sender; sig.classList.add('show');
  await sleep(1800);
  if (id === runId) btn.classList.remove('is-hidden');
}
$('#toQuestion').addEventListener('click', () => go('s-question'));

/* ---- Scene 4: Pertanyaan terakhir ---- */
$('#yesBtn').addEventListener('click', () => go('s-yes', 900));
$('#timeBtn').addEventListener('click', () => go('s-wait', 900));
$('#backBtn').addEventListener('click', () => go('s-question'));
$('#restartBtn').addEventListener('click', () => go('s-open'));

/* ==========================================================
   6. EDITOR PESAN (disimpan di browser lewat localStorage)
   ========================================================== */
const ed = $('#editor');
if (CONFIG.enableEditor) $('#editBtn').hidden = false;
$('#editBtn').addEventListener('click', () => {
  $('#edName').value = S.recipient; $('#edFrom').value = S.sender; $('#edMsg').value = S.message.join('\n\n');
  ed.hidden = false;
});
$('#edCancel').addEventListener('click', () => { ed.hidden = true; });
$('#edSave').addEventListener('click', () => {
  S.recipient = $('#edName').value.trim() || CONFIG.recipient;
  S.sender = $('#edFrom').value.trim() || CONFIG.sender;
  const msg = $('#edMsg').value.split(/\n+/).map(s => s.trim()).filter(Boolean);
  S.message = msg.length ? msg : CONFIG.message;
  try { localStorage.setItem(KEY, JSON.stringify({ recipient: S.recipient, sender: S.sender, message: S.message })); } catch (e) {}
  fillTexts(); ed.hidden = true;
  if (current === 's-message') runMessage();   // ulangi pengetikan dengan isi baru
});
$('#edReset').addEventListener('click', () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
