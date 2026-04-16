/* ═══════════════════════════════════════════
   LinguaX — Azure Translator
   Application Script  ·  app.js
═══════════════════════════════════════════ */

'use strict';

// ── State ──────────────────────────────────
let azureKey      = '';
let azureLocation = '';
let translationHistory = [];
let translationCount   = 0;

// ── Azure Supported Languages ──────────────
const LANGUAGES = [
  { code: 'af',    name: 'Afrikaans'    },
  { code: 'ar',    name: 'Arabic'       },
  { code: 'bn',    name: 'Bengali'      },
  { code: 'bs',    name: 'Bosnian'      },
  { code: 'bg',    name: 'Bulgarian'    },
  { code: 'ca',    name: 'Catalan'      },
  { code: 'zh-Hans',name:'Chinese (Simplified)'},
  { code: 'zh-Hant',name:'Chinese (Traditional)'},
  { code: 'hr',    name: 'Croatian'     },
  { code: 'cs',    name: 'Czech'        },
  { code: 'da',    name: 'Danish'       },
  { code: 'nl',    name: 'Dutch'        },
  { code: 'en',    name: 'English'      },
  { code: 'et',    name: 'Estonian'     },
  { code: 'fi',    name: 'Finnish'      },
  { code: 'fr',    name: 'French'       },
  { code: 'de',    name: 'German'       },
  { code: 'el',    name: 'Greek'        },
  { code: 'gu',    name: 'Gujarati'     },
  { code: 'ht',    name: 'Haitian Creole'},
  { code: 'he',    name: 'Hebrew'       },
  { code: 'hi',    name: 'Hindi'        },
  { code: 'hu',    name: 'Hungarian'    },
  { code: 'id',    name: 'Indonesian'   },
  { code: 'ga',    name: 'Irish'        },
  { code: 'it',    name: 'Italian'      },
  { code: 'ja',    name: 'Japanese'     },
  { code: 'kn',    name: 'Kannada'      },
  { code: 'ko',    name: 'Korean'       },
  { code: 'lv',    name: 'Latvian'      },
  { code: 'lt',    name: 'Lithuanian'   },
  { code: 'ms',    name: 'Malay'        },
  { code: 'ml',    name: 'Malayalam'    },
  { code: 'mr',    name: 'Marathi'      },
  { code: 'nb',    name: 'Norwegian'    },
  { code: 'fa',    name: 'Persian'      },
  { code: 'pl',    name: 'Polish'       },
  { code: 'pt',    name: 'Portuguese'   },
  { code: 'pa',    name: 'Punjabi'      },
  { code: 'ro',    name: 'Romanian'     },
  { code: 'ru',    name: 'Russian'      },
  { code: 'sr-Cyrl',name:'Serbian (Cyrillic)'},
  { code: 'sk',    name: 'Slovak'       },
  { code: 'sl',    name: 'Slovenian'    },
  { code: 'es',    name: 'Spanish'      },
  { code: 'sw',    name: 'Swahili'      },
  { code: 'sv',    name: 'Swedish'      },
  { code: 'ta',    name: 'Tamil'        },
  { code: 'te',    name: 'Telugu'       },
  { code: 'th',    name: 'Thai'         },
  { code: 'tr',    name: 'Turkish'      },
  { code: 'uk',    name: 'Ukrainian'    },
  { code: 'ur',    name: 'Urdu'         },
  { code: 'vi',    name: 'Vietnamese'   },
  { code: 'cy',    name: 'Welsh'        },
];

