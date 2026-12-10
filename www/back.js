let lastBack = 0;

function showToast(msg) {
  let t = document.getElementById('fc-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'fc-toast';
    t.style.cssText = 'position:fixed;bottom:85px;left:50%;transform:translateX(-50%);background:#0f2c33;color:#fff;padding:10px 18px;border-radius:20px;font-size:13px;border:1px solid #10b981;z-index:300;transition:opacity .2s;';
    document.body.appendChild(t);
  }
  t.innerText = msg;
  t.style.opacity = '1';
  clearTimeout(window._tTimer);
  window._tTimer = setTimeout(() => { t.style.opacity = '0'; }, 1800);
}

window.addEventListener('DOMContentLoaded', () => {
  const CapApp = window.Capacitor?.Plugins?.App;
  if (!CapApp) return;
  CapApp.addListener('backButton', () => {
    const isHome = document.getElementById('screen-dashboard')?.classList.contains('active');
    if (!isHome) {
      showScreen('dashboard');
    } else {
      const now = Date.now();
      if (now - lastBack < 2000) {
        CapApp.exitApp();
      } else {
        lastBack = now;
        showToast('Press back again to exit');
      }
    }
  });
});
