/* ─── THEME ─── */
function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  const btn = document.getElementById('theme-toggle');
  btn.textContent = isLight ? '☀️' : '🌙';
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

function loadTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light') {
    document.body.classList.add('light');
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = '☀️';
  }
}

/* ─── STATE ─── */
const state = {
  loginType: 'bireysel',
  user: {
    name: 'Ömür Sarı',
    email: 'omursaari@gmail.com',
    coin: 340,
    xp: 2400,
    rank: 12,
    level: 'Gümüş',
    streak: 7
  },
  beta: true,
  currentPage: 'home',
  currentTask: null,
  currentReward: null
};

/* ─── AUTH ─── */
function selectType(btn, type) {
  document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.loginType = type;
  // adjust login placeholder for corporate vs individual
  const id = document.getElementById('login-identifier');
  if (id) {
    id.placeholder = type === 'kurumsal' ? 'Kurumsal kullanıcı adı' : 'kullanici veya ornek@mail.com';
  }
}

function showRegister() {
  document.getElementById('login-panel').classList.remove('active');
  document.getElementById('register-panel').classList.add('active');
}
function showLogin() {
  document.getElementById('register-panel').classList.remove('active');
  document.getElementById('login-panel').classList.add('active');
}

function handleLogin() {
  const identifier = document.getElementById('login-identifier').value.trim();
  const pass       = document.getElementById('login-pass').value;

  clearLoginErrors();

  let ok = true;
  // Validate identifier (username or email)
  if (!identifier) {
    showLoginFieldError('login-err-identifier', 'Kullanıcı adı veya e-posta giriniz');
    ok = false;
  } else {
    // Check if it looks like an email or username
    const isEmail = /.+@.+\..+/.test(identifier);
    if (isEmail) {
      // Email validation
      if (!validateEmail(identifier)) {
        showLoginFieldError('login-err-identifier', 'lütfen geçerli bir e-posta adresi giriniz');
        ok = false;
      }
    } else {
      // Username validation
      const ures = validateUsername(identifier);
      if (ures !== true) {
        showLoginFieldError('login-err-identifier', ures);
        ok = false;
      }
    }
  }

  // Validate password
  if (!pass) {
    showLoginFieldError('login-err-pass', 'Şifre giriniz');
    ok = false;
  } else {
    const pres = validatePasswordLogin(pass, identifier);
    if (pres !== true) {
      showLoginFieldError('login-err-pass', pres);
      ok = false;
    }
  }

  if (!ok) return;

  // Set user's login name from identifier
  const isEmail = /.+@.+\..+/.test(identifier);
  if (isEmail) {
    state.user.email = identifier;
    state.user.name = identifier.split('@')[0]; // use email prefix as display name
  } else {
    state.user.name = identifier;
  }

  if (state.loginType === 'kurumsal') {
    showToast('Kurumsal giriş başarılı. Admin paneline yönlendiriliyorsunuz…');
    setTimeout(() => {
      launchApp();
      goPage('admin');
    }, 900);
    return;
  }

  // Individual login - accept username or email (mock)
  showToast('Giriş başarılı!');
  setTimeout(() => launchApp(), 700);
}

function handleRegister() {
  // Collect values
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const pass = document.getElementById('reg-pass').value;
  const dob = document.getElementById('reg-dob').value;
  const school = document.getElementById('reg-school').value;

  clearAllErrors();

  let ok = true;
  if (!validateName(name)) { showFieldError('err-name','lütfen geçerli bilgileri giriniz'); ok=false; }
  if (!validateEmail(email)) { showFieldError('err-email','lütfen geçerli bir e-posta adresi giriniz'); ok=false; }
  const ures = validateUsername(username);
  if (ures !== true) { showFieldError('err-username', ures); ok=false; }
  const pres = validatePassword(pass, username);
  if (pres !== true) { showFieldError('err-pass', pres); ok=false; }
  if (!validateDOB(dob)) { showFieldError('err-dob','Doğum yılı 1999 - 2013 arasında olmalı'); ok=false; }

  if (!ok) return;

  // Mock unique username storage
  existingUsernames.push(username.toLowerCase());
  showToast('Kayıt başarılı! Giriş yapabilirsin.');
  setTimeout(() => showLogin(), 1200);
}

