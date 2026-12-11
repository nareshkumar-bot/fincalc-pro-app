const fmt = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const ICONS = {
  emi: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  compare: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  prepay: '<polyline points="20 6 9 17 4 12"/>',
  sip: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  swp: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  ppf: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  ssy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
  epf: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  gst: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/>',
  tax: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  fd: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>',
  rd: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/>',
  byaj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  gold: '<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 12h6M10 16l4-8"/>',
  disc: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>',
  profit: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
  pct: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/>',
  inflation: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
  words: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'
};

const CALCS = [
  { id:'emi', name:'EMI Calculator', sub:'Home, Car & Loan', cat:'Loan', gold:0 },
  { id:'compare', name:'Compare Loans', sub:'Bank vs Bank EMI', cat:'Loan', gold:0 },
  { id:'prepay', name:'Loan Prepayment', sub:'Save Interest & Time', cat:'Loan', gold:0 },
  { id:'sip', name:'SIP Planner', sub:'Monthly & Lumpsum', cat:'Invest', gold:0 },
  { id:'swp', name:'SWP Calculator', sub:'Monthly Income Plan', cat:'Invest', gold:0 },
  { id:'ppf', name:'PPF Calculator', sub:'15-Yr Govt Plan', cat:'Invest', gold:0 },
  { id:'ssy', name:'SSY Calculator', sub:'Sukanya Samriddhi', cat:'Invest', gold:0 },
  { id:'epf', name:'EPF & Gratuity', sub:'Retirement & Job Fund', cat:'Invest', gold:0 },
  { id:'gst', name:'GST Calculator', sub:'CGST & SGST Split', cat:'Tax', gold:0 },
  { id:'tax', name:'Income Tax', sub:'New Regime Tax', cat:'Tax', gold:0 },
  { id:'fd', name:'FD Calculator', sub:'Bank Fixed Deposit', cat:'Bank', gold:0 },
  { id:'rd', name:'RD Calculator', sub:'Recurring Deposit', cat:'Bank', gold:0 },
  { id:'byaj', name:'Byaj / Interest', sub:'Simple & Compound', cat:'Daily', gold:0 },
  { id:'gold', name:'Gold Loan', sub:'18K, 22K, 24K LTV', cat:'Loan', gold:1 },
  { id:'disc', name:'Discount Calc', sub:'% Off & Final Price', cat:'Shop', gold:0 },
  { id:'profit', name:'Profit Margin', sub:'Cost & Net Profit', cat:'Shop', gold:0 },
  { id:'pct', name:'Percentage', sub:'Marks & Share %', cat:'Daily', gold:0 },
  { id:'cash', name:'Cash Counter', sub:'Note Ginti Tool', cat:'Shop', gold:1 },
  { id:'inflation', name:'Inflation Calc', sub:'Future Cost Value', cat:'Daily', gold:0 },
  { id:'words', name:'Amount to Words', sub:'Cheque Writing Helper', cat:'Daily', gold:0 }
];
let curCalc = 'emi', mode = 1, rateChip = 18;

function drawCards(list) {
  const g = document.getElementById('dash-grid');
  if (!g) return;
  g.innerHTML = list.length ? list.map(c => `<div class="dash-card ${c.gold?'gold':''}" onclick="openCalc('${c.id}')"><div class="ic-box"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${ICONS[c.id]}</svg></div><div class="dash-title">${c.name}</div><div class="dash-desc">${c.sub}</div><div class="dash-tag">Open →</div></div>`).join('') : '<p style="color:#94a3b8;grid-column:span 2;text-align:center;padding:20px">No calculator found.</p>';
}
function renderDash(cat = 'All') { drawCards(cat === 'All' ? CALCS : CALCS.filter(c => c.cat === cat)); }
function filterDash(btn, cat) { document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderDash(cat); }
function searchDash(q) { const t = (q||'').toLowerCase().trim(); drawCards(t ? CALCS.filter(c => c.name.toLowerCase().includes(t) || c.sub.toLowerCase().includes(t) || c.cat.toLowerCase().includes(t)) : CALCS); }

function openCalc(id) {
  curCalc = id; mode = 1; rateChip = (id === 'gold') ? 22 : 18;
  showScreen('calc', 'emi');
  document.getElementById('c-title').innerText = CALCS.find(x => x.id === id).name;
  buildCalcUI(id); runCalc();
  if (window.maybeShowInterstitial) window.maybeShowInterstitial();
}
function fld(id, lbl, val, step=1) {
  return `<div class="in-grp"><div class="in-row"><label>${lbl}</label><input type="number" id="${id}" class="num-in" value="${val}" step="${step}" oninput="runCalc()"></div></div>`;
}
function setM(m){ mode=m; document.getElementById('m1').classList.toggle('active',m===1); document.getElementById('m2').classList.toggle('active',m===2); runCalc(); }
function setR(r,el){ rateChip=r; el.parentElement.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); el.classList.add('active'); runCalc(); }

