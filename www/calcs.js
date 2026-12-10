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
  pct: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'
};
const CALCS = [
  { id:'emi', name:'EMI Calculator', sub:'Home, Car & Loan', gold:0 },
  { id:'sip', name:'SIP Planner', sub:'Monthly & Lumpsum', gold:0 },
  { id:'gst', name:'GST Calculator', sub:'CGST & SGST Split', gold:0 },
  { id:'gold', name:'Gold Loan', sub:'18K, 22K, 24K LTV', gold:1 },
  { id:'fd', name:'FD Calculator', sub:'Bank Fixed Deposit', gold:0 },
  { id:'rd', name:'RD Calculator', sub:'Recurring Deposit', gold:0 },
  { id:'ppf', name:'PPF Calculator', sub:'15-Yr Govt Plan', gold:0 },
  { id:'byaj', name:'Byaj / Interest', sub:'Simple & Compound', gold:0 },
  { id:'disc', name:'Discount Calc', sub:'% Off & Final Price', gold:0 },
  { id:'cash', name:'Cash Counter', sub:'Note Ginti Tool', gold:1 },
  { id:'profit', name:'Profit Margin', sub:'Cost & Net Profit', gold:0 },
  { id:'pct', name:'Percentage', sub:'Marks & Share %', gold:0 }
];
let curCalc = 'emi', mode = 1, rateChip = 18;

function renderDash() {
  document.getElementById('dash-grid').innerHTML = CALCS.map(c => `
    <div class="dash-card ${c.gold?'gold':''}" onclick="openCalc('${c.id}')">
      <div class="ic-box"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${ICONS[c.id]}</svg></div>
      <div class="dash-title">${c.name}</div>
      <div class="dash-desc">${c.sub}</div>
      <div class="dash-tag">Open →</div>
    </div>`).join('');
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
  if (id==='sip') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Monthly SIP</button><button class="tab-btn" id="m2" onclick="setM(2)">Lumpsum</button></div>`+fld('a','Investment (₹)',15000,500)+fld('b','Return (%)',12,0.5)+fld('c','Years',10);
  if (id==='gst') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Add GST (+)</button><button class="tab-btn" id="m2" onclick="setM(2)">Remove GST (-)</button></div>`+fld('a','Amount (₹)',50000,100)+`<div class="chips">${[5,12,18,28].map(r=>`<button class="chip ${r===18?'active':''}" onclick="setR(${r},this)">${r}%</button>`).join('')}</div>`;
  if (id==='gold') h = fld('a','Gold Weight (g)',100)+`<div class="in-grp"><div class="chips">${[18,22,24].map(k=>`<button class="chip ${k===22?'active':''}" onclick="setR(${k},this)">${k}K</button>`).join('')}</div></div>`+fld('b','24K Rate / g (₹)',7600,100);
  if (id==='fd') h = fld('a','Deposit (₹)',100000,5000)+fld('b','Interest (%)',7.2,0.1)+fld('c','Years',5);
  if (id==='rd') h = fld('a','Monthly (₹)',5000,500)+fld('b','Interest (%)',6.8,0.1)+fld('c','Years',5);
  if (id==='ppf') h = fld('a','Yearly (₹)',100000,5000)+fld('b','Interest (%)',7.1,0.1)+fld('c','Years',15);
  if (id==='byaj') h = `<div class="tab-bar"><button class="tab-btn active" id="m1" onclick="setM(1)">Simple</button><button class="tab-btn" id="m2" onclick="setM(2)">Compound</button></div>`+fld('a','Principal (₹)',50000,1000)+fld('b','Rate (% yr)',12,0.5)+fld('c','Years',2);
  if (id==='disc') h = fld('a','Price (₹)',2000,50)+fld('b','Discount (%)',20,1);
  if (id==='profit') h = fld('a','Cost Price (₹)',800,10)+fld('b','Selling Price (₹)',1000,10);
  if (id==='pct') h = fld('a','Marks / Value',420,1)+fld('b','Total Value',500,1);
  if (id==='cash') h = [500,200,100,50,20,10].map(n => fld('n'+n, `₹${n} Notes`, 0)).join('');
  document.getElementById('c-inputs').innerHTML = h;
}