function launchApp() {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');
  initTopBar();
  startTimer();
  updateRewardsAvailability();
  refreshCoinDisplays();
  goPage('home');
}

function handleLogout() {
  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('auth-screen').classList.add('active');
  showLogin();
}

/* ─── TOP BAR ─── */
function initTopBar() {
  const { name, coin, xp, level, email } = state.user;
  // In beta show full name; otherwise shorten
  const displayName = state.beta ? name : (name.split(' ')[0] + ' ' + (name.split(' ')[1]?.[0] || '') + '.');
  document.getElementById('topbar-name').textContent  = displayName;
  document.getElementById('topbar-level').textContent = levelEmoji(level) + ' ' + level;
  document.getElementById('topbar-coin').textContent  = coin;
  document.getElementById('topbar-xp').textContent    = formatXP(xp) + ' XP';
  document.getElementById('topbar-avatar').textContent = (name.split(' ')[0] || '')[0] || 'U';

  document.getElementById('hero-name').textContent = name.split(' ')[0] || '';
  
  // Update profile page
  const profileName = document.querySelector('.profile-name');
  if (profileName) profileName.textContent = name;
  const profileEmail = document.querySelector('.profile-email');
  if (profileEmail) profileEmail.textContent = email || 'email@mail.com';
  
  // Update leaderboard user row
  const lbUserName = document.querySelector('.lb-row.highlight .lb-name');
  if (lbUserName) lbUserName.textContent = 'Sen (' + name + ')';
}
function levelEmoji(l) {
  const map = { Bronz:'🥉', Gümüş:'🥈', Altın:'🥇', Elmas:'💎' };
  return map[l] || '⚡';
}
function formatXP(n) {
  return n >= 1000 ? (n/1000).toFixed(1).replace('.0','') + 'K' : n;
}

/* ─── NAVIGATION ─── */
function goPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById('page-' + page).classList.add('active');
  const btn = document.querySelector(`.nav-btn[data-page="${page}"]`);
  if (btn) btn.classList.add('active');

  state.currentPage = page;
}

/* ─── TABS ─── */
function switchTab(btn, tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + tabId).classList.add('active');
}

