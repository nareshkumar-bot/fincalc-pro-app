const fmt = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
let sipMode = 'monthly', gstMode = 'add', gstRate = 18, goldK = 22;

function showScreen(id, navId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nbtn').forEach(b => b.classList.remove('active'));
  const el = document.getElementById('screen-' + id);
  if (el) el.classList.add('active');
  const nb = document.getElementById('nav-' + (navId || id));
  if (nb) nb.classList.add('active');
  if (id === 'history') renderHist();
  if (id === 'settings') renderUser();
}

function openCalc(id) { showScreen(id, 'emi'); }

// EMI
function syncVal(id, v, fn) { document.getElementById(id).value = v; fn(); }
function calcEMI() {
  const P = +document.getElementById('emi-amt').value || 0;
  const r = (+document.getElementById('emi-rate').value || 0) / 1200;
  const n = (+document.getElementById('emi-yrs').value || 1) * 12;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const tot = emi * n;
  document.getElementById('emi-out').innerText = fmt(emi);
  document.getElementById('emi-int').innerText = fmt(tot - P);
  document.getElementById('emi-tot').innerText = fmt(tot);
}

// SIP
function setSip(m) {
  sipMode = m;
  document.getElementById('sip-m').classList.toggle('active', m === 'monthly');
  document.getElementById('sip-l').classList.toggle('active', m === 'lumpsum');
  document.getElementById('sip-lbl').innerText = m === 'monthly' ? 'Monthly Investment (₹)' : 'Total Investment (₹)';
  calcSIP();
}
function calcSIP() {
  const P = +document.getElementById('sip-amt').value || 0;
  const rt = +document.getElementById('sip-rate').value || 0;
  const y = +document.getElementById('sip-yrs').value || 1;
  let inv = 0, w = 0;
  if (sipMode === 'monthly') {
    const i = rt / 1200, n = y * 12; inv = P * n;
    w = i === 0 ? inv : P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  } else { inv = P; w = P * Math.pow(1 + rt / 100, y); }
  document.getElementById('sip-out').innerText = fmt(w);
  document.getElementById('sip-inv').innerText = fmt(inv);
  document.getElementById('sip-ret').innerText = fmt(w - inv);
}

// GST
function setGst(m) {
  gstMode = m;
  document.getElementById('gst-a').classList.toggle('active', m === 'add');
  document.getElementById('gst-r').classList.toggle('active', m === 'rem');
  calcGST();
}
function setGstR(r, el) {
  gstRate = r;
  el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active'); calcGST();
}
function calcGST() {
  const a = +document.getElementById('gst-amt').value || 0;
  let net, tax, tot;
  if (gstMode === 'add') { net = a; tax = (a * gstRate) / 100; tot = a + tax; }
  else { tot = a; net = a / (1 + gstRate / 100); tax = tot - net; }
  document.getElementById('gst-rl').innerText = gstRate;
  document.getElementById('cg-r').innerText = gstRate / 2;
  document.getElementById('sg-r').innerText = gstRate / 2;
  document.getElementById('gst-net').innerText = fmt(net);
  document.getElementById('gst-tax').innerText = fmt(tax);
  document.getElementById('gst-cg').innerText = fmt(tax / 2);
  document.getElementById('gst-sg').innerText = fmt(tax / 2);
  document.getElementById('gst-tot').innerText = fmt(tot);
}

// GOLD
function setGoldK(k, el) {
  goldK = k;
  el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active'); calcGold();
}
function calcGold() {
  const w = +document.getElementById('gold-wt').value || 0;
  const r24 = +document.getElementById('gold-rt').value || 0;
  const val = w * r24 * (goldK / 24);
  document.getElementById('gold-val').innerText = fmt(val);
  document.getElementById('gold-loan').innerText = fmt(val * 0.75);
}

// HISTORY & SHARE
function saveShare(type, val, meta) {
  const h = JSON.parse(localStorage.getItem('fc_hist') || '[]');
  h.unshift({ type, val, meta, d: new Date().toLocaleDateString('en-IN') });
  localStorage.setItem('fc_hist', JSON.stringify(h.slice(0, 30)));
  const txt = `FinCalc Pro - ${type}\nResult: ${val}\n${meta}`;
  if (navigator.share) navigator.share({ title: 'FinCalc Pro', text: txt }).catch(() => {});
  else { navigator.clipboard?.writeText(txt); alert('Saved to History!'); }
}
function renderHist() {
  const h = JSON.parse(localStorage.getItem('fc_hist') || '[]');
  const box = document.getElementById('hist-list');
  box.innerHTML = h.length ? h.map(x => `<div class="hist-item"><div><div style="font-size:11px;color:#10b981;font-weight:700">${x.type}</div><div style="font-size:17px;font-weight:800">${x.val}</div><div style="font-size:11px;color:#94a3b8">${x.meta}</div></div><div style="font-size:11px;color:#94a3b8">${x.d}</div></div>`).join('') : '<p style="color:#94a3b8;text-align:center;margin-top:30px">No saved history yet.</p>';
}
function clearHist() { localStorage.removeItem('fc_hist'); renderHist(); }

// GMAIL LOGIN (Firebase Ready)
function gmailLogin() {
  const email = prompt("Enter your Gmail address to sign in:", "user@gmail.com");
  if (email && email.includes("@")) {
    localStorage.setItem('fc_user', email.trim());
    renderUser();
    showScreen('dashboard');
  }
}
function gmailLogout() { localStorage.removeItem('fc_user'); renderUser(); }
function renderUser() {
  const u = localStorage.getItem('fc_user');
  document.getElementById('hdr-user').innerText = u ? u.split('@')[0] : 'Sign In';
  document.getElementById('set-status').innerText = u ? 'Signed in as: ' + u : 'Not signed in (Guest Mode)';
  document.getElementById('btn-g-in').style.display = u ? 'none' : 'flex';
  document.getElementById('btn-g-out').style.display = u ? 'block' : 'none';
}

window.onload = () => { calcEMI(); calcSIP(); calcGST(); calcGold(); renderUser(); };
