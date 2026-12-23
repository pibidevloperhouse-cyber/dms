/* Extracted faithfully from la.html mosaic, navigation & workspace sections */
export function initMosaicAndWorkspace() {
const data=[['Buy','Acquire verified SMEs & growth businesses.','overview','Access verified SME acquisition opportunities across India’s mid-market, review confidential teasers, and connect directly with sellers.'],['Sell','Exit confidentially to verified buyers.','workspace','Create a confidential no-name listing, reach serious strategic acquirers and PE buyers, and manage due diligence in a secure data room.'],['Investor','Deploy capital into high-growth SMEs.','buyers','Connect with growth-stage SMEs and founders seeking equity, strategic partnerships, or structured capital investments.'],['Fund Raiser','Raise equity, debt or growth capital.','opportunities','Reach angels, PE funds, HNIs and NBFCs actively deploying growth capital into Indian SMEs.'],['Consultant','Advise mandates & close M&A deals.','tracks','Source live M&A and fundraising mandates, represent buyers or sellers, and build your pipeline on a verified deal network.']];
const panel=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fff" stroke="#c6d7eb"/>`;
const lines=(x,y)=>`<path d="M${x} ${y}h70m-70 13h48m-48 13h60" stroke="#b4c6dc" stroke-width="6" stroke-linecap="round"/>`;
const avatar=(x,y)=>`<circle cx="${x}" cy="${y}" r="20" fill="#d5e6ff"/><circle cx="${x}" cy="${y-5}" r="7" fill="#4778c8"/><path d="M${x-12} ${y+11}q12-20 24 0" fill="#4778c8"/>`;
const art=[
  /* 0: Buy — Original buildings with live window animations */
  panel(30,22,190,142)+`<rect x="52" y="42" width="52" height="104" rx="6" fill="#3273d3"/><rect x="114" y="64" width="44" height="82" rx="6" fill="#7aa8ec"/><path d="M66 60h10m14 0h10m-34 20h10m14 0h10m-34 20h10m14 0h10" stroke="#fff" stroke-width="4" stroke-linecap="round" class="svg-rt-windows"/><path d="M126 82h8m12 0h8m-28 18h8m12 0h8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" class="svg-rt-windows svg-rt-delay"/>`,

  /* 1: Sell — Static confidential deal teaser sheet + NDA padlock */
  panel(24,16,232,150)+`<rect x="24" y="16" width="232" height="36" rx="12" fill="#f1f6fd"/><rect x="24" y="40" width="232" height="12" fill="#f1f6fd"/><line x1="24" y1="52" x2="256" y2="52" stroke="#dce7f5" stroke-width="1.5"/><rect x="40" y="27" width="112" height="14" rx="5" fill="#153a70"/><rect x="196" y="26" width="44" height="16" rx="8" fill="#dbeafe"/><path d="M206 34h24" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/><rect x="40" y="64" width="92" height="44" rx="8" fill="#f7faff" stroke="#dce7f5"/><path d="M52 78h44m-44 14h64" stroke="#9db5d4" stroke-width="5" stroke-linecap="round"/><rect x="142" y="64" width="98" height="44" rx="8" fill="#f7faff" stroke="#dce7f5"/><path d="M154 78h50m-50 14h68" stroke="#9db5d4" stroke-width="5" stroke-linecap="round"/><rect x="40" y="120" width="96" height="24" rx="12" fill="#2563eb"/><path d="M62 132h52" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="146" y="120" width="54" height="24" rx="12" fill="#e6effc"/><path d="M158 132h30" stroke="#4778c8" stroke-width="4" stroke-linecap="round"/><circle cx="234" cy="126" r="28" fill="#eaf3ff" stroke="#245cb8" stroke-width="4"/><path d="M224 126v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#153a70" stroke-width="4"/><rect x="218" y="126" width="32" height="22" rx="5" fill="#153a70"/>`,

  /* 2: Investor — Original 3 bars + donut with live bar updates & rotating donut arc */
  panel(30,20,220,150)+`<rect x="48" y="100" width="14" height="40" rx="2" fill="#4778db" class="svg-rt-bar svg-rt-b1"/><rect x="88" y="75" width="14" height="65" rx="2" fill="#4778db" class="svg-rt-bar svg-rt-b2"/><rect x="128" y="50" width="14" height="90" rx="2" fill="#4778db" class="svg-rt-bar svg-rt-b3"/><circle cx="207" cy="78" r="24" fill="none" stroke="#b7c9ef" stroke-width="12"/><circle cx="207" cy="78" r="24" fill="none" stroke="#3564ce" stroke-width="12" stroke-dasharray="45 110" class="svg-rt-donut"/>`,

  /* 3: Fund Raiser — Original growth line with live chart draw & pulsing tip */
  panel(25,25,245,142)+`<path d="M52 130L98 104 142 114 188 66 238 44" stroke="#3674d7" stroke-width="7" fill="none" stroke-linecap="round" class="svg-rt-line"/>`+[[52,130],[98,104],[142,114],[188,66]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#3674d7" stroke="white" stroke-width="3"/>`).join('')+`<circle cx="238" cy="44" r="14" fill="#3674d7" opacity="0.28" class="svg-rt-tip-ring"/><circle cx="238" cy="44" r="8" fill="#3674d7" stroke="white" stroke-width="3"/>`,

  /* 4: Consultant — Original overlapping profile cards with live sync */
  panel(28,40,130,120)+panel(145,15,130,120)+`<path d="M126 78L178 53" stroke="#3273d3" stroke-width="3" stroke-dasharray="5 5" class="svg-rt-sync"/>`+avatar(92,78)+avatar(210,53)+lines(50,115)+lines(168,90)
];
const grid=document.querySelector('#mosaic');if(!grid)return ()=>{};grid.innerHTML='';data.forEach((d,i)=>{if(i===4)grid.insertAdjacentHTML('beforeend','<section class="hero"><div><h2>Sell, Buy or Raise Funds<br />for Indian SMEs</h2><button class="primary" data-open="Find Opportunities">Explore M&amp;A Marketplace</button></div></section>');grid.insertAdjacentHTML('beforeend',`<button class="tile ${d[2]}" data-open="${d[0]}"><h2>${d[0]}</h2><p>${d[1]}</p><span class="arrow">↗</span><svg viewBox="0 0 300 185" aria-hidden="true">${art[i]}</svg></button>`)});
const palettes=[['#7566b6','#dceeff','#12a7cd','#bce5fa','#a99bdc','#d6e6ff','#c7d8f7'],['#c5d7fa','#87b5ed','#e0d8fa','#e5efff','#7797cf','#b7d8ee','#d8c6f1'],['#d4e8ff','#a9c6f5','#7769b5','#b9e5e6','#d6d1f8','#8ab8e9','#e1edfc']];let index=Math.floor(Math.random()*palettes.length);function paint(){document.querySelectorAll('.tile').forEach((t,i)=>{const c=palettes[index][i];t.style.setProperty('--bg',c);const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;t.style.setProperty('--ink',(.299*r+.587*g+.114*b)<140?'#fff':'#10294a')});try{sessionStorage.setItem('palette',index)}catch(e){}}let flipping=false;let round=0;const slots=[...document.querySelectorAll('.tile')];function swapContent(a,b){const html=a.innerHTML,name=a.dataset.open;a.innerHTML=b.innerHTML;a.dataset.open=b.dataset.open;b.innerHTML=html;b.dataset.open=name;}let direction=0; const directions=[["X",90],["Y",-90],["X",-90],["Y",90]]; async function flipPair(a,b){const [axis,angle]=directions[direction++%directions.length]; const turn=(deg)=>`perspective(1000px) rotate${axis}(${deg}deg)`;if(matchMedia('(prefers-reduced-motion: reduce)').matches){swapContent(a,b);return;}const out=[a,b].map(t=>t.animate([{transform:turn(0)},{transform:turn(angle)}],{duration:300,fill:'forwards',easing:'ease-in'}));await Promise.all(out.map(x=>x.finished));swapContent(a,b);[a,b].forEach(t=>{const i=slots.indexOf(t),c=palettes[index][i],n=parseInt(c.slice(1),16);t.style.setProperty('--bg',c);t.style.setProperty('--ink',(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))<140?'#fff':'#10294a')});out.forEach(x=>x.cancel());await Promise.all([a,b].map(t=>t.animate([{transform:turn(-angle)},{transform:turn(0)}],{duration:360,easing:'ease-out'}).finished));}async function next(){if(flipping)return;flipping=true;index=(index+1)%palettes.length;const patterns=[[[0,4],[3,2]],[[0,2],[1,4]],[[1,3],[2,0]]];try{for(const [a,b] of patterns[round++%patterns.length]){await flipPair(slots[a],slots[b]);await new Promise(r=>setTimeout(r,180));}paint();}finally{flipping=false;}}let mosaicDestroyed=false;paint();const mosaicTimer=setInterval(()=>{if(!mosaicDestroyed)next();},5500);const dialog=document.querySelector('#detail');const onDocClick=e=>{if(!e.target.closest('.ws-dots-wrap')){if(typeof wsState!=='undefined'&&wsState.openMenuId){wsState.openMenuId=null;renderWorkspaceSection();}}if(!e.target.closest('.ds-dots-wrap')){if(typeof wsState!=='undefined'&&wsState.openDealDropId){wsState.openDealDropId=null;renderWorkspaceSection();}}const b=e.target.closest('[data-open]');if(!b)return;const name=b.dataset.open;if(name==='My Workspace'||name==='Create Listing'){const wsEl=document.getElementById('workspaceSection');if(wsEl&&wsEl.scrollIntoView)wsEl.scrollIntoView({behavior:'smooth',block:'start'});if(name==='Create Listing'&&typeof openWsCreateModal==='function')openWsCreateModal();return;}if(name==='Find Opportunities'){const gbEl=document.getElementById('global-buyers');if(gbEl&&gbEl.scrollIntoView)gbEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}document.querySelector('#dt').textContent=name;document.querySelector('#dd').textContent=data.find(d=>d[0]===name)?.[3]||'Create a confidential business listing to connect with verified buyers and investors.';dialog.showModal()};
  document.addEventListener('click',onDocClick);
  document.querySelectorAll('.close,.close2').forEach(b=>b.onclick=()=>dialog.close());

const buttons=[...document.querySelectorAll('.dms-marketing-root > header nav [data-role]')],section=document.getElementById('global-buyers'),label=section?.querySelector('.gd-label');buttons.forEach(button=>button.addEventListener('click',()=>{buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.getElementById('bc-role').textContent=button.dataset.role.replace(/s$/,'').toUpperCase()+' PROFILE';if(label)label.textContent='⌖  Find '+button.dataset.role;section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}));

function closeFindSubModal() {
      document.getElementById("fbSubModalBackdrop").classList.remove("is-open");
      const bodyEl = document.getElementById("fbSubModalBody");
      if (bodyEl) bodyEl.classList.remove("is-vdr-wide");
    }
    /* ==================== NEXT-LEVEL MY WORKSPACE DATA & LOGIC ==================== */
    const wsProjects = [
      {
        id: "ws-testing",
        name: "testing project",
        currentDeals: 2,
        status: "approved",
        setupStatus: "Active",
        storageLabel: "0 KB / 50 GB",
        storagePct: 0,
        ndaStatus: "signed",
        createdAt: "Oct 14, 2026",
        valuation: "$6.5M",
        ebitda: "28%",
        recurring: "88%",
        deals: [
          { id: "d-test-1", name: "Test User Deal", plan: "Pro Deal Vault (50 GB)", status: "active", storage: "0 KB" },
          { id: "d-test-2", name: "Naga raj Deal", plan: "Pro Deal Vault (50 GB)", status: "active", storage: "0 KB" }
        ],
        trash: [],
        permissions: [
          { dealName: "Test User Deal", buyer: "Vishwa Raj Group", view: true, download: true, ndaRequired: true },
          { dealName: "Naga raj Deal", buyer: "Naga Raj Capital", view: true, download: false, ndaRequired: true }
        ],
        proposals: [
          { firm: "banu mathi's Firm", deal: "Test User Deal", note: "Requested audited FY25–26 SaaS cohort breakdowns.", status: "Pending" }
        ],
        folders: [
          { name: "01. Financial Statements (P&L)", files: "4 PDFs", locked: false },
          { name: "02. Corporate Cap Table", files: "2 PDFs", locked: false },
          { name: "03. Customer Contracts", files: "6 PDFs", locked: false }
        ],
        qa: [
          { firm: "banu mathi's Firm", q: "Are FY25–26 SaaS cohort renewals audited?", status: "Answered" },
          { firm: "Apex Capital Partners", q: "Any concentration over 15% of ARR?", status: "Pending" }
        ],
        bids: [
          { firm: "banu mathi's Firm", amount: "$6,800,000", type: "Majority Cash", state: "Shortlisted" }
        ]
      },
      {
        id: "ws-vdr",
        name: "VDR Sell",
        currentDeals: 3,
        status: "approved",
        setupStatus: "Active",
        storageLabel: "420 MB / 50 GB",
        storagePct: 14,
        ndaStatus: "signed",
        createdAt: "Oct 14, 2026",
        valuation: "$10.0M",
        ebitda: "34%",
        recurring: "92%",
        deals: [
          { id: "d-vdr-1", name: "Banu Mathi Vault", plan: "Pro Deal Vault (50 GB)", status: "active", storage: "180 MB" },
          { id: "d-vdr-2", name: "Apex Capital Vault", plan: "Pro Deal Vault (50 GB)", status: "active", storage: "145 MB" },
          { id: "d-vdr-3", name: "Strategic M&A Room", plan: "Pro Deal Vault (50 GB)", status: "pending", storage: "95 MB" }
        ],
        trash: [],
        permissions: [
          { dealName: "Banu Mathi Vault", buyer: "banu mathi's Firm", view: true, download: true, ndaRequired: true },
          { dealName: "Apex Capital Vault", buyer: "Apex Capital Partners", view: true, download: false, ndaRequired: true }
        ],
        proposals: [
          { firm: "bhanu mathi's Firm", deal: "Banu Mathi Vault", note: "Formal teaser unlock & Phase-1 due diligence request.", status: "Approved" }
        ],
        folders: [
          { name: "01. Audited Financials & ARR Cohort", files: "7 Docs", locked: false },
          { name: "02. SOC 2 & Security Architecture", files: "3 Docs", locked: false },
          { name: "03. Enterprise SLA Agreements", files: "9 Docs", locked: false }
        ],
        qa: [
          { firm: "bhanu mathi's Firm", q: "Share hosting cost split across India & APAC.", status: "Answered" }
        ],
        bids: [
          { firm: "Apex Capital Partners", amount: "$10,500,000", type: "All-Cash Acquisition", state: "Reviewing" },
          { firm: "banu mathi's Firm", amount: "$11,200,000", type: "Strategic Merger", state: "Leading Bid" }
        ]
      },
      {
        id: "ws-horizon",
        name: "Project Horizon",
        currentDeals: 1,
        status: "pending",
        setupStatus: "Preparation",
        storageLabel: "115 MB / 50 GB",
        storagePct: 6,
        ndaStatus: "required",
        createdAt: "Oct 10, 2026",
        valuation: "$42.0M",
        ebitda: "29%",
        recurring: "95%",
        deals: [
          { id: "d-hor-1", name: "Meridian Equity Vault", plan: "Pro Deal Vault (50 GB)", status: "pending", storage: "115 MB" }
        ],
        trash: [],
        permissions: [
          { dealName: "Meridian Equity Vault", buyer: "Meridian Growth Equity", view: false, download: false, ndaRequired: true }
        ],
        proposals: [
          { firm: "Meridian Growth Equity", deal: "Meridian Equity Vault", note: "NDA executed pending seller counter-signature.", status: "Pending" }
        ],
        folders: [
          { name: "01. Confidential Information Memo", files: "2 PDFs", locked: true },
          { name: "02. 3-Year Historical P&L", files: "5 Sheets", locked: true }
        ],
        qa: [
          { firm: "Meridian Growth Equity", q: "Awaiting digital NDA clearance to access CIM.", status: "Locked" }
        ],
        bids: [
          { firm: "Meridian Growth Equity", amount: "Pending NDA", type: "IOI Stage", state: "NDA Gate" }
        ]
      },
      {
        id: "ws-alpha",
        name: "Project Alpha",
        currentDeals: 0,
        status: "rejected",
        setupStatus: "Inactive",
        storageLabel: "0 KB / 50 GB",
        storagePct: 0,
        ndaStatus: "required",
        createdAt: "Sep 28, 2026",
        valuation: "$8.5M",
        ebitda: "22%",
        recurring: "78%",
        deals: [],
        trash: [
          { id: "d-alp-1", name: "Horizon Archived Room", plan: "Pro Deal Vault (50 GB)", status: "trash", storage: "0 KB" }
        ],
        permissions: [],
        proposals: [],
        folders: [
          { name: "01. Diagnostic Clinic Network Overview", files: "3 PDFs", locked: true }
        ],
        qa: [
          { firm: "Horizon Strategic", q: "Mandate mismatch on minority stake threshold.", status: "Closed" }
        ],
        bids: []
      }
    ];

    const wsState = {
      role: "seller",
      filter: "All",
      selectedId: "ws-vdr",
      view: "workspace",
      dealTab: "deals",
      inspTab: "folders",
      openMenuId: null,
      openDealDropId: null,
      dealPermSearch: "",
      dealPropSearch: "",
      activeVaultId: null,
      vaultToolIdx: 0
    };

    function setWsRole(role) {
      wsState.role = role;
      wsState.openMenuId = null;
      wsState.openDealDropId = null;
      renderWorkspaceSection();
    }
    function setWsFilter(filter) {
      wsState.filter = filter;
      wsState.openMenuId = null;
      renderWorkspaceSection();
    }
    function selectWsProject(id) {
      wsState.selectedId = id;
      wsState.openMenuId = null;
      renderWorkspaceSection();
    }
    function openWsDealSetup(id) {
      wsState.selectedId = id;
      wsState.view = "deal_setup";
      wsState.dealTab = "deals";
      wsState.activeVaultId = null;
      wsState.vaultToolIdx = 0;
      wsState.openMenuId = null;
      wsState.openDealDropId = null;
      renderWorkspaceSection();
    }
    function backToWorkspaceView() {
      wsState.view = "workspace";
      wsState.activeVaultId = null;
      wsState.vaultToolIdx = 0;
      wsState.openDealDropId = null;
      wsState.openMenuId = null;
      renderWorkspaceSection();
    }
    function closeInlineVdrRoom() {
      wsState.activeVaultId = null;
      wsState.vaultToolIdx = 0;
      renderWorkspaceSection();
    }
    function setWsDealTab(tab) {
      wsState.dealTab = tab;
      wsState.activeVaultId = null;
      wsState.openDealDropId = null;
      renderWorkspaceSection();
    }
    function updateWsProjectSetupStatus(val) {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p) return;
      p.setupStatus = val;
      p.status = val === "Active" ? "approved" : val === "Preparation" ? "pending" : "rejected";
      renderWorkspaceSection();
    }
    function toggleWsDealMenu(e, dealId) {
      e.stopPropagation();
      wsState.openDealDropId = wsState.openDealDropId === dealId ? null : dealId;
      renderWorkspaceSection();
    }
    function moveWsDealToTrash(e, dealId) {
      e.stopPropagation();
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p) return;
      const idx = p.deals.findIndex(d => d.id === dealId);
      if (idx !== -1) {
        const [removed] = p.deals.splice(idx, 1);
        removed.prevStatus = removed.status;
        removed.status = "trash";
        p.trash.unshift(removed);
        p.currentDeals = p.deals.length;
      }
      wsState.openDealDropId = null;
      renderWorkspaceSection();
    }
    function restoreWsDeal(dealId) {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p) return;
      const idx = p.trash.findIndex(d => d.id === dealId);
      if (idx !== -1) {
        const [item] = p.trash.splice(idx, 1);
        item.status = item.prevStatus || "active";
        p.deals.push(item);
        p.currentDeals = p.deals.length;
      }
      renderWorkspaceSection();
    }
    function createNewDealVault() {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p) return;
      const num = p.deals.length + 1;
      const newDeal = {
        id: "d-" + Date.now(),
        name: "Deal Room Vault " + num,
        plan: "Pro Deal Vault (50 GB)",
        status: "active",
        storage: "0 KB"
      };
      p.deals.push(newDeal);
      p.currentDeals = p.deals.length;
      p.permissions.push({ dealName: newDeal.name, buyer: "Pending Buyer Invite", view: true, download: false, ndaRequired: true });
      renderWorkspaceSection();
    }
    function toggleWsPerm(idx, field) {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p || !p.permissions[idx]) return;
      p.permissions[idx][field] = !p.permissions[idx][field];
      renderWorkspaceSection();
    }
    function updateWsProposalStatus(idx, nextStatus) {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p || !p.proposals[idx]) return;
      p.proposals[idx].status = nextStatus;
      renderWorkspaceSection();
    }
    function setWsDealPermSearch(val) {
      wsState.dealPermSearch = val || "";
      renderWorkspaceSection();
    }
    function setWsDealPropSearch(val) {
      wsState.dealPropSearch = val || "";
      renderWorkspaceSection();
    }
    const VDR_MODULES = [
      {
        key: "documents",
        label: "Documents",
        title: "Documents & Folders",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
        items: (p, d) => [
          { t: "Upload Files", d: `Pick PDFs, Excel sheets, or docs from your device and drop them into ${d.name}.` },
          { t: "Create & Organize Folders", d: `Group files neatly into numbered sections (${p.folders.map(f => f.name).join(", ")}).` },
          { t: "Rename or Move", d: "Edit folder titles or move documents to another folder anytime." },
          { t: "Preview & Download", d: "Click any file to view it inside the browser or download if permission is enabled." }
        ]
      },
      {
        key: "users",
        label: "Users & Groups",
        title: "Users & Access Groups",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        items: (p) => [
          { t: "Invite Buyers & Advisors", d: "Add buyers, legal counsel, or auditors to the deal room by email." },
          { t: "Create Access Groups", d: `Separate teams cleanly (${(p.permissions && p.permissions.length) ? p.permissions.map(r => r.buyer).join(", ") : "Buyer Group, Legal Team"}).` },
          { t: "View & Download Rules", d: "Control who can only read documents online versus who can download copies." },
          { t: "Revoke Access", d: "Turn off access for any user or group immediately if they exit the deal." }
        ]
      },
      {
        key: "workflow",
        label: "Deal Workflow",
        title: "Deal Workflow & Stages",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="18" rx="1.5"/><rect x="15" y="4" width="6" height="4" rx="1"/><rect x="15" y="10" width="6" height="4" rx="1"/><rect x="15" y="16" width="6" height="4" rx="1"/><path d="M10 7h5M10 12h5M10 18h5"/></svg>`,
        items: (p) => [
          { t: "Teaser Review", d: "Show only summary highlights to new buyers before full documents are shared." },
          { t: "NDA Gate Check", d: `Current gate: ${p.ndaStatus === "signed" ? "NDA Verified" : "NDA Required"} — full files unlock only after signing.` },
          { t: "Diligence Checklist", d: `Track all ${p.folders.length} VDR sections so sellers and buyers know what is ready.` },
          { t: "Move to Bidding", d: "Advance approved buyers into the next stage to submit LOI offers." }
        ]
      },
      {
        key: "redaction",
        label: "Redaction",
        title: "Document Redaction",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
        items: (p, d) => [
          { t: "Select Sensitive Info", d: `Highlight bank numbers, IDs, or private client names inside ${d.name} PDFs.` },
          { t: "Mask with Black Box", d: "Hide selected text permanently before buyers can view the document." },
          { t: "Keep Original Safe", d: "Your unedited master file stays private and visible only to sellers." },
          { t: "Publish Clean Copy", d: "Save the redacted version straight into the deal folder for buyers." }
        ]
      },
      {
        key: "qa",
        label: "Q&A",
        title: "Buyer Q&A",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        items: (p) => [
          { t: "Ask a Question", d: `Buyers select a file or folder and post questions (${p.qa.length} active threads in ${p.name}).` },
          { t: "Assign Team Owner", d: "Route each question to finance or legal members to prepare the reply." },
          { t: "Approve & Publish", d: "Review draft answers first and send clear verified replies back to buyers." },
          { t: "Search Q&A Log", d: "All questions and answers stay saved with date and time for reference." }
        ]
      },
      {
        key: "security",
        label: "Security & Audits",
        title: "Security & Audit Logs",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
        items: (p) => [
          { t: "Auto Watermark", d: "Stamp the viewer's email address and timestamp across every document page." },
          { t: "NDA Protection", d: `Status: ${p.ndaStatus === "signed" ? "Verified" : "Required"} — unauthorized users cannot open any shared link.` },
          { t: "View & Download Logs", d: "Track who opened each file, how long they viewed it, and any downloads." },
          { t: "Block Print & Copy", d: "Restrict printing, copying text, or external forwarding on confidential files." }
        ]
      },
      {
        key: "bidding",
        label: "Bidding & LOI",
        title: "Bidding & LOI Offers",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m14 13-7.5 7.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L11 10"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/></svg>`,
        items: (p) => [
          { t: "Submit Bid / LOI", d: `Buyers send formal price offers and deal terms (${p.bids.length} offers in ${p.name}).` },
          { t: "Compare All Offers", d: "Review valuation, cash terms, and closing timelines side by side." },
          { t: "Upload Term Sheet", d: "Share draft agreements or counter-proposals directly in the bidding tab." },
          { t: "Shortlist Top Buyer", d: "Select the leading bidder to move forward into final deal closing." }
        ]
      },
      {
        key: "settings",
        label: "Vault Settings",
        title: "Vault Settings",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        items: (p, d) => [
          { t: "Storage Space (50 GB)", d: `Track your Pro Deal Vault space (${d.storage || "0 KB"} used out of 50 GB).` },
          { t: "Deal Status Control", d: `Switch ${p.name} between Active, Preparation, or Inactive anytime (${p.setupStatus || "Active"}).` },
          { t: "Default Security", d: "Set watermark, NDA, and download rules once for every new folder." },
          { t: "Export Archive", d: "Download a full backup of all uploaded deal files after closing." }
        ]
      }
    ];

    function setVdrModalTool(idx) {
      wsState.vaultToolIdx = Math.max(0, Math.min(VDR_MODULES.length - 1, idx));
      renderWorkspaceSection();
    }

    function openDealVaultPreview(dealId, toolIdx) {
      const p = wsProjects.find(x => x.id === wsState.selectedId);
      if (!p) return;
      const d = p.deals.find(x => x.id === dealId) || p.trash.find(x => x.id === dealId);
      if (!d) return;
      wsState.view = "deal_setup";
      wsState.activeVaultId = dealId;
      wsState.vaultToolIdx = typeof toolIdx === "number" ? toolIdx : 0;
      wsState.openDealDropId = null;
      renderWorkspaceSection();
    }
    function setWsInspectorTab(tab) {
      wsState.inspTab = tab;
      renderWorkspaceSection();
    }
    function toggleWsMenu(e, id) {
      e.stopPropagation();
      wsState.openMenuId = wsState.openMenuId === id ? null : id;
      renderWorkspaceSection();
    }
    function deleteWsProject(e, id) {
      e.stopPropagation();
      const idx = wsProjects.findIndex(p => p.id === id);
      if (idx !== -1) wsProjects.splice(idx, 1);
      if (wsState.selectedId === id && wsProjects.length) wsState.selectedId = wsProjects[0].id;
      wsState.openMenuId = null;
      renderWorkspaceSection();
    }
    function signWsNda(id) {
      const p = wsProjects.find(x => x.id === id);
      if (!p) return;
      p.ndaStatus = "signed";
      p.status = "approved";
      p.folders.forEach(f => { f.locked = false; });
      renderWorkspaceSection();
    }
    function openWsCreateModal() {
      const bodyEl = document.getElementById("fbSubModalBody");
      bodyEl.classList.remove("is-vdr-wide");
      bodyEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
          <div>
            <div style="font-size:10px;font-weight:700;color:#008f70;text-transform:uppercase;letter-spacing:0.08em;">My Workspace</div>
            <h3 style="margin:3px 0 0;font-size:20px;font-weight:800;color:#111827;">Create New Project</h3>
          </div>
          <button type="button" onclick="closeFindSubModal()" style="padding:6px 11px;border-radius:8px;background:#f1f5f9;font-weight:700;color:#475569;">&times;</button>
        </div>
        <form onsubmit="submitWsProject(event)" style="padding-top:16px;display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">Project Codename</label>
            <input id="wsNewName" required type="text" placeholder="e.g. Project Orion" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">Asking Valuation</label>
              <input id="wsNewVal" required type="text" value="$14.5M" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">EBITDA Margin</label>
              <input id="wsNewEbitda" required type="text" value="31%" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:8px;">
            <button type="button" onclick="closeFindSubModal()" style="padding:10px 18px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;font-weight:700;color:#475569;">Cancel</button>
            <button type="submit" style="padding:10px 20px;border-radius:10px;background:#008f70;color:#fff;font-weight:700;">Create Project</button>
          </div>
        </form>`;
      document.getElementById("fbSubModalBackdrop").classList.add("is-open");
    }
    function submitWsProject(e) {
      e.preventDefault();
      const name = document.getElementById("wsNewName").value.trim() || "Project Nova";
      const val = document.getElementById("wsNewVal").value.trim() || "$14.5M";
      const ebitda = document.getElementById("wsNewEbitda").value.trim() || "31%";
      const newProj = {
        id: "ws-" + Date.now(),
        name,
        currentDeals: 1,
        status: "approved",
        setupStatus: "Active",
        storageLabel: "0 KB / 50 GB",
        storagePct: 0,
        ndaStatus: "signed",
        createdAt: "Oct 16, 2026",
        valuation: val,
        ebitda,
        recurring: "90%",
        deals: [
          { id: "d-new-" + Date.now(), name: name + " Vault", plan: "Pro Deal Vault (50 GB)", status: "active", storage: "0 KB" }
        ],
        trash: [],
        permissions: [
          { dealName: name + " Vault", buyer: "Default Deal Team", view: true, download: true, ndaRequired: true }
        ],
        proposals: [],
        folders: [
          { name: "01. Financial Model & P&L", files: "2 PDFs", locked: false },
          { name: "02. Balance Sheet Pack", files: "1 PDF", locked: false }
        ],
        qa: [{ firm: "Project Admin", q: "Initial VDR folder structure ready for buyer invites.", status: "Active" }],
        bids: []
      };
      wsProjects.unshift(newProj);
      wsState.selectedId = newProj.id;
      wsState.filter = "All";
      closeFindSubModal();
      renderWorkspaceSection();
    }

    function renderFourStepGuide(items) {
      return `
        <div class="vdr-explain-card" style="padding:28px 32px;border-radius:14px;">
          <div style="display:flex;flex-direction:column;gap:18px;">
            ${items.map((item, li, arr) => `
              <div style="display:flex;align-items:flex-start;gap:16px;${li < arr.length - 1 ? "padding-bottom:16px;border-bottom:1px solid #f1f5f9;" : ""}">
                <span style="width:28px;height:28px;border-radius:999px;background:#e6fbf2;color:#008f70;font-size:13.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">${li + 1}</span>
                <div>
                  <div style="font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:16.5px;font-weight:700;color:#0f172a;margin-bottom:4px;">${item.t}</div>
                  <div style="font-size:15px;font-weight:400;color:#334155;line-height:1.55;">${item.d}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    function renderSculptedFrame(notchLabel, innerHtml) {
      return `
        <div class="ds-shell">
          <div class="ds-top-notch" aria-hidden="true">
            <svg class="ds-notch-curve-l" viewBox="0 0 20 20" fill="none"><path d="M20 0H0C11 0 14 20 20 20V0Z" fill="#10294a"/></svg>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>${notchLabel}</span>
            <svg class="ds-notch-curve-r" viewBox="0 0 20 20" fill="none"><path d="M0 0H20C9 0 6 20 0 20V0Z" fill="#10294a"/></svg>
          </div>
          <div class="ds-inner-frame">
            ${innerHtml}
          </div>
        </div>
      `;
    }

    function renderWsDealSetup(p) {
      const container = document.getElementById("wsDealSetupView");
      if (!container || !p) return;
      const isSeller = wsState.role === "seller";

      if (wsState.activeVaultId) {
        const activeDeal = (p.deals || []).find(x => x.id === wsState.activeVaultId) || (p.trash || []).find(x => x.id === wsState.activeVaultId);
        if (activeDeal) {
          const idx = wsState.vaultToolIdx || 0;
          const mod = VDR_MODULES[idx] || VDR_MODULES[0];
          container.innerHTML = renderSculptedFrame(activeDeal.name, `
            <div class="vdr-shell">
              <nav class="vdr-rail" aria-label="Data Room Tools">
                <button type="button" onclick="closeInlineVdrRoom()" class="vdr-back-deals">
                  <span>&larr;</span>
                  <span>Back to Deals</span>
                </button>
                <div class="vdr-vault-badge">
                  <div style="font-size:10px;font-weight:700;color:#008f70;text-transform:uppercase;letter-spacing:0.06em;">${p.name}</div>
                  <div style="font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:14.5px;font-weight:700;color:#0f172a;margin-top:2px;">${activeDeal.name}</div>
                  <div style="font-size:11px;color:#64748b;margin-top:2px;">${activeDeal.plan}</div>
                </div>
                ${VDR_MODULES.map((m, i) => `
                  <button type="button" onclick="setVdrModalTool(${i})" class="vdr-rail-btn ${i === idx ? "active" : ""}">
                    ${m.icon}
                    <span>${m.label}</span>
                  </button>
                `).join("")}
              </nav>

              <div class="vdr-main">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;flex-wrap:wrap;">
                  <div>
                    <div style="font-size:12.5px;font-weight:600;color:#64748b;">${p.name} / ${activeDeal.name} / <strong style="color:#0b6e86;">${mod.label}</strong></div>
                    <h3 style="margin:4px 0 0;font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:24px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">${mod.title}</h3>
                  </div>
                  <button type="button" onclick="backToWorkspaceView()" class="ds-back-btn">
                    <span class="ds-back-circle">&times;</span>
                    <span>Close Deal Setup</span>
                  </button>
                </div>

                ${renderFourStepGuide(mod.items(p, activeDeal))}
              </div>
            </div>
          `);
          return;
        }
      }

      const pendingProps = (p.proposals || []).filter(x => x.status === "Pending").length;
      const trashCount = (p.trash || []).length;

      let bodyHtml = "";
      if (wsState.dealTab === "deals") {
        const cards = (p.deals || []).map(d => {
          const dropOpen = wsState.openDealDropId === d.id;
          return `
            <div class="ds-deal-card" onclick="openDealVaultPreview('${d.id}')">
              <div class="ds-deal-card-top">
                <span class="ds-deal-status ${d.status === "pending" ? "pending" : "active"}">${d.status}</span>
                ${isSeller ? `
                  <div class="ds-dots-wrap" style="position:relative;">
                    <button type="button" class="ws-dots-btn" onclick="toggleWsDealMenu(event, '${d.id}')" title="Vault Options">&#8942;</button>
                    ${dropOpen ? `
                      <div class="ws-dots-menu">
                        <button type="button" class="ws-dots-item" onclick="event.stopPropagation(); openDealVaultPreview('${d.id}');">Inspect Folders</button>
                        <button type="button" class="ws-dots-item danger" onclick="moveWsDealToTrash(event, '${d.id}')">Delete</button>
                      </div>
                    ` : ""}
                  </div>
                ` : ""}
              </div>
              <div class="ds-deal-shield">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <h4 class="ds-deal-name">${d.name}</h4>
              <p class="ds-deal-plan">${d.plan}</p>
            </div>
          `;
        }).join("");

        bodyHtml = `
          <div class="ds-deals-grid">
            ${cards}
            ${isSeller ? `
              <button type="button" class="ds-deal-card ds-deal-add" onclick="createNewDealVault()">
                <span style="width:38px;height:38px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;display:inline-flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;">+</span>
                <span style="font-size:13px;font-weight:700;">New Deal Vault</span>
              </button>
            ` : ""}
          </div>
          ${(!p.deals || !p.deals.length) ? `<div style="margin-top:16px;font-size:13px;color:#64748b;text-align:center;">No active deals found. Restore from Trash or add a new vault.</div>` : ""}
        `;
      } else if (wsState.dealTab === "permissions") {
        const buyersText = (p.permissions && p.permissions.length)
          ? p.permissions.map(r => `${r.dealName} (${r.buyer})`).join(", ")
          : `deals inside ${p.name}`;
        bodyHtml = renderFourStepGuide([
          { t: "Control View Access", d: `Choose which buyers or groups can open ${buyersText}.` },
          { t: "Allow or Block Downloads", d: "Turn file download ON or OFF per deal vault so confidential PDFs stay view-only." },
          { t: "Require Digital NDA", d: "Keep sensitive financial and legal folders locked until the buyer signs the NDA." },
          { t: "Update Access Anytime", d: "Change view, download, or NDA rules for any counterparty with one click." }
        ]);
      } else if (wsState.dealTab === "proposals") {
        const propText = (p.proposals && p.proposals.length)
          ? p.proposals.map(pr => `${pr.firm} (${pr.status})`).join(", ")
          : `interested buyers for ${p.name}`;
        bodyHtml = renderFourStepGuide([
          { t: "Receive Buyer Requests", d: `See incoming NDA clearances and deal access requests from ${propText}.` },
          { t: "Read Request Notes", d: "Check each buyer's message and company details before granting vault entry." },
          { t: "Approve or Decline", d: "Click Approve to unlock folders for a qualified buyer or Decline mismatched requests." },
          { t: "Track Pending Requests", d: `The red badge (${pendingProps}) shows how many buyer proposals are waiting for your review.` }
        ]);
      } else if (wsState.dealTab === "bidding") {
        const bidText = (p.bids && p.bids.length)
          ? p.bids.map(b => `${b.firm} — ${b.amount} (${b.state})`).join("; ")
          : `offers submitted for ${p.name}`;
        bodyHtml = renderFourStepGuide([
          { t: "Receive Formal Bids", d: `Review incoming IOIs and LOIs (${bidText}).` },
          { t: "Compare Valuation & Terms", d: `Measure every offer against your ${p.valuation} asking target and ${p.ebitda} EBITDA profile.` },
          { t: "Check Bid Status", d: "Track whether each bidder is under Reviewing, Shortlisted, NDA Gate, or Leading Bid." },
          { t: "Select Top Bidder", d: "Advance the winning bidder into final term sheet negotiation and deal closing." }
        ]);
      } else {
        bodyHtml = `
          <div class="ds-sub-toolbar">
            <div>
              <h4 style="margin:0;font-size:16px;font-weight:800;color:#111827;">Trash</h4>
              <div style="font-size:12px;color:#64748b;margin-top:2px;">Restore deleted deal vaults back to active setup</div>
            </div>
          </div>
          ${(p.trash || []).length ? `
            <div class="ds-deals-grid">
              ${p.trash.map(t => `
                <div class="ds-deal-card" style="cursor:default;">
                  <div class="ds-deal-card-top">
                    <span class="ds-deal-status trash">deleted</span>
                  </div>
                  <div class="ds-deal-shield" style="color:#94a3b8;">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                  </div>
                  <h4 class="ds-deal-name">${t.name}</h4>
                  <p class="ds-deal-plan">${t.plan}</p>
                  <button type="button" onclick="restoreWsDeal('${t.id}')" style="margin-top:12px;padding:7px 14px;border-radius:8px;background:#008f70;color:#fff;font-size:12px;font-weight:700;">Restore Vault</button>
                </div>
              `).join("")}
            </div>
          ` : `<div style="padding:48px;text-align:center;color:#94a3b8;font-size:14px;">Trash is empty.</div>`}
        `;
      }

      container.innerHTML = renderSculptedFrame("Deals", `
          <aside class="ds-sidebar">
            <div>
              <h3 class="ds-side-title">${isSeller ? "Deal Setup" : "Deal View"}</h3>
              <div class="ds-nav-list">
                <button type="button" onclick="setWsDealTab('deals')" class="ds-nav-btn ${wsState.dealTab === "deals" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    <span>Deals</span>
                  </span>
                </button>
                <button type="button" onclick="setWsDealTab('permissions')" class="ds-nav-btn ${wsState.dealTab === "permissions" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                    <span>Deal Permissions</span>
                  </span>
                </button>
                <button type="button" onclick="setWsDealTab('proposals')" class="ds-nav-btn ${wsState.dealTab === "proposals" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    <span>Deal Proposal</span>
                  </span>
                  ${pendingProps > 0 ? `<span class="ds-count-pill" style="background:#ef4444;color:#fff;">${pendingProps}</span>` : ""}
                </button>
                <button type="button" onclick="setWsDealTab('bidding')" class="ds-nav-btn ${wsState.dealTab === "bidding" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                    <span>Bidding Details</span>
                  </span>
                </button>
              </div>
            </div>

            <div class="ds-nav-list" style="padding-top:16px;border-top:1px solid #f1f5f9;">
              <button type="button" onclick="setWsDealTab('trash')" class="ds-nav-btn ${wsState.dealTab === "trash" ? "active" : ""}">
                <span class="ds-nav-left">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                  <span>Trash</span>
                </span>
                ${trashCount > 0 ? `<span class="ds-count-pill" style="background:#f1f5f9;color:#475569;">${trashCount}</span>` : ""}
              </button>
              <button type="button" onclick="backToWorkspaceView()" class="ds-nav-btn danger">
                <span class="ds-nav-left">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  <span>Logout</span>
                </span>
              </button>
            </div>
          </aside>

          <div class="ds-main">
            <div class="ds-topbar">
              <button id="wsBackToWorkspaceBtn" type="button" onclick="backToWorkspaceView()" class="ds-back-btn">
                <span class="ds-back-circle">&times;</span>
                <span>Close Deal Setup</span>
              </button>
            </div>

            <div class="ds-card">
              <div class="ds-card-head">
                <div class="ds-title-group">
                  <h3 id="dsProjectTitle" class="ds-proj-title">${p.name}</h3>
                  <span class="ds-badge-green">${isSeller ? "Deal Setup" : "Deal View"}</span>
                </div>

                <div class="ds-head-controls">
                  <select class="ds-status-select" onchange="updateWsProjectSetupStatus(this.value)">
                    <option value="Active" ${p.setupStatus === "Active" ? "selected" : ""}>Active</option>
                    <option value="Preparation" ${p.setupStatus === "Preparation" ? "selected" : ""}>Preparation</option>
                    <option value="Inactive" ${p.setupStatus === "Inactive" ? "selected" : ""}>Inactive</option>
                  </select>

                  <div class="ds-storage-box">
                    <span style="width:32px;height:32px;border-radius:999px;background:#f4f7f9;color:#008f70;display:inline-flex;align-items:center;justify-content:center;">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    </span>
                    <div>
                      <div style="display:flex;justify-content:space-between;gap:14px;font-size:11px;font-weight:700;color:#64748b;">
                        <span>${p.storageLabel || "0 KB / 50 GB"}</span>
                        <span>${p.storagePct || 0}%</span>
                      </div>
                      <div class="ds-storage-track">
                        <div class="ds-storage-fill" style="width:${p.storagePct || 0}%;"></div>
                      </div>
                    </div>
                  </div>

                  <button type="button" onclick="setWsDealTab('permissions')" class="ds-cog-btn" title="Deal Permissions">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  </button>
                </div>
              </div>

              ${bodyHtml}
            </div>
          </div>
      `);
    }

    function renderWorkspaceSection() {
      const wsView = document.getElementById("wsWorkspaceView");
      const dsView = document.getElementById("wsDealSetupView");
      const isDealSetup = wsState.view === "deal_setup";
      if (wsView) wsView.style.display = "block";
      if (dsView) dsView.style.display = isDealSetup ? "block" : "none";

      const isSeller = wsState.role === "seller";
      const orgTitle = document.getElementById("wsOrgTitle");
      if (orgTitle) orgTitle.textContent = "Workspace";
      const createBtn = document.getElementById("wsCreateBtn");
      if (createBtn) createBtn.style.display = isSeller ? "inline-flex" : "none";

      const tabs = ["All", "Approved", "Pending", "Rejected", "NDA Required"];
      const getMatches = (p, tab) => {
        if (tab === "Approved") return p.status === "approved";
        if (tab === "Pending") return p.status === "pending";
        if (tab === "Rejected") return p.status === "rejected";
        if (tab === "NDA Required") return p.ndaStatus === "required";
        return true;
      };

      document.getElementById("wsFilterTabs").innerHTML = tabs.map(tab => {
        const cnt = wsProjects.filter(p => getMatches(p, tab)).length;
        return `<button type="button" onclick="setWsFilter('${tab}')" class="ws-tab ${wsState.filter === tab ? "active" : ""}">${tab} <span style="opacity:0.65;font-size:11px;">(${cnt})</span></button>`;
      }).join("");

      const filtered = wsProjects.filter(p => getMatches(p, wsState.filter));
      if (filtered.length && !filtered.some(p => p.id === wsState.selectedId)) {
        wsState.selectedId = filtered[0].id;
      }

      document.getElementById("wsCardsGrid").innerHTML = filtered.length
        ? filtered.map(p => {
            const selected = isDealSetup && wsState.selectedId === p.id;
            const statusCls = p.status === "approved"
              ? "ws-status-active"
              : p.status === "pending"
                ? "ws-status-pending"
                : p.status === "rejected"
                  ? "ws-status-rejected"
                  : "ws-status-nda";
            const statusLabel = p.status === "approved" ? "Active" : p.status.charAt(0).toUpperCase() + p.status.slice(1);
            const showMenu = wsState.openMenuId === p.id;

            return `
              <div onclick="openWsDealSetup('${p.id}')" class="ws-card ${selected ? "selected" : ""}">
                <div>
                  <div class="ws-card-head">
                    <div class="ws-shield-box">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <span class="ws-status-pill ${statusCls}">&bull; ${statusLabel}</span>
                      ${isSeller ? `
                        <div class="ws-dots-wrap" style="position:relative;">
                          <button type="button" class="ws-dots-btn" onclick="toggleWsMenu(event, '${p.id}')" title="Project Options">&#8942;</button>
                          ${showMenu ? `
                            <div class="ws-dots-menu">
                              <button type="button" class="ws-dots-item" onclick="event.stopPropagation(); openWsDealSetup('${p.id}');">Open Deal Setup</button>
                              <button type="button" class="ws-dots-item danger" onclick="deleteWsProject(event, '${p.id}')">Delete Project</button>
                            </div>
                          ` : ""}
                        </div>
                      ` : ""}
                    </div>
                  </div>
                  <h3 class="ws-card-title">${p.name}</h3>
                </div>

                <div class="ws-card-foot">
                  <div>
                    <span class="ws-card-meta-lbl">Deals</span>
                    <span class="ws-card-meta-val">${p.currentDeals}</span>
                  </div>
                  <div>
                    <span class="ws-card-meta-lbl">Created</span>
                    <span class="ws-card-meta-val" style="color:#475569;">${p.createdAt}</span>
                  </div>
                </div>

                <button type="button" onclick="event.stopPropagation(); ${selected ? "backToWorkspaceView()" : `openWsDealSetup('${p.id}')`};" class="ws-card-btn ${selected ? "is-open" : ""}">
                  <span>${selected ? "Viewing Below" : "Open Deal Setup"}</span>
                  <span class="ws-card-btn-arrow">${selected ? "&darr;" : "&rarr;"}</span>
                </button>
              </div>`;
          }).join("")
        : `<div style="grid-column:1/-1;padding:36px;text-align:center;background:#ffffff;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b;font-size:13.5px;">No projects match the "${wsState.filter}" tab.</div>`;

      const activeProj = wsProjects.find(p => p.id === wsState.selectedId) || filtered[0] || wsProjects[0];
      if (!activeProj) {
        if (isDealSetup && dsView) dsView.innerHTML = "";
        return;
      }
      if (isDealSetup) {
        renderWsDealSetup(activeProj);
      }
    }

    document.querySelectorAll('.close,.close2').forEach((b) => (b.onclick = () => dialog.close()));
    const onDocKeydown = (e) => { if (e.key === 'Escape') closeFindSubModal(); };
  document.addEventListener('keydown', onDocKeydown);
    renderWorkspaceSection();

  window.closeFindSubModal = closeFindSubModal;
  window.setWsRole = setWsRole;
  window.setWsFilter = setWsFilter;
  window.selectWsProject = selectWsProject;
  window.openWsDealSetup = openWsDealSetup;
  window.backToWorkspaceView = backToWorkspaceView;
  window.closeInlineVdrRoom = closeInlineVdrRoom;
  window.setWsDealTab = setWsDealTab;
  window.updateWsProjectSetupStatus = updateWsProjectSetupStatus;
  window.toggleWsDealMenu = toggleWsDealMenu;
  window.moveWsDealToTrash = moveWsDealToTrash;
  window.restoreWsDeal = restoreWsDeal;
  window.createNewDealVault = createNewDealVault;
  window.toggleWsPerm = toggleWsPerm;
  window.updateWsProposalStatus = updateWsProposalStatus;
  window.setWsDealPermSearch = setWsDealPermSearch;
  window.setWsDealPropSearch = setWsDealPropSearch;
  window.setVdrModalTool = setVdrModalTool;
  window.openDealVaultPreview = openDealVaultPreview;
  window.setWsInspectorTab = setWsInspectorTab;
  window.toggleWsMenu = toggleWsMenu;
  window.deleteWsProject = deleteWsProject;
  window.signWsNda = signWsNda;
  window.openWsCreateModal = openWsCreateModal;
  window.submitWsProject = submitWsProject;
  window.wsState = wsState;
  window.renderWorkspaceSection = renderWorkspaceSection;

  return () => {
    mosaicDestroyed = true;
    clearInterval(mosaicTimer);
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('keydown', onDocKeydown);
    try { delete window.closeFindSubModal; } catch (_) {}
    try { delete window.setWsRole; } catch (_) {}
    try { delete window.setWsFilter; } catch (_) {}
    try { delete window.selectWsProject; } catch (_) {}
    try { delete window.openWsDealSetup; } catch (_) {}
    try { delete window.backToWorkspaceView; } catch (_) {}
    try { delete window.closeInlineVdrRoom; } catch (_) {}
    try { delete window.setWsDealTab; } catch (_) {}
    try { delete window.updateWsProjectSetupStatus; } catch (_) {}
    try { delete window.toggleWsDealMenu; } catch (_) {}
    try { delete window.moveWsDealToTrash; } catch (_) {}
    try { delete window.restoreWsDeal; } catch (_) {}
    try { delete window.createNewDealVault; } catch (_) {}
    try { delete window.toggleWsPerm; } catch (_) {}
    try { delete window.updateWsProposalStatus; } catch (_) {}
    try { delete window.setWsDealPermSearch; } catch (_) {}
    try { delete window.setWsDealPropSearch; } catch (_) {}
    try { delete window.setVdrModalTool; } catch (_) {}
    try { delete window.openDealVaultPreview; } catch (_) {}
    try { delete window.setWsInspectorTab; } catch (_) {}
    try { delete window.toggleWsMenu; } catch (_) {}
    try { delete window.deleteWsProject; } catch (_) {}
    try { delete window.signWsNda; } catch (_) {}
    try { delete window.openWsCreateModal; } catch (_) {}
    try { delete window.submitWsProject; } catch (_) {}
    try { delete window.wsState; } catch (_) {}
    try { delete window.renderWorkspaceSection; } catch (_) {}
  };
}