/* ─── COUNTDOWN TIMER ─── */
function startTimer() {
  function tick() {
    const now  = new Date();
    const next = new Date();
    next.setHours(24, 0, 0, 0);
    const diff = Math.max(0, next - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    const el = document.getElementById('task-timer');
    if (el) el.textContent = `${h}:${m}:${s}`;
  }
  tick();
  setInterval(tick, 1000);
}

/* ─── TASK MODAL ─── */
const taskData = {
  '🐾': { name: 'Sokak hayvanına mama ver', desc: 'Fotoğraf çekerek kanıtla', coin: 25 },
  '🏃': { name: '150 kal kardiyo yap', desc: 'Fitness uygulaması ekranı', coin: 40 },
  '♻️': { name: 'Geri dönüşüm yap', desc: 'Çöp kutusuna atarken çek', coin: 30 },
  '📚': { name: '30 dk kitap oku', desc: 'Kitap sayfasını fotoğrafla', coin: 20 },
  '🌱': { name: 'Çiçek/bitki sula', desc: 'Sulama anını yakala', coin: 15 }
};

function openTaskModal(card) {
  const icon   = card.querySelector('.tc-icon')?.textContent?.trim()
               || card.querySelector('.task-p-icon')?.textContent?.trim();
  const status = card.dataset.status;
  const data   = taskData[icon] || {};

  document.getElementById('mt-emoji').textContent  = icon || '📋';
  document.getElementById('mt-title').textContent  = data.name || card.querySelector('.tc-name')?.textContent;
  document.getElementById('mt-desc').textContent   = data.desc || '';
  document.getElementById('mt-reward').textContent = `+${data.coin || '?'} 🪙 kazanacaksın`;

  // Reset sections
  document.getElementById('mt-upload-section').style.display = 'block';
  document.getElementById('mt-done-section').style.display   = 'none';
  document.getElementById('mt-approved-section').style.display = 'none';
  document.getElementById('preview-img').style.display  = 'none';
  document.getElementById('submit-btn').style.display   = 'none';
  document.getElementById('upload-area').style.display  = 'block';
  resetFileInput();

  if (status === 'review') {
    document.getElementById('mt-upload-section').style.display = 'none';
    document.getElementById('mt-done-section').style.display   = 'block';
  } else if (status === 'done') {
    document.getElementById('mt-upload-section').style.display = 'none';
    document.getElementById('mt-approved-section').style.display = 'block';
  }

  state.currentTask = { icon, data, card };
  openModal('modal-task');
}

function triggerUpload() {
  document.getElementById('file-input').click();
}
function resetFileInput() {
  const fi = document.getElementById('file-input');
  fi.value = '';
}
function handleFileUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = document.getElementById('preview-img');
    img.src = e.target.result;
    img.style.display = 'block';
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('submit-btn').style.display  = 'block';
  };
  reader.readAsDataURL(file);
}
function submitTask() {
  document.getElementById('mt-upload-section').style.display = 'none';
  document.getElementById('mt-done-section').style.display   = 'block';

  // Update the card status in DOM
  if (state.currentTask?.card) {
    const card = state.currentTask.card;
    card.dataset.status = 'review';
    const badge = card.querySelector('.tc-badge');
    if (badge) { badge.className = 'tc-badge review'; badge.textContent = 'İnceleniyor'; }
  }
  showToast('Görev incelemeye gönderildi! 📨');
}

/* ─── REWARD MODAL ─── */
function openRewardModal(card) {
  if (card.classList.contains('locked')) return;
  document.getElementById('mr-emoji').textContent = card.dataset.emoji;
  document.getElementById('mr-name').textContent  = card.dataset.name;
  document.getElementById('mr-disc').textContent  = card.dataset.disc;
  document.getElementById('mr-cost').textContent  = card.dataset.cost + ' 🪙 harcanacak';

  document.getElementById('mr-main').style.display    = 'block';
  document.getElementById('mr-success').style.display = 'none';

  state.currentReward = card.dataset;
  openModal('modal-reward');
}

function openCamera() {
  closeModal('modal-reward');
  document.getElementById('camera-overlay').style.display = 'flex';
}
function closeCamera() {
  document.getElementById('camera-overlay').style.display = 'none';
}
function simulateQR() {
  closeCamera();
  const cost = parseInt(state.currentReward?.cost || 0);
  state.user.coin = Math.max(0, state.user.coin - cost);
  document.getElementById('topbar-coin').textContent = state.user.coin;

  // update reward cards availability after coin change
  updateRewardsAvailability();
  refreshCoinDisplays();

  openModal('modal-reward');
  document.getElementById('mr-main').style.display    = 'none';
  document.getElementById('mr-success').style.display = 'block';
  showToast('Ödül kullanıldı! 🎉');
}

// ---------------- Validation Helpers ----------------
// Simple in-memory username store
const existingUsernames = ['admin','user1','omur'];

