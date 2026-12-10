const APP_VERSION = "1.1";
const VER_URL = "https://raw.githubusercontent.com/nareshkumar-bot/fincalc-pro-app/main/version.json";
const FB_API = "https://identitytoolkit.googleapis.com/v1/accounts:";
const AD_BANNER = "ca-app-pub-7705697526952219/1554786363";
const AD_INTER = "ca-app-pub-7705697526952219/7704940944";
let authTab = 'login', adClicks = 0;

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
}

async function fbReq(ep, body) {
  const res = await fetch(FB_API + ep + "?key=" + FB_CFG.apiKey, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  const d = await res.json();
  if (d.error) throw new Error(d.error.message.replace(/_/g, ' '));
  return d;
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
      saveUser(email, name || email.split('@')[0], d.idToken);
      msg.innerText = "Account created! Check email to verify.";
    } else {
      const d = await fbReq("signInWithPassword", { email, password: pass, returnSecureToken: true });
      saveUser(email, d.displayName || email.split('@')[0], d.idToken);
      msg.innerText = "";
    }
    renderUser();
  } catch (e) { msg.innerText = "Error: " + e.message; }
}

async function resetPass() {
  const email = document.getElementById('au-email').value.trim();
  const msg = document.getElementById('au-msg');
  if (!email) return msg.innerText = "Enter your email first.";
  try { await fbReq("sendOobCode", { requestType: "PASSWORD_RESET", email }); msg.innerText = "Reset link sent to " + email; }
  catch (e) { msg.innerText = "Error: " + e.message; }
}

async function updateName() {
  const u = JSON.parse(localStorage.getItem('fc_u') || 'null');
  const n = prompt("Enter new name:", u?.name || "");
  if (!n || !u) return;
  try {
    await fbReq("update", { idToken: u.token, displayName: n.trim(), returnSecureToken: true });
    saveUser(u.email, n.trim(), u.token); renderUser();
  } catch (e) { alert("Login again to update name."); }
}

function saveUser(email, name, token) { localStorage.setItem('fc_u', JSON.stringify({ email, name, token })); }
function logoutUser() { localStorage.removeItem('fc_u'); renderUser(); }
function renderUser() {
  const u = JSON.parse(localStorage.getItem('fc_u') || 'null');
  document.getElementById('auth-box').style.display = u ? 'none' : 'block';
  document.getElementById('prof-box').style.display = u ? 'block' : 'none';
  if (u) {
    document.getElementById('p-av').innerText = (u.name[0] || 'U').toUpperCase();
    document.getElementById('p-name').innerText = u.name;
    document.getElementById('p-email').innerText = u.email;
  }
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
function shareApp() {
  const txt = "Download FinCalc Pro - 12-in-1 Finance Calculator:\nhttps://play.google.com/store/apps/details?id=com.nexusdeveloper.fincalcpro";
  if (navigator.share) navigator.share({ title: 'FinCalc Pro', text: txt }).catch(()=>{});
  else alert(txt);
}
function renderHist() {
  const h = JSON.parse(localStorage.getItem('fc_h') || '[]');
  document.getElementById('hist-list').innerHTML = h.length ? h.map(x => `<div class="hist-item"><div><div style="font-size:11px;color:#10b981;font-weight:700">${x.t}</div><div style="font-size:17px;font-weight:800">${x.v}</div><div style="font-size:11px;color:#94a3b8">${x.m}</div></div><div style="font-size:11px;color:#94a3b8">${x.d}</div></div>`).join('') : '<p style="color:#94a3b8;text-align:center;margin-top:30px">No saved history yet.</p>';
}
function clearHist() { localStorage.removeItem('fc_h'); renderHist(); }

window.onload = () => { renderDash(); renderUser(); checkUpdate(); initAdMob(); };
