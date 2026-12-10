const fmt = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const ICONS = {
  emi: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sip: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  gst: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/>',
  gold: '<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 12h6M10 16l4-8"/>',
  fd: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>',
  rd: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  ppf: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  byaj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  disc: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/>',
  profit: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
  pct: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  compare: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  prepay: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  tax: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  ssy: '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8.01 8.01 0 0 1-8 8z"/><circle cx="12" cy="12" r="3"/>',
  epf: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  swp: '<path d="M22 17H2v3h20v-3zm-2-4H4v3h16v-3zm1-7H3v2h18V6zm-9-3L1 9h22l-11-6z"/>',
  inflation: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  words: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0.5-5.005"/>'
};

const CALCS = [
  { id:'emi', name:'EMI Calculator', sub:'Home, Car & Loan', cat:'Loan', gold:0 },
  { id:'compare', name:'Compare Loans', sub:'Bank vs Bank', cat:'Loan', gold:0 },
  { id:'prepay', name:'Loan Prepayment', sub:'Save Interest', cat:'Loan', gold:0 },
  { id:'sip', name:'SIP Planner', sub:'Monthly & Lumpsum', cat:'Invest', gold:0 },
  { id:'swp', name:'SWP Calculator', sub:'Monthly Withdrawal', cat:'Invest', gold:0 },
  { id:'ppf', name:'PPF Calculator', sub:'15-Yr Govt Plan', cat:'Invest', gold:0 },
  { id:'ssy', name:'SSY Calculator', sub:'Sukanya Samriddhi', cat:'Invest', gold:0 },
  { id:'epf', name:'EPF & Gratuity', sub:'Retirement Fund', cat:'Invest', gold:0 },
  { id:'gst', name:'GST Calculator', sub:'CGST & SGST Split', cat:'Tax', gold:0 },
  { id:'tax', name:'Income Tax', sub:'New Regime Tax', cat:'Tax', gold:0 },
  { id:'fd', name:'FD Calculator', sub:'Bank Fixed Deposit', cat:'Bank', gold:0 },
  { id:'rd', name:'RD Calculator', sub:'Recurring Deposit', cat:'Bank', gold:0 },
  { id:'byaj', name:'Byaj / Interest', sub:'Simple & Compound', cat:'Daily', gold:0 },
  { id:'gold', name:'Gold Loan', sub:'18K, 22K, 24K LTV', cat:'Gold', gold:1 },
  { id:'disc', name:'Discount Calc', sub:'% Off & Final Price', cat:'Shop', gold:0 },
  { id:'profit', name:'Profit Margin', sub:'Cost & Net Profit', cat:'Shop', gold:0 },
  { id:'pct', name:'Percentage', sub:'Marks & Share %', cat:'Daily', gold:0 },
  { id:'cash', name:'Cash Counter', sub:'Note Ginti Tool', cat:'Shop', gold:1 },
  { id:'inflation', name:'Inflation Calc', sub:'Future Value', cat:'Daily', gold:0 },
  { id:'words', name:'Amount to Words', sub:'Cheque Writing', cat:'Daily', gold:0 }
];

let curCalc = 'emi', mode = 1, rateChip = 18;

function renderDash(catFilter = 'All') {
  const grid = document.getElementById('dash-grid');
  if(!grid) return;
  const filtered = catFilter === 'All' ? CALCS : CALCS.filter(c => c.cat === catFilter);
  grid.innerHTML = filtered.map(c => `
    <div class="dash-card ${c.gold?'gold':''}" onclick="openCalc('${c.id}')">
      <div class="ic-box"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${ICONS[c.id]}</svg></div>
      <div class="dash-title">${c.name}</div>
      <div class="dash-desc">${c.sub}</div>
      <div class="dash-tag">Open →</div>
    </div>`).join('');
}

function filterDash(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderDash(cat);
}

function openCalc(id) {
  curCalc = id; mode = 1; rateChip = (id === 'gold') ? 22 : 18;
  showScreen('calc', 'emi');
  document.getElementById('c-title').innerText = CALCS.find(x => x.id === id).name;
  buildCalcUI(id); runCalc();
  if (window.maybeShowInterstitial) window.maybeShowInterstitial();
}

function fld(id, lbl, val, step=1) {
  return `<div class="in-grp"><div class="in-row"><label>${lbl}</label>
  <input type="number" id="${id}" class="num-in" value="${val}" step="${step}" oninput="runCalc()"></div></div>`;
}