// ---------------- Rewards availability ----------------
function updateRewardsAvailability(){
  const coins = Number(state.user.coin || 0);
  document.querySelectorAll('.reward-card').forEach(card=>{
    const cost = parseInt(card.dataset.cost || '0');
    const badge = card.querySelector('.rc-badge');
    const costEl = card.querySelector('.rc-cost');
    const lockOverlay = card.querySelector('.lock-overlay');
    if (coins >= cost) {
      card.classList.remove('locked');
      card.classList.add('unlocked');
      if (badge) { badge.className = 'rc-badge unlocked-badge'; badge.textContent = 'Kullanılabilir'; }
      if (costEl) { costEl.classList.remove('rc-locked'); costEl.textContent = cost + ' 🪙'; }
      if (lockOverlay) lockOverlay.style.display = 'none';
    } else {
      card.classList.remove('unlocked');
      card.classList.add('locked');
      if (badge) { badge.className = 'rc-badge locked-badge'; badge.textContent = cost + ' 🪙 Gerekli'; }
      if (costEl) { costEl.classList.add('rc-locked'); costEl.textContent = cost + ' 🪙'; }
      if (lockOverlay) lockOverlay.style.display = 'flex';
    }
  });
}

// refresh various coin displays across the UI
function refreshCoinDisplays(){
  const c = Number(state.user.coin || 0);
  // topbar
  const top = document.getElementById('topbar-coin'); if (top) top.textContent = c;
  // rewards coin status bar
  const csb = document.querySelector('.csb-val'); if (csb) csb.textContent = c + ' 🪙';
  // home stat card (first stat-card .stat-val)
  const statVals = document.querySelectorAll('.stat-card .stat-val');
  if (statVals && statVals.length > 0) statVals[0].textContent = c;
  // preview coin displays (if any) update topbar-like small displays
  const heroStat = document.querySelector('.streak-num'); if (heroStat) {/* no coin here */}
}

// Login validation helpers
function clearLoginErrors(){
  ['login-err-identifier', 'login-err-pass'].forEach(id=>{
    const e=document.getElementById(id); if(e) e.textContent='';
  });
}
function showLoginFieldError(id, msg){
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.color = '#ffbaba'; }
}
function validatePasswordLogin(p, identifier){
  if (!p) return 'Şifre boş olamaz';
  if (p.length < 8) return 'Şifre en az 8 karakter olmalı';
  if (/\s/.test(p)) return 'Şifre boşluk içeremez';
  if (identifier && p === identifier) return 'Şifre kullanıcı/e-posta ile aynı olamaz';
  if (!/[A-Z]/.test(p)) return 'Şifre en az 1 büyük harf içermeli';
  if (!/[a-z]/.test(p)) return 'Şifre en az 1 küçük harf içermeli';
  if (!/[0-9]/.test(p)) return 'Şifre en az 1 sayı içermeli';
  if (!/[!@#\$%\^&\*]/.test(p)) return 'Şifre en az 1 özel karakter (!@#$%^&*) içermeli';
  return true;
}

function showFieldError(id, msg){
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.color = '#ffbaba'; }
}
function clearAllErrors(){
  ['err-name','err-email','err-username','err-pass','err-dob'].forEach(id=>{
    const e=document.getElementById(id); if(e) e.textContent='';
  });
}

function validateName(n){
  if (!n) return false;
  // if contains any digit
  return !/\d/.test(n);
}
function validateEmail(e){
  return /.+@.+\..+/.test(e);
}
function validateUsername(u){
  if (!u) return 'Kullanıcı adı boş olamaz';
  if (u.length < 3 || u.length > 20) return 'Kullanıcı adı 3-20 karakter olmalı';
  if (/\s/.test(u)) return 'Kullanıcı adında boşluk kullanamazsınız';
  if (/^[0-9]/.test(u)) return 'Kullanıcı adı sayı ile başlayamaz';
  if (/[çğıöşüÇĞİÖŞÜ]/.test(u)) return 'Türkçe karakter kullanamazsınız';
  if (/[._]$/.test(u)) return 'Kullanıcı adı nokta veya alt çizgi ile bitemez';
  if (!/[A-Z]/.test(u)) return 'Kullanıcı adında en az bir büyük harf olmalı';
  if (existingUsernames.includes(u.toLowerCase())) return 'Bu kullanıcı adı zaten alınmış';
  return true;
}
function validatePassword(p, username){
  if (!p) return 'Şifre boş olamaz';
  if (p.length < 8) return 'Şifre en az 8 karakter olmalı';
  if (/\s/.test(p)) return 'Şifre boşluk içeremez';
  if (username && p === username) return 'Şifre kullanıcı adı ile aynı olamaz';
  if (!/[A-Z]/.test(p)) return 'Şifre en az 1 büyük harf içermeli';
  if (!/[a-z]/.test(p)) return 'Şifre en az 1 küçük harf içermeli';
  if (!/[0-9]/.test(p)) return 'Şifre en az 1 sayı içermeli';
  if (!/[!@#\$%\^&\*]/.test(p)) return 'Şifre en az 1 özel karakter (!@#$%^&*) içermeli';
  return true;
}
function validateDOB(d){
  if (!d) return false;
  const y = new Date(d).getFullYear();
  return y >= 1999 && y <= 2013;
}

/* ─── MODAL HELPERS ─── */
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
// Close on backdrop click (delegated)
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) closeModal(this.id);
  });
  overlay.querySelector('.modal-box')?.addEventListener('click', e => e.stopPropagation());
});