function setM(m){ mode=m; document.getElementById('m1').classList.toggle('active',m===1); document.getElementById('m2').classList.toggle('active',m===2); runCalc(); }
function setR(r,el){ rateChip=r; el.parentElement.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); el.classList.add('active'); runCalc(); }

function runCalc() {
  const g = (i) => +(document.getElementById(i)?.value || 0), a=g('a'), b=g('b'), c=g('c');
  let lbl='Result', val='₹0', s1='', s2='';
  if(curCalc==='emi'){ const r=b/1200,n=(c||1)*12,e=r===0?a/n:(a*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1); lbl='Monthly EMI';val=fmt(e);s1='Interest: '+fmt(e*n-a);s2='Total: '+fmt(e*n); }
  else if(curCalc==='sip'){ let inv=0,w=0; if(mode===1){const i=b/1200,n=c*12;inv=a*n;w=i===0?inv:a*((Math.pow(1+i,n)-1)/i)*(1+i);}else{inv=a;w=a*Math.pow(1+b/100,c);} lbl='Expected Wealth';val=fmt(w);s1='Invested: '+fmt(inv);s2='Returns: '+fmt(w-inv); }
  else if(curCalc==='gst'){ const net=mode===1?a:a/(1+rateChip/100),tax=mode===1?a*rateChip/100:a-net; lbl='Total Amount';val=fmt(net+tax);s1='GST: '+fmt(tax);s2='CGST/SGST: '+fmt(tax/2); }
  else if(curCalc==='gold'){ const mv=a*b*(rateChip/24); lbl='Max Loan (75%)';val=fmt(mv*0.75);s1='Value: '+fmt(mv);s2='Purity: '+rateChip+'K'; }
  else if(curCalc==='fd'){ const m=a*Math.pow(1+(b/400),4*c); lbl='Maturity';val=fmt(m);s1='Invested: '+fmt(a);s2='Interest: '+fmt(m-a); }
  else if(curCalc==='rd'){ const n=c*12,r=b/400;let m=0;for(let i=1;i<=n;i++)m+=a*Math.pow(1+r,(n-i+1)/3); lbl='Maturity';val=fmt(m);s1='Deposited: '+fmt(a*n);s2='Interest: '+fmt(m-a*n); }
  else if(curCalc==='ppf'){ const r=b/100,m=r===0?a*c:a*((Math.pow(1+r,c)-1)/r)*(1+r); lbl='PPF Maturity';val=fmt(m);s1='Invested: '+fmt(a*c);s2='Interest: '+fmt(m-a*c); }
  else if(curCalc==='byaj'){ const tot=mode===1?a+(a*b*c/100):a*Math.pow(1+b/100,c); lbl='Total Amount';val=fmt(tot);s1='Principal: '+fmt(a);s2='Byaj: '+fmt(tot-a); }
  else if(curCalc==='disc'){ const sv=a*b/100; lbl='Final Price';val=fmt(a-sv);s1='Save: '+fmt(sv);s2='Off: '+b+'%'; }
  else if(curCalc==='profit'){ const p=b-a,pc=a?((p/a)*100).toFixed(1):0; lbl=p>=0?'Net Profit':'Net Loss';val=fmt(Math.abs(p));s1='Margin: '+pc+'%';s2='Sell: '+fmt(b); }
  else if(curCalc==='pct'){ const p=b?((a/b)*100).toFixed(2):0; lbl='Percentage';val=p+'%';s1='Val: '+a;s2='Total: '+b; }
  else if(curCalc==='cash'){ let tot=0,cnt=0;[500,200,100,50,20,10].forEach(n=>{const q=g('n'+n);tot+=q*n;cnt+=q;}); lbl='Total Cash';val=fmt(tot);s1='Notes: '+cnt;s2='Ready'; }
  document.getElementById('r-lbl').innerText=lbl; document.getElementById('r-val').innerText=val;
  document.getElementById('r-s1').innerText=s1; document.getElementById('r-s2').innerText=s2;
}