// ══════════════════════════════════════════
// CANVAS BACKGROUND — Particle Network
// ══════════════════════════════════════════
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -9999, y: -9999 };
  const PARTICLE_COUNT = 90;
  const MAX_DIST       = 140;

  const COLORS = ['#00d4ff', '#ff3dff', '#ffd600', '#00ff9f'];

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : -10;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = Math.random() * 0.4 + 0.1;
      this.r  = Math.random() * 2 + 0.8;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.alpha = Math.random() * 0.5 + 0.2;
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = 0.02 + Math.random() * 0.02;
    }
    update() {
      this.x  += this.vx;
      this.y  += this.vy;
      this.pulse += this.pulseSpeed;
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const md = Math.sqrt(dx*dx + dy*dy);
      if (md < 100) {
        this.vx += dx / md * 0.05;
        this.vy += dy / md * 0.05;
      }
      if (this.y > H + 10) this.reset();
      if (this.x < -10 || this.x > W + 10) {
        this.vx *= -1;
        this.x = Math.max(0, Math.min(W, this.x));
      }
    }
    draw() {
      const a = this.alpha * (0.7 + 0.3 * Math.sin(this.pulse));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = a;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < MAX_DIST) {
          const alpha = (1 - d / MAX_DIST) * 0.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = a.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth   = 0.7;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  // Aurora gradient overlay
  let auroraT = 0;
  function drawAurora() {
    auroraT += 0.003;
    const x1 = W * (0.3 + 0.2 * Math.sin(auroraT));
    const x2 = W * (0.7 + 0.2 * Math.cos(auroraT * 0.7));
    const grad = ctx.createRadialGradient(x1, 0, 0, x1, H * 0.5, H * 0.6);
    grad.addColorStop(0,   'rgba(0,212,255,0.04)');
    grad.addColorStop(0.4, 'rgba(255,61,255,0.02)');
    grad.addColorStop(1,   'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const grad2 = ctx.createRadialGradient(x2, H, 0, x2, H * 0.6, H * 0.5);
    grad2.addColorStop(0,   'rgba(255,214,0,0.03)');
    grad2.addColorStop(1,   'transparent');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, W, H);
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawAurora();
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); initParticles(); });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  resize();
  initParticles();
  loop();
})();

// ══════════════════════════════════════════
// SETUP PAGE LOGIC
// ══════════════════════════════════════════

// Toggle key visibility
document.getElementById('toggle-key').addEventListener('click', function () {
  const inp = document.getElementById('api-key');
  inp.type = inp.type === 'password' ? 'text' : 'password';
  this.style.color = inp.type === 'text' ? 'var(--accent-1)' : '';
});

// Enter key handler
document.getElementById('api-key').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('api-location').focus();
});
document.getElementById('api-location').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleEnter();
});

function handleEnter() {
  const key = document.getElementById('api-key').value.trim();
  const loc = document.getElementById('api-location').value.trim();

  if (!key) { showToast('Please enter your Azure API key.', 'error'); shakeInput('api-key'); return; }
  if (!loc) { showToast('Please enter your Azure region/location.', 'error'); shakeInput('api-location'); return; }

  azureKey      = key;
  azureLocation = loc;

  runTransition();
}

function shakeInput(id) {
  const el = document.getElementById(id);
  el.classList.remove('shake');
  el.offsetWidth; // reflow
  el.style.animation = 'shakeX 0.4s ease';
  el.addEventListener('animationend', () => el.style.animation = '', { once: true });
  // add inline keyframe via style tag once
  if (!document.getElementById('shake-style')) {
    const s = document.createElement('style');
    s.id = 'shake-style';
    s.textContent = `@keyframes shakeX {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-8px)}
      40%{transform:translateX(8px)}
      60%{transform:translateX(-5px)}
      80%{transform:translateX(5px)}
    }`;
    document.head.appendChild(s);
  }
}

// ── Transition Animation ───────────────────
function runTransition() {
  const overlay = document.getElementById('transition-overlay');
  const setup   = document.getElementById('page-setup');

  overlay.classList.add('active');
  setup.classList.add('slide-out');

  setTimeout(() => {
    setup.classList.remove('active', 'slide-out');
    initTranslatorPage();
    const translator = document.getElementById('page-translator');
    translator.classList.add('active');
    setTimeout(() => overlay.classList.remove('active'), 400);
  }, 1600);
}

