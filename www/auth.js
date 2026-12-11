const APP_VERSION = "1.1";
const VER_URL = "https://raw.githubusercontent.com/nareshkumar-bot/fincalc-pro-app/main/version.json";
const FB_API = "https://identitytoolkit.googleapis.com/v1/accounts:";
const AD_BANNER = "ca-app-pub-7705697526952219/1554786363";
const AD_INTER = "ca-app-pub-7705697526952219/7704940944";
let authTab = 'login', adClicks = 0, pendingToken = '';

const getUser = () => JSON.parse(localStorage.getItem('fc_u') || 'null');
const saveUser = (u) => localStorage.setItem('fc_u', JSON.stringify(u));
const makeSid = () => Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
const fsUrl = (uid) => `https://firestore.googleapis.com/v1/projects/${FB_CFG.projectId}/databases/(default)/documents/users/${uid}`;

async function initAdMob() {
  try {
    const AdMob = window.Capacitor?.Plugins?.AdMob;
    if (!AdMob) return;
    await AdMob.initialize({ initializeForTesting: false });
    await AdMob.showBanner({ adId: AD_BANNER, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 66 });
    await AdMob.prepareInterstitial({ adId: AD_INTER });
  } catch (e) {}
}

window.maybeShowInterstitial = async () => {
  adClicks++;
  if (adClicks % 3 !== 0) return;
  try {
    const AdMob = window.Capacitor?.Plugins?.AdMob;
    if (!AdMob) return;
    await AdMob.showInterstitial();
    await AdMob.prepareInterstitial({ adId: AD_INTER });
  } catch (e) {}
};

function switchAuthTab(t) {
  authTab = t;
  document.getElementById('at-in').classList.toggle('active', t === 'login');
  document.getElementById('at-up').classList.toggle('active', t === 'signup');
  document.getElementById('au-name').style.display = t === 'signup' ? 'block' : 'none';
  document.getElementById('au-submit').innerText = t === 'signup' ? 'Create Account' : 'Sign In';
  document.getElementById('au-msg').innerHTML = '';
}

