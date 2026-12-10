const fmt = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const CALCS = [
  { id:'emi', name:'EMI Calculator', sub:'Home, Car & Personal Loan', cat:'Loan', gold:0 },
  { id:'sip', name:'SIP Planner', sub:'Monthly & Lumpsum Wealth', cat:'Invest', gold:0 },
  { id:'gst', name:'GST Calculator', sub:'Add/Remove + CGST/SGST', cat:'Tax', gold:0 },
  { id:'gold', name:'Gold Loan', sub:'18K, 22K, 24K & 75% LTV', cat:'Gold', gold:1 },
  { id:'fd', name:'FD Calculator', sub:'Bank Fixed Deposit Return', cat:'Bank', gold:0 },
  { id:'rd', name:'RD Calculator', sub:'Monthly Recurring Deposit', cat:'Bank', gold:0 },
  { id:'ppf', name:'PPF Calculator', sub:'15-Year Govt Tax-Free Plan', cat:'Invest', gold:0 },
  { id:'byaj', name:'Byaj / Interest', sub:'Simple & Compound Interest', cat:'Daily', gold:0 },
  { id:'disc', name:'Discount Calc', sub:'% Off & Final Sale Price', cat:'Shop', gold:0 },
  { id:'cash', name:'Cash Counter', sub:'₹500, ₹200, ₹100 Note Ginti', cat:'Shop', gold:1 },
  { id:'profit', name:'Profit Margin', sub:'Cost, Selling & Net Profit', cat:'Shop', gold:0 },
  { id:'pct', name:'Percentage', sub:'Marks, Growth & Share %', cat:'Daily', gold:0 }
];

let curCalc = 'emi', mode = 1, rateChip = 18;

function renderDash() {
  document.getElementById('dash-grid').innerHTML = CALCS.map(c => `
    <div class="dash-card ${c.gold?'gold':''}" onclick="openCalc('${c.id}')">
      <div class="dash-tag" style="margin-bottom:6px">${c.cat}</div>
      <div class="dash-title">${c.name}</div>
      <div class="dash-desc">${c.sub}</div>
      <div class="dash-tag">Open →</div>
    </div>`).join('');
}

function openCalc(id) {
  curCalc = id; mode = 1; rateChip = (id === 'gold') ? 22 : 18;
  showScreen('calc', 'emi');
  const c = CALCS.find(x => x.id === id);
  document.getElementById('c-title').innerText = c.name;
  buildCalcUI(id);
  runCalc();
}

function fld(id, lbl, val, step=1) {
  return `<div class="in-grp"><div class="in-row"><label>${lbl}</label>
  <input type="number" id="${id}" class="num-in" value="${val}" step="${step}" oninput="runCalc()"></div></div>`;
}

