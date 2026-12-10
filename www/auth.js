const APP_VERSION = "1.0";
const VER_URL = "https://raw.githubusercontent.com/nareshkumar-bot/fincalc-pro-app/main/version.json";
const FB_API = "https://identitytoolkit.googleapis.com/v1/accounts:";

async function fbReq(ep, body) {
  const res = await fetch(FB_API + ep + "?key=" + FB_CFG.apiKey, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message.replace(/_/g, ' '));
  return data;
}

async function doAuth(type) {
  const email = document.getElementById('au-email').value.trim();
  const pass = document.getElementById('au-pass').value.trim();
  const name = document.getElementById('au-name').value.trim();
  const msg = document.getElementById('au-msg');
  if (!email || !pass) return msg.innerText = "Please enter Email & Password.";
  msg.innerText = "Please wait...";
  try {
    if (type === 'signup') {
      const d = await fbReq("signUp", { email, password: pass, returnSecureToken: true });
      if (name) await fbReq("update", { idToken: d.idToken, displayName: name, returnSecureToken: true });
      await fbReq("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: d.idToken });
      saveUser(email, name || email.split('@')[0], d.idToken);
      msg.innerText = "Account created! Verification email sent.";
    } else {
      const d = await fbReq("signInWithPassword", { email, password: pass, returnSecureToken: true });
      saveUser(email, d.displayName || email.split('@')[0], d.idToken);
      msg.innerText = "Login successful!";
    }
    renderUser();
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function resetPass() {
  const email = document.getElementById('au-email').value.trim();
  const msg = document.getElementById('au-msg');
  if (!email) return msg.innerText = "Enter your email above to reset password.";
  try {
    await fbReq("sendOobCode", { requestType: "PASSWORD_RESET", email });
    msg.innerText = "Password reset link sent to " + email;
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function updateName() {
  const u = JSON.parse(localStorage.getItem('fc_u') || 'null');
  const n = prompt("Enter your new name:", u?.name || "");
  if (!n || !u) return;
  try {
    await fbReq("update", { idToken: u.token, displayName: n.trim(), returnSecureToken: true });
    saveUser(u.email, n.trim(), u.token); renderUser(); alert("Name updated!");
  } catch (e) { alert("Please login again to update name."); }
}

function saveUser(email, name, token) { localStorage.setItem('fc_u', JSON.stringify({ email, name, token })); }
function logoutUser() { localStorage.removeItem('fc_u'); renderUser(); }

function renderUser() {
  const u = JSON.parse(localStorage.getItem('fc_u') || 'null');
  document.getElementById('hdr-user').innerText = u ? u.name : 'Sign In';
  document.getElementById('auth-box').style.display = u ? 'none' : 'block';
  document.getElementById('prof-box').style.display = u ? 'block' : 'none';
  if (u) {
    document.getElementById('p-name').innerText = u.name;
    document.getElementById('p-email').innerText = u.email;
  }
}

async function checkUpdate() {
  try {
    const r = await fetch(VER_URL + "?t=" + Date.now());
    const v = await r.json();
    if (v.latestVersion && v.latestVersion !== APP_VERSION) {
      document.getElementById('up-title').innerText = v.title;
      document.getElementById('up-msg').innerText = v.message;
      document.getElementById('up-link').href = v.playStoreUrl;
      document.getElementById('up-modal').style.display = 'flex';
    }
  } catch (e) {}
}

function showScreen(id, nav) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nbtn').forEach(b => b.classList.remove('active'));
  document.getElementById('screen-' + id)?.classList.add('active');
  document.getElementById('nav-' + (nav || id))?.classList.add('active');
  if (id === 'history') renderHist();
  if (id === 'settings') renderUser();
}

function saveShare() {
  const t = document.getElementById('c-title').innerText, v = document.getElementById('r-val').innerText;
  const m = document.getElementById('r-s1').innerText + ' | ' + document.getElementById('r-s2').innerText;
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  h.unshift({ t, v, m, d: new Date().toLocaleDateString('en-IN') });
  localStorage.setItem('fc_h', JSON.stringify(h.slice(0, 40)));
  const txt = `FinCalc Pro - ${t}\n${v}\n${m}`;
  if (navigator.share) navigator.share({ title: t, text: txt }).catch(()=>{});
  else { navigator.clipboard?.writeText(txt); alert('Saved to History!'); }
}

function renderHist() {
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  document.getElementById('hist-list').innerHTML = h.length ? h.map(x =>
    `<div class="hist-item"><div><div style="font-size:11px;color:#10b981;font-weight:700">${x.t}</div><div style="font-size:17px;font-weight:800">${x.v}</div><div style="font-size:11px;color:#94a3b8">${x.m}</div></div><div style="font-size:11px;color:#94a3b8">${x.d}</div></div>`).join('') : '<p style="color:#94a3b8;text-align:center;margin-top:30px">No saved history yet.</p>';
}
function clearHist() { localStorage.removeItem('fc_h'); renderHist(); }

window.onload = () => { renderDash(); renderUser(); checkUpdate(); };
