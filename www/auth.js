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