function buildCalcUI(id) {
  let h = '';
  if (id === 'emi') h = fld('a','Loan Amount (₹)',1000000,10000) + fld('b','Interest (% p.a.)',10,0.5) + fld('c','Tenure (Years)',5);
  if (id === 'sip') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Monthly SIP</button><button class="tab-btn" id="m2" onclick="setM(2)">Lumpsum</button></div>` + fld('a','Investment (₹)',15000,500) + fld('b','Expected Return (%)',12,0.5) + fld('c','Years',10);
  if (id === 'gst') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Add GST (+)</button><button class="tab-btn" id="m2" onclick="setM(2)">Remove GST (-)</button></div>` + fld('a','Amount (₹)',50000,100) + `<div class="chips">${[5,12,18,28].map(r=>`<button class="chip ${r===18?'active':''}" onclick="setR(${r},this)">${r}%</button>`).join('')}</div>`;
  if (id === 'gold') h = fld('a','Gold Weight (Grams)',100) + `<div class="in-grp"><div class="chips">${[18,22,24].map(k=>`<button class="chip ${k===22?'active':''}" onclick="setR(${k},this)">${k}K</button>`).join('')}</div></div>` + fld('b','24K Rate / Gram (₹)',7600,100);
  if (id === 'fd') h = fld('a','Deposit Amount (₹)',100000,5000) + fld('b','Interest Rate (%)',7.2,0.1) + fld('c','Years',5);
  if (id === 'rd') h = fld('a','Monthly Deposit (₹)',5000,500) + fld('b','Interest Rate (%)',6.8,0.1) + fld('c','Years',5);
  if (id === 'ppf') h = fld('a','Yearly Deposit (₹)',100000,5000) + fld('b','Interest Rate (%)',7.1,0.1) + fld('c','Years (Min 15)',15);
  if (id === 'byaj') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Simple</button><button class="tab-btn" id="m2" onclick="setM(2)">Compound</button></div>` + fld('a','Principal (₹)',50000,1000) + fld('b','Rate (% per year)',12,0.5) + fld('c','Time (Years)',2);
  if (id === 'disc') h = fld('a','Original Price (₹)',2000,50) + fld('b','Discount (%)',20,1);
  if (id === 'profit') h = fld('a','Cost Price (₹)',800,10) + fld('b','Selling Price (₹)',1000,10);
  if (id === 'pct') h = fld('a','Value / Marks',420,1) + fld('b','Total Value',500,1);
  if (id === 'cash') h = [500,200,100,50,20,10].map(n => fld('n'+n, `₹${n} Notes`, 0)).join('');
  document.getElementById('c-inputs').innerHTML = h;
}

function setM(m) { mode = m; document.getElementById('m1').classList.toggle('active',m===1); document.getElementById('m2').classList.toggle('active',m===2); runCalc(); }
function setR(r, el) { rateChip = r; el.parentElement.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); el.classList.add('active'); runCalc(); }

function runCalc() {
  const g = (i) => +(document.getElementById(i)?.value || 0);
  const a = g('a'), b = g('b'), c = g('c');
  let lbl = 'Result', val = '₹0', s1 = '', s2 = '';
  if (curCalc === 'emi') {
    const r = b/1200, n = (c||1)*12, e = r===0 ? a/n : (a*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1);
    lbl='Monthly EMI'; val=fmt(e); s1='Interest: '+fmt(e*n-a); s2='Total: '+fmt(e*n);
  } else if (curCalc === 'sip') {
    let inv=0, w=0;
    if (mode===1) { const i=b/1200, n=c*12; inv=a*n; w=i===0?inv:a*((Math.pow(1+i,n)-1)/i)*(1+i); }
    else { inv=a; w=a*Math.pow(1+b/100,c); }
    lbl='Expected Wealth'; val=fmt(w); s1='Invested: '+fmt(inv); s2='Returns: '+fmt(w-inv);
  } else if (curCalc === 'gst') {
    const net = mode===1 ? a : a/(1+rateChip/100), tax = mode===1 ? a*rateChip/100 : a-net;
    lbl='Total Amount'; val=fmt(net+tax); s1='GST('+rateChip+'%): '+fmt(tax); s2='CGST/SGST: '+fmt(tax/2)+' each';
  } else if (curCalc === 'gold') {
    const mv = a*b*(rateChip/24); lbl='Max Loan (75% LTV)'; val=fmt(mv*0.75); s1='Gold Value: '+fmt(mv); s2='Purity: '+rateChip+'K';
  } else if (curCalc === 'fd') {
    const m = a*Math.pow(1+(b/400), 4*c); lbl='Maturity Amount'; val=fmt(m); s1='Invested: '+fmt(a); s2='Interest: '+fmt(m-a);
  } else if (curCalc === 'rd') {
    const n=c*12, r=b/400; let m=0; for(let i=1;i<=n;i++) m+=a*Math.pow(1+r, (n-i+1)/3);
    lbl='Maturity Amount'; val=fmt(m); s1='Deposited: '+fmt(a*n); s2='Interest: '+fmt(m-a*n);
  } else if (curCalc === 'ppf') {
    const r=b/100, m=r===0?a*c:a*((Math.pow(1+r,c)-1)/r)*(1+r);
    lbl='PPF Maturity'; val=fmt(m); s1='Invested: '+fmt(a*c); s2='Interest: '+fmt(m-a*c);
  } else if (curCalc === 'byaj') {
    const tot = mode===1 ? a+(a*b*c/100) : a*Math.pow(1+b/100,c);
    lbl='Total Amount'; val=fmt(tot); s1='Principal: '+fmt(a); s2='Byaj: '+fmt(tot-a);
  } else if (curCalc === 'disc') {
    const save = a*b/100; lbl='Final Price'; val=fmt(a-save); s1='You Save: '+fmt(save); s2='Discount: '+b+'%';
  } else if (curCalc === 'profit') {
    const p = b-a, pct = a ? ((p/a)*100).toFixed(1) : 0;
    lbl=p>=0?'Net Profit':'Net Loss'; val=fmt(Math.abs(p)); s1='Margin: '+pct+'%'; s2='Selling: '+fmt(b);
  } else if (curCalc === 'pct') {
    const p = b ? ((a/b)*100).toFixed(2) : 0; lbl='Percentage'; val=p+'%'; s1='Value: '+a; s2='Total: '+b;
  } else if (curCalc === 'cash') {
    let tot=0, cnt=0; [500,200,100,50,20,10].forEach(n=>{ const q=g('n'+n); tot+=q*n; cnt+=q; });
    lbl='Total Cash'; val=fmt(tot); s1='Total Notes: '+cnt; s2='Ready to Share';
  }
  document.getElementById('r-lbl').innerText = lbl;
  document.getElementById('r-val').innerText = val;
  document.getElementById('r-s1').innerText = s1;
  document.getElementById('r-s2').innerText = s2;
}