function goBack() {
  const setup      = document.getElementById('page-setup');
  const translator = document.getElementById('page-translator');
  const overlay    = document.getElementById('transition-overlay');

  document.querySelector('.t-text').textContent = 'Returning…';
  overlay.classList.add('active');
  translator.classList.add('slide-out');

  setTimeout(() => {
    translator.classList.remove('active', 'slide-out');
    setup.classList.add('active');
    setTimeout(() => {
      overlay.classList.remove('active');
      document.querySelector('.t-text').textContent = 'Connecting to Azure…';
    }, 400);
  }, 900);
}

// ══════════════════════════════════════════
// TRANSLATOR PAGE INIT
// ══════════════════════════════════════════
function initTranslatorPage() {
  populateLanguageSelects();
  document.getElementById('trans-count').textContent = translationCount;
  renderHistory();
}

function populateLanguageSelects() {
  const fromSel = document.getElementById('lang-from');
  const toSel   = document.getElementById('lang-to');

  // Clear existing
  fromSel.innerHTML = '<option value="auto">⚡ Auto Detect</option>';
  toSel.innerHTML   = '';

  LANGUAGES.forEach(lang => {
    const o1 = new Option(lang.name, lang.code);
    const o2 = new Option(lang.name, lang.code);
    fromSel.appendChild(o1);
    toSel.appendChild(o2);
  });

  // Default target: Hindi (nice demo default for Indian users)
  toSel.value = 'hi';
}

// ══════════════════════════════════════════
// SOURCE INPUT — Live stats
// ══════════════════════════════════════════
function onSourceInput() {
  const text  = document.getElementById('source-text').value;
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  document.getElementById('char-count').textContent = `${chars} / 5000`;
  animateStatVal('stat-chars', chars);
  animateStatVal('stat-words', words);

  if (chars > 5000) {
    document.getElementById('source-text').value = text.slice(0, 5000);
  }
}

function animateStatVal(parentId, newVal) {
  const el = document.querySelector(`#${parentId} .stat-val`);
  if (!el) return;
  el.textContent = newVal;
  el.style.color = 'var(--accent-1)';
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.style.color = '', 600);
}

