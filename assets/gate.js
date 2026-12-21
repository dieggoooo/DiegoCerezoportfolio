// Password screen shown on every page until the visitor unlocks the site.
// This is a client-side lock: it keeps casual visitors out, but it is not
// real security. For that, also turn on Vercel's password protection.
(() => {
  const HASH = '47f54c717b8db57bc3b37f74e54d3df0240f4252625ba702ff446b0b7f4973cf';
  const KEY = 'dc-unlocked';
  const root = document.documentElement;

  const read = () => {
    try { if (sessionStorage.getItem(KEY) === HASH) return true; } catch (e) {}
    try { if (localStorage.getItem(KEY) === HASH) return true; } catch (e) {}
    return false;
  };
  const save = () => {
    try { sessionStorage.setItem(KEY, HASH); } catch (e) {
      try { localStorage.setItem(KEY, HASH); } catch (e2) {}
    }
  };
  if (read()) return;
  root.classList.add('is-locked');

  // Small SHA-256 so the password never sits in the page as plain text,
  // and it works even where crypto.subtle is unavailable (file://).
  const sha256 = str => {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const bytes = new TextEncoder().encode(str);
    const len = bytes.length, bits = len * 8;
    const total = ((len + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(total); m.set(bytes); m[len] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(total - 4, bits >>> 0); dv.setUint32(total - 8, Math.floor(bits / 2 ** 32));
    let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const w = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < total; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i-15], 7) ^ r(w[i-15], 18) ^ (w[i-15] >>> 3);
        const s1 = r(w[i-2], 17) ^ r(w[i-2], 19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (k + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        k = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h = h.map((v, i) => (v + [a, b, c, d, e, f, g, k][i]) >>> 0);
    }
    return h.map(v => v.toString(16).padStart(8, '0')).join('');
  };

  const build = () => {
    const gate = document.createElement('div');
    gate.className = 'gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'gate-name');
    gate.innerHTML = `
      <div class="gate__col">
        <p class="gate__name" id="gate-name"><img src="portfolio_logo_dark.svg" alt="" width="20" height="20">Diego Cerezo</p>
        <p class="gate__p">Product designer whose work spans <b>product design</b><sup>5</sup> and <b>UX research</b><sup>3</sup>.</p>
        <p class="gate__p">Currently designing <b>@ American Express</b></p>
        <form class="gate__form" novalidate>
          <label class="gate__p" for="gate-pw">If you would like to explore my case studies, please enter the password.</label>
          <div class="gate__field">
            <input id="gate-pw" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Password" required>
            <button type="submit" aria-label="Unlock">→</button>
          </div>
          <p class="gate__error" aria-live="polite"></p>
        </form>
      </div>
      <div class="gate__base"><span>Atlanta, GA (open to relocate)</span><span>Portfolio · ${new Date().getFullYear()}</span></div>`;
    document.body.prepend(gate);
    const form = gate.querySelector('form');
    const input = gate.querySelector('input');
    const err = gate.querySelector('.gate__error');
    setTimeout(() => input.focus({ preventScroll: true }), 50);

    // Show each typed letter for a moment, then turn it into a bullet
    // (like a phone keyboard). The real password lives in `real`.
    const DOT = '\u2022';
    let real = '', shown = '', timer;
    const show = (v, caret) => { shown = input.value = v; input.setSelectionRange(caret, caret); };
    const mask = () => show(DOT.repeat(real.length), input.selectionStart);
    input.addEventListener('input', () => {
      const next = input.value;
      // Find what changed: keep the matching start and end, swap the middle
      let a = 0;
      while (a < shown.length && a < next.length && shown[a] === next[a]) a++;
      let b = 0;
      while (b < shown.length - a && b < next.length - a && shown[shown.length - 1 - b] === next[next.length - 1 - b]) b++;
      const added = next.slice(a, next.length - b);
      real = real.slice(0, a) + added + real.slice(shown.length - b);
      clearTimeout(timer);
      const caret = a + added.length;
      if (added.length === 1) {
        show(DOT.repeat(a) + added + DOT.repeat(real.length - caret), caret);
        timer = setTimeout(mask, 900);
      } else {
        show(DOT.repeat(real.length), caret);
      }
    });
    input.addEventListener('blur', () => { clearTimeout(timer); shown = input.value = DOT.repeat(real.length); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (sha256(real) === HASH) {
        save();
        gate.classList.add('is-out');
        root.classList.remove('is-locked');
        setTimeout(() => gate.remove(), 700);
      } else {
        err.textContent = "That's not quite it. Try again.";
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        input.select();
      }
    });
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