function buildCalcUI(id) {
  const f = fld;
  const map = {
    emi: f('a','Loan Amount (₹)',1000000,10000)+f('b','Interest (% p.a.)',10,0.5)+f('c','Tenure (Years)',5),
    compare: f('a','Loan Amount (₹)',2000000,10000)+f('b','Bank 1 Rate (%)',8.5,0.1)+f('c','Bank 2 Rate (%)',9.5,0.1)+f('d','Tenure (Years)',20),
    prepay: f('a','Loan Balance (₹)',2000000,10000)+f('b','Interest (% p.a.)',9,0.1)+f('c','Remaining Years',15)+f('d','Extra Monthly Pay (₹)',5000,500),
    sip: `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Monthly SIP</button><button class="tab-btn" id="m2" onclick="setM(2)">Lumpsum</button></div>`+f('a','Investment (₹)',10000,500)+f('b','Expected Return (%)',12,0.5)+f('c','Years',10),
    swp: f('a','Total Corpus (₹)',5000000,50000)+f('b','Monthly Withdrawal (₹)',30000,1000)+f('c','Expected Return (%)',9,0.5)+f('d','Years',10),
    ppf: f('a','Yearly Deposit (₹)',100000,5000)+f('b','Interest (%)',7.1,0.1)+f('c','Years (Min 15)',15),
    ssy: f('a','Yearly Deposit (₹)',60000,5000)+f('b','Girl Age (Years)',5)+f('c','Interest (%)',8.2,0.1),
    epf: f('a','Monthly Basic + DA (₹)',30000,1000)+f('b','Service Years',10)+f('c','Current Age',28),
    gst: `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Add GST (+)</button><button class="tab-btn" id="m2" onclick="setM(2)">Remove GST (-)</button></div>`+f('a','Amount (₹)',50000,100)+`<div class="chips">${[5,12,18,28].map(r=>`<button class="chip ${r===18?'active':''}" onclick="setR(${r},this)">${r}%</button>`).join('')}</div>`,
    tax: f('a','Annual Income (₹)',1200000,10000)+f('b','Standard Deduction (₹)',75000,5000),
    fd: f('a','Deposit (₹)',100000,5000)+f('b','Interest (%)',7.2,0.1)+f('c','Years',5),
    rd: f('a','Monthly Deposit (₹)',5000,500)+f('b','Interest (%)',6.8,0.1)+f('c','Years',5),
    byaj: `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Simple</button><button class="tab-btn" id="m2" onclick="setM(2)">Compound</button></div>`+f('a','Principal (₹)',50000,1000)+f('b','Rate (% yr)',12,0.5)+f('c','Years',2),
    gold: f('a','Gold Weight (g)',50)+`<div class="in-grp"><div class="chips">${[18,22,24].map(k=>`<button class="chip ${k===22?'active':''}" onclick="setR(${k},this)">${k}K</button>`).join('')}</div></div>`+f('b','24K Rate / g (₹)',7800,100),
    disc: f('a','MRP / Price (₹)',2000,50)+f('b','Discount (%)',20,1),
    profit: f('a','Cost Price (₹)',800,10)+f('b','Selling Price (₹)',1000,10),
    pct: f('a','Marks / Value',420,1)+f('b','Total Value',500,1),
    cash: [500,200,100,50,20,10].map(n => f('n'+n, `₹${n} Notes`, 0)).join(''),
    inflation: f('a','Current Expense (₹)',100000,5000)+f('b','Inflation (%)',6,0.5)+f('c','Years',10),
    words: f('a','Enter Amount (₹)',145250,1)
  };
  document.getElementById('c-inputs').innerHTML = map[id] || '';
}

function getEmiVal(p, rateYr, yrs) {
  const mRate = rateYr / 1200, months = Math.max(1, Math.round(yrs * 12));
  if (mRate <= 0) return p / months;
  const f = Math.pow(1 + mRate, months);
  return (p * mRate * f) / (f - 1);
}