/* ─── TOAST ─── */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  el.style.cssText = `
    position:fixed;bottom:90px;left:50%;transform:translateX(-50%);
    background:#1c1e28;border:1px solid var(--accent);
    color:#f0f0f5;padding:10px 18px;border-radius:30px;
    font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;
    z-index:9999;animation:fadeUp .3s ease;white-space:nowrap;
    box-shadow:0 4px 20px rgba(0,0,0,0.4);
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  // Setup registration form dynamic fields
  const school = document.getElementById('reg-school');
  const deptGroup = document.getElementById('group-department');
  const classGroup = document.getElementById('group-class');
  const dept = document.getElementById('reg-department');
  const cls = document.getElementById('reg-class');
  const dob = document.getElementById('reg-dob');
  if (dob) {
    dob.setAttribute('min', '1999-01-01');
    dob.setAttribute('max', '2013-12-31');
  }
  if (school) {
    school.addEventListener('change', (e)=>{
      const v = e.target.value;
      if (v === 'Okumuyorum') {
        deptGroup.style.display = 'none';
        classGroup.style.display = 'none';
      } else if (v && v.startsWith('Lise')) {
        deptGroup.style.display = 'none';
        classGroup.style.display = 'block';
        // 9-12
        cls.innerHTML = '';
        [9,10,11,12].forEach(n=>{ const o=document.createElement('option'); o.value=n; o.textContent=n; cls.appendChild(o); });
      } else if (v) {
        // University selected
        deptGroup.style.display = 'block';
        classGroup.style.display = 'block';
        // populate class 1-4
        cls.innerHTML = '';
        [1,2,3,4].forEach(n=>{ const o=document.createElement('option'); o.value=n; o.textContent=n; cls.appendChild(o); });
        // departments currently empty placeholder
        dept.innerHTML = '<option value="">— Bölüm seçiniz —</option>';
      } else {
        deptGroup.style.display = 'none';
        classGroup.style.display = 'none';
      }
    });
  }
  // wire profile menu items
  document.querySelectorAll('.pm-item').forEach(el=>{
    const txt = (el.textContent||'').trim();
    if (txt.includes('Hesap Ayarları')) el.addEventListener('click', ()=>goPage('profile-edit'));
    if (txt.includes('Bildirimler')) el.addEventListener('click', ()=>goPage('notifications'));
    if (txt.includes('Yardım')) el.addEventListener('click', ()=>goPage('help'));
  });
  // ensure rewards reflect current coin amount
  updateRewardsAvailability();
  refreshCoinDisplays();
});

function submitHelp(){
  const msg = document.getElementById('help-msg')?.value || '';
  if (!msg.trim()) { showToast('Lütfen mesajınızı yazın'); return; }
  // mock send
  showToast("Mesajınız admin'e iletildi (demo)");
  document.getElementById('help-msg').value = '';
}