async function fbReq(ep, body) {
  const res = await fetch(FB_API + ep + "?key=" + FB_CFG.apiKey, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const d = await res.json();
  if (d.error) throw new Error(d.error.message.replace(/_/g, ' '));
  return d;
}

async function getValidToken() {
  const u = getUser();
  if (!u) return null;
  if (u.exp && Date.now() < u.exp - 60000) return u.token;
  if (!u.refreshToken) return u.token;
  try {
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB_CFG.apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(u.refreshToken)}`
    });
    const d = await res.json();
    if (d.id_token) {
      u.token = d.id_token; u.refreshToken = d.refresh_token || u.refreshToken;
      u.exp = Date.now() + (+d.expires_in || 3600) * 1000;
      saveUser(u);
      return u.token;
    }
  } catch (e) {}
  return u.token;
}

async function fsRead(uid, token) {
  const res = await fetch(fsUrl(uid), { headers: { Authorization: "Bearer " + token } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("FS_" + res.status);
  const d = await res.json();
  return d.fields || {};
}

async function fsWrite(uid, token, fieldsObj) {
  const keys = Object.keys(fieldsObj);
  const mask = keys.map(k => "updateMask.fieldPaths=" + k).join("&");
  const fields = {};
  keys.forEach(k => fields[k] = { stringValue: String(fieldsObj[k]) });
  const res = await fetch(`${fsUrl(uid)}?${mask}`, {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ fields })
  });
  return res.ok;
}

async function resendVerify() {
  const msg = document.getElementById('au-msg');
  if (!pendingToken) return;
  try {
    await fbReq("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: pendingToken });
    msg.innerText = "Verification link sent! Open Gmail, verify, then Sign In.";
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function submitAuth() {
  const email = document.getElementById('au-email').value.trim();
  const pass = document.getElementById('au-pass').value.trim();
  const name = document.getElementById('au-name').value.trim();
  const msg = document.getElementById('au-msg');
  if (!email || !pass) return msg.innerText = "Enter Email & Password.";
  msg.innerText = "Please wait...";
  try {
    if (authTab === 'signup') {
      const d = await fbReq("signUp", { email, password: pass, returnSecureToken: true });
      if (name) await fbReq("update", { idToken: d.idToken, displayName: name, returnSecureToken: true });
      await fbReq("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: d.idToken });
      pendingToken = d.idToken;
      msg.innerText = "Verification link sent to " + email + ". Verify your Gmail first, then Sign In.";
      switchAuthTab('login');
      document.getElementById('au-msg').innerText = "Check Gmail (Inbox/Spam) to verify, then Sign In.";
      return;
    }
    const d = await fbReq("signInWithPassword", { email, password: pass, returnSecureToken: true });
    const info = await fbReq("lookup", { idToken: d.idToken });
    const acc = info.users?.[0];
    if (!acc?.emailVerified) {
      pendingToken = d.idToken;
      msg.innerHTML = 'Email not verified! Check Gmail. <u style="color:#10b981;cursor:pointer" onclick="resendVerify()">Resend Link</u>';
      return;
    }
    const sid = makeSid();
    const userObj = {
      uid: d.localId, email, name: d.displayName || email.split('@')[0],
      token: d.idToken, refreshToken: d.refreshToken,
      exp: Date.now() + (+d.expiresIn || 3600) * 1000, sid
    };
    saveUser(userObj);
    try {
      const cloud = await fsRead(userObj.uid, userObj.token);
      if (cloud?.history?.stringValue) {
        const cloudHist = JSON.parse(cloud.history.stringValue);
        if (Array.isArray(cloudHist) && cloudHist.length) localStorage.setItem('fc_h', JSON.stringify(cloudHist));
      }
      const curHist = localStorage.getItem('fc_h') || '[]';
      await fsWrite(userObj.uid, userObj.token, { sessionId: sid, history: curHist });
    } catch (e) {}
    msg.innerText = "";
    renderUser();
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function resetPass() {
  const email = document.getElementById('au-email').value.trim();
  const msg = document.getElementById('au-msg');
  if (!email) return msg.innerText = "Enter your email first.";
  try {
    await fbReq("sendOobCode", { requestType: "PASSWORD_RESET", email });
    msg.innerText = "Reset link sent to " + email;
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function updateName() {
  const u = getUser();
  const n = prompt("Enter new name:", u?.name || "");
  if (!n || !n.trim() || !u) return;
  try {
    const tk = await getValidToken();
    await fbReq("update", { idToken: tk, displayName: n.trim(), returnSecureToken: true });
    u.name = n.trim();
    saveUser(u);
    renderUser();
  } catch (e) { alert("Login again to update name."); }
}

function logoutUser(reason) {
  localStorage.removeItem('fc_u');
  localStorage.removeItem('fc_h');
  renderUser();
  renderHist();
  if (reason) {
    alert(reason);
    showScreen('settings');
  }
}

function renderUser() {
  const u = getUser();
  const ab = document.getElementById('auth-box');
  const pb = document.getElementById('prof-box');
  if (!ab || !pb) return;
  ab.style.display = u ? 'none' : 'block';
  pb.style.display = u ? 'block' : 'none';
  if (u) {
    document.getElementById('p-av').innerText = (u.name[0] || 'U').toUpperCase();
    document.getElementById('p-name').innerText = u.name;
    document.getElementById('p-email').innerText = u.email + " (Verified)";
  }
}

let checkingSid = false;
async function checkSession() {
  const u = getUser();
  if (!u || !u.uid || !u.sid || checkingSid) return;
  checkingSid = true;
  try {
    const tk = await getValidToken();
    const cloud = await fsRead(u.uid, tk);
    const remoteSid = cloud?.sessionId?.stringValue;
    if (remoteSid && remoteSid !== u.sid) {
      checkingSid = false;
      logoutUser("Logged out: Your account was opened on another device.");
      return;
    }
    if (cloud?.history?.stringValue) {
      const localRaw = localStorage.getItem('fc_h') || '[]';
      if (localRaw === '[]' && cloud.history.stringValue !== '[]') {
        localStorage.setItem('fc_h', cloud.history.stringValue);
        renderHist();
      }
    }
  } catch (e) {}
  checkingSid = false;
}

async function syncHistoryCloud(list) {
  const raw = JSON.stringify(list.slice(0, 40));
  localStorage.setItem('fc_h', raw);
  const u = getUser();
  if (!u || !u.uid) return;
  try {
    const tk = await getValidToken();
    await fsWrite(u.uid, tk, { history: raw });
  } catch (e) {}
}

async function checkUpdate() {
  try {
    const v = await (await fetch(VER_URL + "?t=" + Date.now())).json();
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
  checkSession();
}

function saveShare() {
  const t = document.getElementById('c-title').innerText;
  const v = document.getElementById('r-val').innerText;
  const m = document.getElementById('r-s1').innerText + ' | ' + document.getElementById('r-s2').innerText;
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  h.unshift({ t, v, m, d: new Date().toLocaleDateString('en-IN') });
  syncHistoryCloud(h);
  const txt = `FinCalc Pro - ${t}\n${v}\n${m}`;
  if (navigator.share) navigator.share({ title: t, text: txt }).catch(() => {});
  else { navigator.clipboard?.writeText(txt); alert('Saved to History!'); }
}

function editHist(i) {
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  if (!h[i]) return;
  const newTitle = prompt("Edit Title / Note:", h[i].t);
  if (newTitle === null || !newTitle.trim()) return;
  h[i].t = newTitle.trim();
  syncHistoryCloud(h);
  renderHist();
}

function delHist(i) {
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  if (!h[i]) return;
  if (!confirm("Delete this entry?")) return;
  h.splice(i, 1);
  syncHistoryCloud(h);
  renderHist();
}

function clearHist() {
  if (!confirm("Clear all saved history?")) return;
  syncHistoryCloud([]);
  renderHist();
}

const esc = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));

function renderHist() {
  const el = document.getElementById('hist-list');
  if (!el) return;
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  el.innerHTML = h.length ? h.map((x, i) => `
    <div class="hist-item" style="align-items:flex-start">
      <div style="flex:1;padding-right:8px">
        <div style="font-size:11px;color:#10b981;font-weight:700">${esc(x.t)}</div>
        <div style="font-size:17px;font-weight:800">${esc(x.v)}</div>
        <div style="font-size:11px;color:#94a3b8">${esc(x.m)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:#94a3b8">${esc(x.d)}</div>
        <div class="h-actions">
          <button class="h-btn" onclick="editHist(${i})">Edit</button>
          <button class="h-btn del" onclick="delHist(${i})">Del</button>
        </div>
      </div>
    </div>`).join('') : '<p style="color:#94a3b8;text-align:center;margin-top:30px">No saved history yet.</p>';
}

function shareApp() {
  const txt = "Download FinCalc Pro - 20-in-1 Finance Calculator:\nhttps://play.google.com/store/apps/details?id=com.nexusdeveloper.fincalcpro";
  if (navigator.share) navigator.share({ title: 'FinCalc Pro', text: txt }).catch(() => {});
  else alert(txt);
}

window.addEventListener('DOMContentLoaded', () => {
  renderDash();
  renderUser();
  checkUpdate();
  initAdMob();
  checkSession();
  setInterval(checkSession, 25000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
});