function solveGroupA(id, a, b, c, d) {
  if (id === 'emi') {
    const n = Math.max(1, Math.round(c * 12)), e = getEmiVal(a, b, c);
    return ['Monthly EMI', fmt(e), 'Interest: ' + fmt(Math.max(0, e * n - a)), 'Total: ' + fmt(e * n)];
  }
  if (id === 'compare') {
    const e1 = getEmiVal(a, b, d), e2 = getEmiVal(a, c, d);
    return ['Monthly Diff', fmt(Math.abs(e1 - e2)), 'Bank 1: ' + fmt(e1), 'Bank 2: ' + fmt(e2)];
  }
  if (id === 'prepay') {
    const n = Math.max(1, Math.round(c * 12)), r = b / 1200;
    const baseEmi = getEmiVal(a, b, c), origInt = Math.max(0, baseEmi * n - a);
    let bal = a, paidInt = 0, m = 0;
    while (bal > 1 && m < n) {
      const interest = bal * r;
      paidInt += interest;
      bal = bal + interest - (baseEmi + d);
      m++;
    }
    const saved = Math.max(0, origInt - paidInt);
    return ['Interest Saved', fmt(saved), 'New Tenure: ' + (m / 12).toFixed(1) + ' Yrs', 'Months Saved: ' + (n - m)];
  }
  if (id === 'sip') {
    if (mode === 1) {
      const i = b / 1200, n = Math.max(1, Math.round(c * 12)), inv = a * n;
      const w = i <= 0 ? inv : a * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      return ['Expected Wealth', fmt(w), 'Invested: ' + fmt(inv), 'Gain: ' + fmt(w - inv)];
    }
    const w = a * Math.pow(1 + b / 100, c);
    return ['Lumpsum Value', fmt(w), 'Invested: ' + fmt(a), 'Gain: ' + fmt(w - a)];
  }
  if (id === 'swp') {
    const months = Math.max(1, Math.round(d * 12)), r = c / 1200;
    let bal = a, taken = 0;
    for (let k = 0; k < months; k++) {
      bal = bal * (1 + r);
      const draw = Math.min(bal, b);
      bal -= draw;
      taken += draw;
    }
    return ['Balance Left', fmt(bal), 'Withdrawn: ' + fmt(taken), 'Corpus: ' + fmt(a)];
  }
  if (id === 'ppf') {
    const r = b / 100, yrs = Math.max(1, Math.round(c)), inv = a * yrs;
    const mat = r <= 0 ? inv : a * ((Math.pow(1 + r, yrs) - 1) / r) * (1 + r);
    return ['PPF Maturity', fmt(mat), 'Deposited: ' + fmt(inv), 'Interest: ' + fmt(mat - inv)];
  }
  if (id === 'ssy') {
    const r = c / 100;
    let bal = 0;
    for (let yr = 1; yr <= 21; yr++) {
      if (yr <= 15) bal += a;
      bal *= (1 + r);
    }
    return ['SSY Maturity (21 Yr)', fmt(bal), 'Deposited: ' + fmt(a * 15), 'Maturity Age: ' + (b + 21)];
  }
  if (id === 'epf') {
    const gratuity = (a * 15 * b) / 26;
    const monthlyPf = a * 0.24;
    return ['Est. Gratuity', fmt(gratuity), 'EPF/Mo (24%): ' + fmt(monthlyPf), 'To Age 58: ' + Math.max(0, 58 - c) + ' Yrs'];
  }
  if (id === 'gst') {
    if (mode === 1) {
      const tx = (a * rateChip) / 100;
      return ['Total (Incl. GST)', fmt(a + tx), 'GST: ' + fmt(tx), 'CGST/SGST: ' + fmt(tx / 2)];
    }
    const base = a / (1 + rateChip / 100), tx = a - base;
    return ['Base Price', fmt(base), 'GST: ' + fmt(tx), 'CGST/SGST: ' + fmt(tx / 2)];
  }
  if (id === 'tax') {
    const inc = Math.max(0, a - b);
    let tx = 0;
    if (inc > 1200000) {
      const slabs = [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [Infinity, 0.30]];
      let prev = 0;
      for (const [lim, rt] of slabs) {
        if (inc > prev) tx += (Math.min(inc, lim) - prev) * rt;
        prev = lim;
      }
      tx = Math.min(tx, inc - 1200000) * 1.04;
    }
    return ['Annual Tax (New)', fmt(tx), 'Taxable: ' + fmt(inc), 'Monthly: ' + fmt(tx / 12)];
  }
  return null;
}