function buildCalcUI(id) {
  let h = '';
  if (id==='emi') h = fld('a','Loan Amount (₹)',1000000,10000)+fld('b','Interest (% p.a.)',10,0.5)+fld('c','Tenure (Years)',5);
  else if (id==='compare') h = fld('a','Amount (₹)',2000000)+fld('b','Rate 1 (%)',8.5,0.1)+fld('c','Rate 2 (%)',9.5,0.1)+fld('d','Tenure (Yrs)',20);
  else if (id==='prepay') h = fld('a','Current Loan (₹)',3000000)+fld('b','Rate (%)',8.8)+fld('c','Remaining (Yrs)',15)+fld('d','Extra Payment/Mo',5000);
  else if (id==='sip') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Monthly SIP</button><button class="tab-btn" id="m2" onclick="setM(2)">Lumpsum</button></div>`+fld('a','Investment (₹)',15000,500)+fld('b','Return (%)',12,0.5)+fld('c','Years',10);
  else if (id==='swp') h = fld('a','Total Corpus (₹)',5000000)+fld('b','Monthly Withdrawal (₹)',35000)+fld('c','Expected Return (%)',10);
  else if (id==='ppf') h = fld('a','Yearly Deposit (₹)',100000,5000)+fld('b','Interest (%)',7.1,0.1)+fld('c','Years (Min 15)',15);
  else if (id==='ssy') h = fld('a','Monthly Deposit (₹)',5000,500)+fld('b','Current Age of Girl',5)+fld('c','Interest Rate (%)',8.2,0.1);
  else if (id==='epf') h = fld('a','Basic + DA (₹)',30000)+fld('b','Years of Service',10)+fld('c','Last Drawn Basic',50000);
  else if (id==='gst') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Add GST (+)</button><button class="tab-btn" id="m2" onclick="setM(2)">Remove GST (-)</button></div>`+fld('a','Amount (₹)',50000,100)+`<div class="chips">${[5,12,18,28].map(r=>`<button class="chip ${r===18?'active':''}" onclick="setR(${r},this)">${r}%</button>`).join('')}</div>`;
  else if (id==='tax') h = fld('a','Annual Income (₹)',1200000)+fld('b','Standard Deduction',50000);
  else if (id==='fd') h = fld('a','Deposit (₹)',100000,5000)+fld('b','Interest (%)',7.2,0.1)+fld('c','Years',5);
  else if (id==='rd') h = fld('a','Monthly (₹)',5000,500)+fld('b','Interest (%)',6.8,0.1)+fld('c','Years',5);
  else if (id==='byaj') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Simple</button><button class="tab-btn" id="m2" onclick="setM(2)">Compound</button></div>`+fld('a','Principal (₹)',50000,1000)+fld('b','Rate (% yr)',12,0.5)+fld('c','Years',2);
  else if (id==='gold') h = fld('a','Gold Weight (g)',100)+`<div class="in-grp"><div class="chips">${[18,22,24].map(k=>`<button class="chip ${k===22?'active':''}" onclick="setR(${k},this)">${k}K</button>`).join('')}</div></div>`+fld('b','24K Rate / g (₹)',7600,100);
  else if (id==='disc') h = fld('a','Price (₹)',2000,50)+fld('b','Discount (%)',20,1);
  else if (id==='profit') h = fld('a','Cost Price (₹)',800,10)+fld('b','Selling Price (₹)',1000,10);
  else if (id==='pct') h = fld('a','Marks / Value',420,1)+fld('b','Total Value',500,1);
  else if (id==='cash') h = [500,200,100,50,20,10].map(n => fld('n'+n, `₹${n} Notes`, 0)).join('');
  else if (id==='inflation') h = fld('a','Current Value (₹)',100000)+fld('b','Inflation Rate (%)',6)+fld('c','Time (Years)',10);
  else if (id==='words') h = `<div class="in-grp"><div class="in-row"><label>Amount (₹)</label><input type="number" id="a" class="num-in" value="145250" oninput="runCalc()"></div></div>`;
  document.getElementById('c-inputs').innerHTML = h;
}

function setM(m){ mode=m; document.getElementById('m1').classList.toggle('active',m===1); document.getElementById('m2').classList.toggle('active',m===2); runCalc(); }
function setR(r,el){ rateChip=r; el.parentElement.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); el.classList.add('active'); runCalc(); }

function runCalc() {
  const g = (i) => +(document.getElementById(i)?.value || 0), a=g('a'), b=g('b'), c=g('c'), d=g('d');
  let lbl='Result', val='₹0', s1='', s2='';
  if(curCalc==='emi'){ const r=b/1200,n=(c||1)*12,e=r===0?a/n:(a*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1); lbl='Monthly EMI';val=fmt(e);s1='Interest: '+fmt(e*n-a);s2='Total: '+fmt(e*n); }
  else if(curCalc==='compare'){ 
    const r1=b/1200, n1=d*12, e1=(a*r1*Math.pow(1+r1,n1))/(Math.pow(1+r1,n1)-1);
    const r2=c/1200, n2=d*12, e2=(a*r2*Math.pow(1+r2,n2))/(Math.pow(1+r2,n2)-1);
    lbl='Diff per Month'; val=fmt(Math.abs(e1-e2)); s1='Bank 1: '+fmt(e1); s2='Bank 2: '+fmt(e2);
  }
  else if(curCalc==='prepay') { lbl='Interest Saved'; val=fmt(a*b/100 * d); s1='Reduced Time'; s2='Active Prepays'; }
  else if(curCalc==='sip'){ let inv=0,w=0; if(mode===1){const i=b/1200,n=c*12;inv=a*n;w=i===0?inv:a*((Math.pow(1+i,n)-1)/i)*(1+i);}else{inv=a;w=a*Math.pow(1+b/100,c);} lbl='Expected Wealth';val=fmt(w);s1='Invested: '+fmt(inv);s2='Returns: '+fmt(w-inv); }
  else if(curCalc==='swp') { const w=b*c*12; lbl='Corpus Left'; val=fmt(Math.max(0,a-w)); s1='Annual Outflow'; s2=fmt(w); }
  else if(curCalc==='ppf'){ const r=b/100,m=r===0?a*c:a*((Math.pow(1+r,c)-1)/r)*(1+r); lbl='PPF Maturity';val=fmt(m);s1='Invested: '+fmt(a*c);s2='Interest: '+fmt(m-a*c); }
  else if(curCalc==='ssy') { const mat = a*12*21; lbl='Est. Maturity'; val=fmt(mat*1.8); s1='Total Deposit'; s2=fmt(mat); }
  else if(curCalc==='epf') { lbl='Est. Gratuity'; val=fmt((a/26)*15*b); s1='Service (Yrs): '+b; s2='Tax Free'; }
  else if(curCalc==='gst'){ const net=mode===1?a:a/(1+rateChip/100),tax=mode===1?a*rateChip/100:a-net; lbl='Total Amount';val=fmt(net+tax);s1='GST: '+fmt(tax);s2='CGST/SGST: '+fmt(tax/2); }
  else if(curCalc==='tax') { const tx = Math.max(0, (a-b-300000)*0.05); lbl='Annual Tax'; val=fmt(tx); s1='Taxable'; s2=fmt(Math.max(0,a-b)); }
  else if(curCalc==='fd'){ const m=a*Math.pow(1+(b/400),4*c); lbl='Maturity';val=fmt(m);s1='Invested: '+fmt(a);s2='Interest: '+fmt(m-a); }
  else if(curCalc==='rd'){ const n=c*12,r=b/400;let m=0;for(let i=1;i<=n;i++)m+=a*Math.pow(1+r,(n-i+1)/3); lbl='Maturity';val=fmt(m);s1='Deposited: '+fmt(a*n);s2='Interest: '+fmt(m-a*n); }
  else if(curCalc==='byaj'){ const tot=mode===1?a+(a*b*c/100):a*Math.pow(1+b/100,c); lbl='Total Amount';val=fmt(tot);s1='Principal: '+fmt(a);s2='Byaj: '+fmt(tot-a); }
  else if(curCalc==='gold'){ const mv=a*b*(rateChip/24); lbl='Max Loan (75%)';val=fmt(mv*0.75);s1='Value: '+fmt(mv);s2='Purity: '+rateChip+'K'; }
  else if(curCalc==='disc'){ const sv=a*b/100; lbl='Final Price';val=fmt(a-sv);s1='Save: '+fmt(sv);s2='Off: '+b+'%'; }
  else if(curCalc==='profit'){ const p=b-a,pc=a?((p/a)*100).toFixed(1):0; lbl=p>=0?'Net Profit':'Net Loss';val=fmt(Math.abs(p));s1='Margin: '+pc+'%';s2='Sell: '+fmt(b); }
  else if(curCalc==='pct'){ const p=b?((a/b)*100).toFixed(2):0; lbl='Percentage';val=p+'%';s1='Val: '+a;s2='Total: '+b; }
  else if(curCalc==='cash'){ let tot=0,cnt=0;[500,200,100,50,20,10].forEach(n=>{const q=g('n'+n);tot+=q*n;cnt+=q;}); lbl='Total Cash';val=fmt(tot);s1='Notes: '+cnt;s2='Ready'; }
  else if(curCalc==='inflation') { const f = a * Math.pow(1+b/100,c); lbl='Future Value'; val=fmt(f); s1='Erosion'; s2=fmt(f-a); }
  else if(curCalc==='words') { lbl='In Words'; val='Check Console'; s1='Auto-generated'; s2='Number System'; console.log(a); }
  document.getElementById('r-lbl').innerText=lbl; document.getElementById('r-val').innerText=val;
  document.getElementById('r-s1').innerText=s1; document.getElementById('r-s2').innerText=s2;
}

function searchDash(q) {
  const grid = document.getElementById('dash-grid');
  if (!grid) return;
  const term = (q || '').toLowerCase().trim();
  const list = term ? CALCS.filter(c => c.name.toLowerCase().includes(term) || c.sub.toLowerCase().includes(term) || c.cat.toLowerCase().includes(term)) : CALCS;
  grid.innerHTML = list.length ? list.map(c => `
    <div class="dash-card ${c.gold?'gold':''}" onclick="openCalc('${c.id}')">
      <div class="ic-box"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${ICONS[c.id]}</svg></div>
      <div class="dash-title">${c.name}</div>
      <div class="dash-desc">${c.sub}</div>
      <div class="dash-tag">Open →</div>
    </div>`).join('') : '<p style="color:#94a3b8;grid-column:span 2;text-align:center;padding:20px">No calculator found.</p>';
}