// ══════════════════════════════════════════
// AZURE TRANSLATE CALL
// ══════════════════════════════════════════
async function doTranslate() {
  const sourceText = document.getElementById('source-text').value.trim();
  if (!sourceText) { showToast('Enter some text to translate.', 'error'); return; }

  const fromLang = document.getElementById('lang-from').value;
  const toLang   = document.getElementById('lang-to').value;

  if (fromLang !== 'auto' && fromLang === toLang) {
    showToast('Source and target languages are the same!', 'error'); return;
  }

  // Loading state
  const btn = document.getElementById('translate-btn');
  btn.classList.add('loading');
  btn.disabled = true;
  const inner = btn.querySelector('.tbtn-inner');
  inner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin 1s linear infinite;width:18px;height:18px"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0"/><path d="M3 12a9 9 0 019-9"/></svg> TRANSLATING…`;

  if (!document.getElementById('spin-style')) {
    const s = document.createElement('style');
    s.id = 'spin-style';
    s.textContent = `@keyframes spin{to{transform:rotate(360deg)}}`;
    document.head.appendChild(s);
  }

  // Clear output
  const outputArea = document.getElementById('output-area');
  outputArea.innerHTML = `<div class="output-placeholder">
    <div class="placeholder-icon" style="animation:placeholderFloat 1s ease-in-out infinite;">◈</div>
    <p>Translating…</p>
  </div>`;

  try {
    // Build API URL
    let apiUrl = 'https://api.cognitive.microsofttranslator.com/translate?api-version=3.0';
    apiUrl += `&to=${encodeURIComponent(toLang)}`;
    if (fromLang !== 'auto') apiUrl += `&from=${encodeURIComponent(fromLang)}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key':      azureKey,
        'Ocp-Apim-Subscription-Region':   azureLocation,
        'Content-Type':                   'application/json',
      },
      body: JSON.stringify([{ text: sourceText }])
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const msg = errData?.error?.message || `HTTP ${response.status}`;
      throw new Error(msg);
    }

    const data = await response.json();
    const result = data[0];

    const translatedText  = result.translations[0].text;
    const detectedLangCode = result?.detectedLanguage?.language || fromLang;
    const confidence       = result?.detectedLanguage?.score;

    // Display
    displayOutput(translatedText);
    updateDetectedLang(detectedLangCode, confidence);
    translationCount++;
    document.getElementById('trans-count').textContent = translationCount;
    animateStatVal('stat-count', translationCount);
    document.getElementById('output-char-count').textContent = `${translatedText.length} chars`;

    // Save to history
    const toLangName   = LANGUAGES.find(l => l.code === toLang)?.name || toLang;
    const fromLangName = LANGUAGES.find(l => l.code === detectedLangCode)?.name || detectedLangCode;
    addToHistory(sourceText, translatedText, fromLangName, toLangName);

    showToast('Translation complete ✓', 'success');

  } catch (err) {
    outputArea.innerHTML = `<div style="color:var(--accent-2);padding:12px;font-family:var(--font-mono);font-size:0.85rem;line-height:1.7">
      <strong>⚠ Error</strong><br/>${escapeHtml(err.message)}
    </div>`;
    showToast('Translation failed. Check your key/region.', 'error');
    console.error('[LinguaX] Translation error:', err);
  } finally {
    btn.classList.remove('loading');
    btn.disabled = false;
    inner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px">
      <path d="M5 8l6 6"/><path d="M4 14l6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/>
      <path d="M22 22l-5-10-5 10"/><path d="M14 18h6"/>
    </svg> TRANSLATE`;
  }
}

// ── Typewriter output ──────────────────────
function displayOutput(text) {
  const outputArea = document.getElementById('output-area');
  outputArea.innerHTML = '<div class="output-text" id="output-text-el"></div><span class="typing-cursor" id="typing-cursor"></span>';

  const el     = document.getElementById('output-text-el');
  const cursor = document.getElementById('typing-cursor');

  let i = 0;
  const chunkSize = Math.max(1, Math.floor(text.length / 60));

  function typeNext() {
    if (i < text.length) {
      const end = Math.min(i + chunkSize, text.length);
      el.textContent = text.slice(0, end);
      i = end;
      const delay = text.length > 500 ? 5 : text.length > 200 ? 10 : 18;
      setTimeout(typeNext, delay);
    } else {
      cursor.style.display = 'none';
    }
  }
  typeNext();
}

function updateDetectedLang(code, confidence) {
  const langName = LANGUAGES.find(l => l.code === code)?.name || code.toUpperCase();
  const el = document.getElementById('detected-lang');
  el.textContent = langName;
  el.style.color = 'var(--accent-3)';
  setTimeout(() => el.style.color = '', 800);

  if (confidence !== undefined) {
    document.getElementById('confidence-label').textContent =
      `Confidence: ${Math.round(confidence * 100)}%`;
  }
}

// ══════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════
function clearSource() {
  document.getElementById('source-text').value = '';
  onSourceInput();
}

async function pasteText() {
  try {
    const text = await navigator.clipboard.readText();
    document.getElementById('source-text').value = text;
    onSourceInput();
    showToast('Text pasted from clipboard.', 'success');
  } catch {
    showToast('Clipboard access denied.', 'error');
  }
}

function copyOutput() {
  const el = document.getElementById('output-text-el');
  if (!el || !el.textContent.trim()) { showToast('Nothing to copy yet.', 'error'); return; }
  navigator.clipboard.writeText(el.textContent).then(() => {
    showToast('Copied to clipboard ✓', 'success');
    const btn = document.getElementById('copy-btn');
    btn.style.color = 'var(--accent-4)';
    setTimeout(() => btn.style.color = '', 1200);
  });
}

function clearAll() {
  clearSource();
  document.getElementById('output-area').innerHTML = `<div class="output-placeholder">
    <div class="placeholder-icon">◈</div>
    <p>Translation will appear here</p>
  </div>`;
  document.getElementById('confidence-label').textContent = '';
  document.getElementById('output-char-count').textContent = '';
  document.getElementById('detected-lang').textContent = '—';
}

function swapLanguages() {
  const fromSel = document.getElementById('lang-from');
  const toSel   = document.getElementById('lang-to');
  const outEl   = document.getElementById('output-text-el');
  const srcTA   = document.getElementById('source-text');

  const fromVal = fromSel.value;
  const toVal   = toSel.value;

  // Only swap if source is not 'auto'
  if (fromVal === 'auto') { showToast("Can't swap when source is Auto Detect.", 'error'); return; }

  fromSel.value = toVal;
  toSel.value   = fromVal;

  // Swap text content
  if (outEl && outEl.textContent.trim()) {
    const srcText = srcTA.value;
    srcTA.value   = outEl.textContent;
    onSourceInput();
    clearAll();
    document.getElementById('source-text').value = srcTA.value;
    onSourceInput();
  }
}

function speakText(panel) {
  const text = panel === 'source'
    ? document.getElementById('source-text').value.trim()
    : document.getElementById('output-text-el')?.textContent.trim() || '';

  if (!text) { showToast('No text to speak.', 'error'); return; }

  const langCode = panel === 'source'
    ? (document.getElementById('lang-from').value === 'auto' ? 'en' : document.getElementById('lang-from').value)
    : document.getElementById('lang-to').value;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = langCode;
  window.speechSynthesis.speak(utter);
  showToast('Speaking…');
}

// ══════════════════════════════════════════
// HISTORY
// ══════════════════════════════════════════
function addToHistory(src, tgt, fromLang, toLang) {
  translationHistory.unshift({ src, tgt, fromLang, toLang, ts: Date.now() });
  if (translationHistory.length > 20) translationHistory.pop();
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('history-list');
  if (!list) return;

  if (!translationHistory.length) {
    list.innerHTML = '<div class="history-empty">No translations yet. Start typing above!</div>';
    return;
  }
  list.innerHTML = translationHistory.map((item, i) => `
    <div class="history-item" onclick="loadHistory(${i})" style="animation-delay:${i * 0.04}s">
      <div class="history-src">${escapeHtml(truncate(item.src, 50))}</div>
      <div class="history-arrow">
        <span>→</span>
        <span class="history-langs">${escapeHtml(item.fromLang)} › ${escapeHtml(item.toLang)}</span>
      </div>
      <div class="history-tgt">${escapeHtml(truncate(item.tgt, 50))}</div>
    </div>
  `).join('');
}

function loadHistory(index) {
  const item = translationHistory[index];
  if (!item) return;
  document.getElementById('source-text').value = item.src;
  onSourceInput();
  displayOutput(item.tgt);
  document.getElementById('output-char-count').textContent = `${item.tgt.length} chars`;

  const fromSel = document.getElementById('lang-from');
  const toSel   = document.getElementById('lang-to');
  const fromCode = LANGUAGES.find(l => l.name === item.fromLang)?.code || 'auto';
  const toCode   = LANGUAGES.find(l => l.name === item.toLang)?.code   || 'en';
  fromSel.value = fromCode;
  toSel.value   = toCode;
}

function clearHistory() {
  translationHistory = [];
  renderHistory();
  showToast('History cleared.', 'success');
}

// ══════════════════════════════════════════
// TOAST NOTIFICATION
// ══════════════════════════════════════════
let toastTimer = null;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ══════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function truncate(str, n) {
  return str.length > n ? str.slice(0, n) + '…' : str;
}

// ── Keyboard Shortcut: Ctrl+Enter to translate ──
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const transPage = document.getElementById('page-translator');
    if (transPage.classList.contains('active')) doTranslate();
  }
});