function solveGroupB(id, a, b, c) {
  if (id === 'fd') {
    const mat = a * Math.pow(1 + b / 400, 4 * c);
    return ['FD Maturity', fmt(mat), 'Deposited: ' + fmt(a), 'Interest: ' + fmt(mat - a)];
  }
  if (id === 'rd') {
    const months = Math.max(1, Math.round(c * 12));
    let mat = 0;
    for (let k = 1; k <= months; k++) {
      mat += a * Math.pow(1 + b / 400, (months - k + 1) / 3);
    }
    const dep = a * months;
    return ['RD Maturity', fmt(mat), 'Deposited: ' + fmt(dep), 'Interest: ' + fmt(mat - dep)];
  }
  if (id === 'byaj') {
    const tot = mode === 1 ? a + (a * b * c) / 100 : a * Math.pow(1 + b / 100, c);
    return ['Total Payable', fmt(tot), 'Principal: ' + fmt(a), 'Byaj: ' + fmt(tot - a)];
  }
  if (id === 'gold') {
    const marketVal = a * b * (rateChip / 24);
    return ['Max Loan (75%)', fmt(marketVal * 0.75), 'Gold Value: ' + fmt(marketVal), 'Purity: ' + rateChip + 'K'];
  }
  if (id === 'disc') {
    const off = (a * b) / 100;
    return ['Final Price', fmt(a - off), 'You Save: ' + fmt(off), 'Discount: ' + b + '%'];
  }
  if (id === 'profit') {
    const diff = b - a;
    const margin = a > 0 ? ((Math.abs(diff) / a) * 100).toFixed(1) : '0.0';
    return [diff >= 0 ? 'Net Profit' : 'Net Loss', fmt(Math.abs(diff)), 'Margin: ' + margin + '%', 'Sell: ' + fmt(b)];
  }
  if (id === 'pct') {
    const ratio = b > 0 ? ((a / b) * 100).toFixed(2) : '0.00';
    return ['Percentage', ratio + '%', 'Value: ' + a, 'Out of: ' + b];
  }
  if (id === 'cash') {
    const notes = [500, 200, 100, 50, 20, 10];
    let sum = 0, qty = 0;
    notes.forEach((n) => {
      const count = +(document.getElementById('n' + n)?.value || 0);
      sum += count * n;
      qty += count;
    });
    return ['Total Cash', fmt(sum), 'Total Notes: ' + qty, 'Verified'];
  }
  if (id === 'inflation') {
    const future = a * Math.pow(1 + b / 100, c);
    return ['Future Cost', fmt(future), 'Current: ' + fmt(a), 'Extra Needed: ' + fmt(future - a)];
  }
  if (id === 'words') {
    const txt = window.chequeWords ? window.chequeWords(a) : fmt(a);
    return ['In Words', txt, 'Amount: ' + fmt(a), 'Indian Format'];
  }
  return ['Result', '₹0', '', ''];
}

function runCalc() {
  const num = (k) => +(document.getElementById(k)?.value || 0);
  const a = num('a'), b = num('b'), c = num('c'), d = num('d');
  const out = solveGroupA(curCalc, a, b, c, d) || solveGroupB(curCalc, a, b, c);
  const valEl = document.getElementById('r-val');
  document.getElementById('r-lbl').innerText = out[0];
  valEl.innerText = out[1];
  valEl.style.fontSize = curCalc === 'words' ? '18px' : '';
  document.getElementById('r-s1').innerText = out[2];
  document.getElementById('r-s2').innerText = out[3];
}

window.chequeWords = function(amount) {
  const whole = Math.floor(Math.abs(Number(amount) || 0));
  if (whole === 0) return 'Zero Rupees Only';
  if (whole > 999999999999) return 'Amount Too Large';

  const units = {
    1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five',
    6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten',
    11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen',
    16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen'
  };
  const tensMap = {
    2: 'Twenty', 3: 'Thirty', 4: 'Forty', 5: 'Fifty',
    6: 'Sixty', 7: 'Seventy', 8: 'Eighty', 9: 'Ninety'
  };

  const twoDigits = (x) => {
    if (x <= 0) return '';
    if (x < 20) return units[x];
    const t = Math.floor(x / 10), u = x % 10;
    return u ? `${tensMap[t]} ${units[u]}` : tensMap[t];
  };

  const spellIndian = (n) => {
    const out = [];
    const cr = Math.floor(n / 10000000);
    if (cr > 0) {
      out.push(`${cr > 99 ? spellIndian(cr) : twoDigits(cr)} Crore`);
      n %= 10000000;
    }
    const lk = Math.floor(n / 100000);
    if (lk > 0) {
      out.push(`${twoDigits(lk)} Lakh`);
      n %= 100000;
    }
    const th = Math.floor(n / 1000);
    if (th > 0) {
      out.push(`${twoDigits(th)} Thousand`);
      n %= 1000;
    }
    const hd = Math.floor(n / 100);
    if (hd > 0) {
      out.push(`${units[hd]} Hundred`);
      n %= 100;
    }
    if (n > 0) out.push(twoDigits(n));
    return out.join(' ');
  };

  return `${spellIndian(whole)} Rupees Only`;
};
