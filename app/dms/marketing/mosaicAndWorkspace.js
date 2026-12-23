/* Extracted cleanly with 4-role auto-scrolling hero video showcase */
export function initMosaicAndWorkspace() {
const data=[
  {
    id:'Buy',
    role:'buy',
    title:'Buy',
    shortLabel:'Buy',
    badge:'01 / 04 · Buyer',
    video:'/videos/buyer.mp4',
    poster:'/images/hero-role-buy.jpg',
    heroHeadHtml:'Acquire Verified<br /><em>SMEs in India</em>',
    heroSub:'Browse owner-verified businesses across 40+ industries — no brokers, no cold calls.',
    cta:'Open Buy Workspace',
    navCta:'Explore Deals',
    desc:'Explore owner-verified SME businesses across 40+ sectors. No brokers, no cold calls.',
    dockFields:[
      {label:'Verified Mandates',value:'42+ Live SMEs'},
      {label:'Industries',value:'40+ Indian Sectors'},
      {label:'Confidentiality',value:'NDA Gated VDR'}
    ]
  },
  {
    id:'Sell',
    role:'sell',
    title:'Sell',
    shortLabel:'Sell',
    badge:'02 / 04 · Seller',
    video:'/videos/seller.mp4',
    poster:'/images/hero-role-sell.jpg',
    heroHeadHtml:'Confidential<br /><em>Business Exits</em>',
    heroSub:'Connect privately with vetted strategic buyers and family offices while keeping company identity shielded.',
    cta:'Open Sell Workspace',
    navCta:'Explore Exits',
    desc:'Reach vetted strategic buyers and family offices across India and overseas privately.',
    dockFields:[
      {label:'Listing Mode',value:'Anonymous Teaser'},
      {label:'Buyer Network',value:'Strategic & Family Offices'},
      {label:'Access Control',value:'Owner-Approved Reveal'}
    ]
  },
  {
    id:'Investor',
    role:'investor',
    title:'Investor',
    shortLabel:'Investor',
    badge:'03 / 04 · Investor',
    video:'/videos/inv.mp4',
    poster:'/images/hero-role-investor.jpg',
    heroHeadHtml:'Pre-Screened<br /><em>Growth Equity</em>',
    heroSub:'Access vetted Indian SMEs raising ₹1–100 Cr across 40+ sectors with direct owner EOIs.',
    cta:'Open Investor Workspace',
    navCta:'Explore Pipeline',
    desc:'Discover pre-screened SMEs raising ₹1–100 Cr in growth equity, minority stakes and debt.',
    dockFields:[
      {label:'Ticket Range',value:'₹1 – ₹100 Cr Deals'},
      {label:'Deal Pipeline',value:'40+ Screened Sectors'},
      {label:'EOI Access',value:'3 Free + 1 Monthly'}
    ]
  },
  {
    id:'Fund Raiser',
    role:'fundraiser',
    title:'Fund Raiser',
    shortLabel:'Fund Raiser',
    badge:'04 / 04 · Fund Raiser',
    video:'/videos/fun.mp4',
    poster:'/images/hero-role-fundraiser.jpg',
    heroHeadHtml:'Raise Capital<br /><em>Equity &amp; Debt</em>',
    heroSub:'Create an anonymised fund-raiser profile and connect directly with PE, VC funds, HNIs, and lenders.',
    cta:'Open Fund Raiser',
    navCta:'Start Fundraising',
    desc:'Build an anonymised profile to connect with PE, VC funds, family offices, HNIs and lenders.',
    dockFields:[
      {label:'Instruments',value:'Equity & Growth Debt'},
      {label:'Capital Partners',value:'PE, VC, HNIs & Lenders'},
      {label:'Registration',value:'Free · 3 Starter EOIs'}
    ]
  }
];

const grid=document.querySelector('#mosaic');if(!grid)return ()=>{};
let activeRoleIdx=0;

grid.innerHTML=`
  <div class="hero-frame-shell" id="hero-frame-shell">
    <div class="hero-notched-stage">
      <!-- 4 Preloaded Role Videos Crossfading Smoothly -->
      <div class="hero-video-stack" aria-hidden="true">
        ${data.map((d,i)=>`
          <video
            class="hero-role-video ${i===0?'is-active':''}"
            data-hero-video="${i}"
            src="${d.video}"
            poster="${d.poster}"
            muted
            playsinline
            preload="${i===0?'auto':'none'}"
            fetchpriority="${i===0?'high':'low'}"
            ${i===0?'autoplay':''}
          ></video>
        `).join('')}
        <div class="hero-video-scrim"></div>
      </div>

      <!-- Top-Center Role Quick Links -->
      <nav class="hero-top-tabs" id="hero-top-tabs" aria-label="Featured video roles">
        ${data.map((d,i)=>`
          <button
            type="button"
            class="hero-top-tab ${i===0?'is-active':''}"
            data-hero-role-idx="${i}"
          >${d.shortLabel}</button>
        `).join('')}
      </nav>

      <!-- Centered Hero Copy + Pill CTA -->
      <div class="hero-center-copy" id="hero-center-copy">
        <h1 id="hero-center-title">${data[0].heroHeadHtml}</h1>
        <p id="hero-center-sub">${data[0].heroSub}</p>
        <button type="button" class="hero-center-cta" id="hd-ws-cta" data-open-ws="${data[0].role}">
          <span id="hd-ws-cta-text">${data[0].cta}</span>
          <span class="hero-center-cta-circle" aria-hidden="true">→</span>
        </button>
      </div>

      <!-- Bottom-Left Signature Sloped White Dock -->
      <div class="hero-dock-wrap">
        <div class="hero-dock-bar">
          <svg class="hero-fillet hero-dock-top-fillet" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M 0 0 A 24 24 0 0 0 24 24 L 0 24 Z" fill="#ffffff" />
          </svg>

          <div class="hero-dock-fields" id="hero-dock-fields">
            ${data[0].dockFields.map(f=>`
              <div class="hero-dock-field">
                <span class="hero-dock-label">${f.label}</span>
                <strong class="hero-dock-val">${f.value}</strong>
              </div>
            `).join('')}
          </div>

          <div class="hero-dock-actions">
            <button type="button" class="hero-dock-circle" id="hero-prev-btn" aria-label="Previous role video">←</button>
            <button type="button" class="hero-dock-circle" id="hero-next-btn" aria-label="Next role video">→</button>
          </div>

          <svg class="hero-dock-slope" viewBox="0 0 78 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 0 0 C 20 0 26 8 36 28 L 54 68 C 63 86 68 100 78 100 L 0 100 Z" fill="#ffffff" />
          </svg>
        </div>
      </div>
    </div>
  </div>
`;

let mosaicDestroyed=false;
let mosaicTimer=null;
let switchFadeTimer=null;

const setHeroRole=(idx)=>{
  const nextIdx=((idx%data.length)+data.length)%data.length;
  if(nextIdx===activeRoleIdx)return;
  activeRoleIdx=nextIdx;
  const item=data[nextIdx];

  document.querySelectorAll('[data-hero-role-idx]').forEach((btn)=>{
    const active=Number(btn.dataset.heroRoleIdx)===nextIdx;
    btn.classList.toggle('is-active',active);
    if(btn.getAttribute('role')==='tab'){
      btn.setAttribute('aria-selected',String(active));
    }
  });

  document.querySelectorAll('[data-hero-video]').forEach((vid)=>{
    const isTarget=Number(vid.dataset.heroVideo)===nextIdx;
    vid.classList.toggle('is-active',isTarget);
    if(isTarget){
      try{
        if(vid.preload==='none')vid.preload='auto';
        if(vid.currentTime>0.5)vid.currentTime=0;
        const p=vid.play();
        if(p&&typeof p.catch==='function')p.catch(()=>{});
      }catch(_){}
    }
  });

  const copyEl=document.getElementById('hero-center-copy');
  const fieldsEl=document.getElementById('hero-dock-fields');
  if(copyEl)copyEl.classList.add('is-switching');
  if(fieldsEl)fieldsEl.classList.add('is-switching');

  if(switchFadeTimer)clearTimeout(switchFadeTimer);
  switchFadeTimer=setTimeout(()=>{
    const titleEl=document.getElementById('hero-center-title');
    const subEl=document.getElementById('hero-center-sub');
    const ctaTextEl=document.getElementById('hd-ws-cta-text');
    const wsBtn=document.getElementById('hd-ws-cta');

    if(titleEl)titleEl.innerHTML=item.heroHeadHtml;
    if(subEl)subEl.textContent=item.heroSub;
    if(ctaTextEl)ctaTextEl.textContent=item.cta;
    if(wsBtn)wsBtn.dataset.openWs=item.role;
    if(fieldsEl){
      fieldsEl.innerHTML=item.dockFields.map(f=>`
        <div class="hero-dock-field">
          <span class="hero-dock-label">${f.label}</span>
          <strong class="hero-dock-val">${f.value}</strong>
        </div>
      `).join('');
    }
    if(copyEl)copyEl.classList.remove('is-switching');
    if(fieldsEl)fieldsEl.classList.remove('is-switching');
  },180);
};

const restartAutoScroll=()=>{
  if(mosaicTimer)clearInterval(mosaicTimer);
  mosaicTimer=setInterval(()=>{
    if(!mosaicDestroyed){
      setHeroRole(activeRoleIdx+1);
    }
  },6500);
};
restartAutoScroll();

const heroVideos=document.querySelectorAll('[data-hero-video]');
heroVideos.forEach((vid)=>{
  const idx=Number(vid.dataset.heroVideo);
  if(idx===0){
    const warmRest=()=>{
      heroVideos.forEach((other)=>{
        if(Number(other.dataset.heroVideo)!==0 && other.preload==='none'){
          other.preload='metadata';
        }
      });
    };
    vid.addEventListener('canplay',warmRest,{once:true});
    try{
      const p=vid.play();
      if(p&&typeof p.catch==='function')p.catch(()=>{});
    }catch(_){}
  }
  vid.addEventListener('ended',()=>{
    if(mosaicDestroyed)return;
    if(Number(vid.dataset.heroVideo)===activeRoleIdx){
      setHeroRole(activeRoleIdx+1);
      restartAutoScroll();
    }
  });
});

const onRoleBtnClick=(e)=>{
  const btn=e.target.closest('[data-hero-role-idx]');
  if(!btn)return;
  setHeroRole(Number(btn.dataset.heroRoleIdx)||0);
  restartAutoScroll();
};
const roleBoxBar=document.getElementById('hero-role-boxes');
if(roleBoxBar)roleBoxBar.addEventListener('click',onRoleBtnClick);
const topTabsBar=document.getElementById('hero-top-tabs');
if(topTabsBar)topTabsBar.addEventListener('click',onRoleBtnClick);

const heroPrevBtn=document.getElementById('hero-prev-btn');
if(heroPrevBtn){
  heroPrevBtn.addEventListener('click',()=>{
    setHeroRole(activeRoleIdx-1);
    restartAutoScroll();
  });
}
const heroNextBtn=document.getElementById('hero-next-btn');
if(heroNextBtn){
  heroNextBtn.addEventListener('click',()=>{
    setHeroRole(activeRoleIdx+1);
    restartAutoScroll();
  });
}

const wsCtaHero=document.getElementById('hd-ws-cta');
if(wsCtaHero){
  wsCtaHero.addEventListener('click',()=>{
    const targetRole=wsCtaHero.dataset.openWs;
    if(typeof setWsRole==='function'&&targetRole)setWsRole(targetRole);
    const wsEl=document.getElementById('workspaceSection');
    if(wsEl&&wsEl.scrollIntoView)wsEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  });
}

const firstVid=grid.querySelector('.hero-role-video.is-active');
if(firstVid&&typeof firstVid.play==='function'){
  firstVid.muted=true;
  firstVid.play().catch(()=>{});
}

const stopMotionCanvas=()=>{
  if(switchFadeTimer)clearTimeout(switchFadeTimer);
};
const dialog=document.querySelector('#detail');const onDocClick=e=>{if(!e.target.closest('.ws-dots-wrap')){if(typeof wsState!=='undefined'&&wsState.openMenuId){wsState.openMenuId=null;renderWorkspaceSection();}}if(!e.target.closest('.ds-dots-wrap')){if(typeof wsState!=='undefined'&&wsState.openDealDropId){wsState.openDealDropId=null;renderWorkspaceSection();}}const b=e.target.closest('[data-open]');if(!b)return;const name=b.dataset.open;if(name==='My Workspace'||name==='Create Listing'){const wsEl=document.getElementById('workspaceSection');if(wsEl&&wsEl.scrollIntoView)wsEl.scrollIntoView({behavior:'smooth',block:'start'});if(name==='Create Listing'&&typeof openWsCreateModal==='function')openWsCreateModal();return;}if(name==='Find Opportunities'){const gbEl=document.getElementById('global-buyers');if(gbEl&&gbEl.scrollIntoView)gbEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}const matched=data.find(d=>d.id===name);document.querySelector('#dt').textContent=name;document.querySelector('#dd').textContent=matched?.desc||'Create a confidential business listing to connect with verified buyers and investors.';const wsBtn=document.getElementById('detailWsBtn');const roleMap={Buy:'buy',Sell:'sell',Investor:'investor','Fund Raiser':'fundraiser',Consultant:'consultant'};if(wsBtn){const mappedRole=roleMap[name];if(mappedRole){wsBtn.style.display='inline-flex';wsBtn.textContent=`Open ${name} Workspace →`;wsBtn.onclick=()=>{dialog.close();setWsRole(mappedRole);const wsEl=document.getElementById('workspaceSection');if(wsEl&&wsEl.scrollIntoView)wsEl.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});};}else{wsBtn.style.display='none';}}dialog.showModal()};
  document.addEventListener('click',onDocClick);
  document.querySelectorAll('.close,.close2').forEach(b=>b.onclick=()=>dialog.close());

const buttons=[...document.querySelectorAll('.dms-marketing-root > header nav [data-role]')],section=document.getElementById('global-buyers'),label=section?.querySelector('.gd-label');buttons.forEach(button=>button.addEventListener('click',()=>{buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const bcRole=document.getElementById('bc-role');if(bcRole)bcRole.textContent=button.dataset.role.replace(/s$/,'').toUpperCase()+' PROFILE';if(label)label.textContent='⌖  Find '+button.dataset.role;section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}));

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

    const ROLE_KEYS = ["buy", "sell", "investor", "fundraiser", "consultant"];
    const ROLE_CONFIGS = {
      buy: {
        label: "Buy",
        subtitle: "Track your acquisition pipeline, sign NDAs, inspect target VDRs, and submit LOI bids.",
        createLabel: "+ New Acquisition Mandate",
        canManage: false,
        sidebarTitle: "Acquisition Room",
        badgeLabel: "Buyer View",
        openBtnText: "Open Acquisition Room",
        closeBtnText: "Close Acquisition Room",
        dealTabLabels: {
          deals: "Target Vaults",
          permissions: "My Access",
          proposals: "My EOI Status",
          bidding: "My Bids & LOIs",
        },
        modalTitle: "Create Acquisition Mandate",
        modalFieldLabel: "Target Codename / Mandate",
        modalFieldPlaceholder: "e.g. Precision Manufacturing Target",
        modalMeta1Label: "Budget Range",
        modalMeta1Default: "₹25–60 Cr",
        modalMeta2Label: "Target EBITDA",
        modalMeta2Default: "22%",
        modalSubmitText: "Add Mandate",
      },
      sell: {
        label: "",
        createLabel: "+ Create Project",
        canManage: true,
        sidebarTitle: "Deal Setup",
        badgeLabel: "Deal Setup",
        openBtnText: "Open Deal Setup",
        closeBtnText: "Close Deal Setup",
        dealTabLabels: {
          deals: "Deals",
          permissions: "Deal Permissions",
          proposals: "Deal Proposal",
          bidding: "Bidding Details",
        },
        modalTitle: "Create Sell-Side Project",
        modalFieldLabel: "Project Codename",
        modalFieldPlaceholder: "e.g. Project Orion",
        modalMeta1Label: "Asking Valuation",
        modalMeta1Default: "₹45 Cr",
        modalMeta2Label: "EBITDA Margin",
        modalMeta2Default: "31%",
        modalSubmitText: "Create Project",
      },
      investor: {
        label: "Investor",
        subtitle: "Evaluate vetted SME investment rounds, inspect financials under NDA, and issue term sheets.",
        createLabel: "+ Add Investment Thesis",
        canManage: false,
        sidebarTitle: "Investment Room",
        badgeLabel: "Investor View",
        openBtnText: "Open Investment Room",
        closeBtnText: "Close Investment Room",
        dealTabLabels: {
          deals: "Data Rooms",
          permissions: "Access Rights",
          proposals: "EOI & NDA Gate",
          bidding: "Term Sheets",
        },
        modalTitle: "Add Investment Thesis",
        modalFieldLabel: "Opportunity / Thesis Name",
        modalFieldPlaceholder: "e.g. B2B SaaS Growth Equity",
        modalMeta1Label: "Ticket Size",
        modalMeta1Default: "₹10–30 Cr",
        modalMeta2Label: "Target IRR",
        modalMeta2Default: "26%",
        modalSubmitText: "Save Thesis",
      },
      fundraiser: {
        label: "Fund Raiser",
        subtitle: "Run confidential equity or debt fundraises, approve investor access, and track commitments.",
        createLabel: "+ Create Fundraise Round",
        canManage: true,
        sidebarTitle: "Fundraise Setup",
        badgeLabel: "Issuer Setup",
        openBtnText: "Open Fundraise Setup",
        closeBtnText: "Close Fundraise Setup",
        dealTabLabels: {
          deals: "Investor Vaults",
          permissions: "Investor Access",
          proposals: "Investor EOIs",
          bidding: "Term Sheets",
        },
        modalTitle: "Create Fundraise Round",
        modalFieldLabel: "Round Name",
        modalFieldPlaceholder: "e.g. Series A Growth Capital",
        modalMeta1Label: "Capital Target",
        modalMeta1Default: "₹35 Cr",
        modalMeta2Label: "Revenue Growth",
        modalMeta2Default: "48% YoY",
        modalSubmitText: "Launch Round",
      },
      consultant: {
        label: "Consultant",
        subtitle: "Manage client M&A and fundraise mandates, coordinate diligence, and shortlist top counterparties.",
        createLabel: "+ Create Client Mandate",
        canManage: true,
        sidebarTitle: "Mandate Desk",
        badgeLabel: "Advisor Desk",
        openBtnText: "Open Mandate Desk",
        closeBtnText: "Close Mandate Desk",
        dealTabLabels: {
          deals: "Client Vaults",
          permissions: "Access Matrix",
          proposals: "Counterparty EOIs",
          bidding: "Valuation & Bids",
        },
        modalTitle: "Create Client Mandate",
        modalFieldLabel: "Client Mandate Name",
        modalFieldPlaceholder: "e.g. Mandate — Healthcare Chain",
        modalMeta1Label: "Mandate Value",
        modalMeta1Default: "₹75 Cr",
        modalMeta2Label: "Advisory Scope",
        modalMeta2Default: "Sell-Side M&A",
        modalSubmitText: "Create Mandate",
      },
    };

    const wsProjectsByRole = {
      sell: wsProjects,
      buy: [
        {
          id: "buy-gear",
          name: "Precision Gear Mfg Target",
          currentDeals: 2,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "310 MB / 50 GB",
          storagePct: 11,
          ndaStatus: "signed",
          createdAt: "Oct 15, 2026",
          valuation: "₹48 Cr",
          ebitda: "24%",
          recurring: "76%",
          deals: [
            { id: "d-buy-1", name: "Financial & Tax Diligence", plan: "Buyer VDR Access", status: "active", storage: "190 MB" },
            { id: "d-buy-2", name: "Plant & Machinery Audit", plan: "Buyer VDR Access", status: "active", storage: "120 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Financial & Tax Diligence", buyer: "My Acquisition Team", view: true, download: true, ndaRequired: true },
            { dealName: "Plant & Machinery Audit", buyer: "External Legal Counsel", view: true, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Seller Board (NDA Approved)", deal: "Financial & Tax Diligence", note: "EOI accepted. Full Phase-1 financial VDR unlocked.", status: "Approved" }
          ],
          folders: [
            { name: "01. Audited FY23–26 Financials", files: "6 PDFs", locked: false },
            { name: "02. OEM Customer Contracts", files: "4 PDFs", locked: false }
          ],
          qa: [
            { firm: "My Deal Team", q: "Confirm CNC machine utilization across Shift A & B.", status: "Answered" }
          ],
          bids: [
            { firm: "My Submitted LOI", amount: "₹46.5 Cr", type: "80% Cash / 20% Holdback", state: "Under Seller Review" }
          ]
        },
        {
          id: "buy-ivf",
          name: "North India IVF Network",
          currentDeals: 1,
          status: "pending",
          setupStatus: "Preparation",
          storageLabel: "85 MB / 50 GB",
          storagePct: 4,
          ndaStatus: "required",
          createdAt: "Oct 12, 2026",
          valuation: "₹75 Cr",
          ebitda: "32%",
          recurring: "84%",
          deals: [
            { id: "d-buy-3", name: "Clinical Operations Vault", plan: "NDA-Gated Vault", status: "pending", storage: "85 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Clinical Operations Vault", buyer: "My Acquisition Team", view: false, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Healthcare Seller Advisor", deal: "Clinical Operations Vault", note: "Sign digital NDA to unlock centre-level unit economics.", status: "Pending" }
          ],
          folders: [
            { name: "01. 8+ Centre Unit Economics", files: "3 Sheets", locked: true },
            { name: "02. Regulatory & Clinical Licenses", files: "5 PDFs", locked: true }
          ],
          qa: [
            { firm: "Seller Desk", q: "NDA signature required before opening Q&A thread.", status: "Locked" }
          ],
          bids: [
            { firm: "Indicative IOI", amount: "Pending NDA", type: "Majority Buyout", state: "NDA Gate" }
          ]
        },
        {
          id: "buy-pack",
          name: "Export Packaging Co.",
          currentDeals: 2,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "240 MB / 50 GB",
          storagePct: 8,
          ndaStatus: "signed",
          createdAt: "Oct 09, 2026",
          valuation: "₹105 Cr",
          ebitda: "27%",
          recurring: "89%",
          deals: [
            { id: "d-buy-4", name: "Export Revenue & FX Vault", plan: "Buyer VDR Access", status: "active", storage: "140 MB" },
            { id: "d-buy-5", name: "ESG & Compliance Pack", plan: "Buyer VDR Access", status: "active", storage: "100 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Export Revenue & FX Vault", buyer: "My Acquisition Team", view: true, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Packaging Promoter Group", deal: "Export Revenue & FX Vault", note: "Management call scheduled after diligence review.", status: "Approved" }
          ],
          folders: [
            { name: "01. Export Buyer Concentration", files: "4 PDFs", locked: false },
            { name: "02. Working Capital Schedule", files: "2 Sheets", locked: false }
          ],
          qa: [
            { firm: "My Deal Team", q: "Share EU vs US export margin split.", status: "Answered" }
          ],
          bids: [
            { firm: "My Submitted LOI", amount: "₹102 Cr", type: "All-Cash Acquisition", state: "Shortlisted" }
          ]
        },
        {
          id: "buy-pass",
          name: "Legacy Logistics Target",
          currentDeals: 0,
          status: "rejected",
          setupStatus: "Inactive",
          storageLabel: "0 KB / 50 GB",
          storagePct: 0,
          ndaStatus: "required",
          createdAt: "Sep 24, 2026",
          valuation: "₹18 Cr",
          ebitda: "14%",
          recurring: "62%",
          deals: [],
          trash: [],
          permissions: [],
          proposals: [],
          folders: [{ name: "01. Fleet Asset Register", files: "2 PDFs", locked: true }],
          qa: [{ firm: "Mandate Note", q: "Passed due to fleet capex requirement.", status: "Closed" }],
          bids: []
        }
      ],
      investor: [
        {
          id: "inv-saas",
          name: "FinOps SaaS Series B",
          currentDeals: 2,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "360 MB / 50 GB",
          storagePct: 12,
          ndaStatus: "signed",
          createdAt: "Oct 14, 2026",
          valuation: "₹140 Cr Pre",
          ebitda: "19%",
          recurring: "94%",
          deals: [
            { id: "d-inv-1", name: "ARR Cohorts & Unit Metrics", plan: "Investor VDR", status: "active", storage: "210 MB" },
            { id: "d-inv-2", name: "Cap Table & SHA Draft", plan: "Investor VDR", status: "active", storage: "150 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "ARR Cohorts & Unit Metrics", buyer: "Investment Committee", view: true, download: true, ndaRequired: true }
          ],
          proposals: [
            { firm: "Founder Team", deal: "ARR Cohorts & Unit Metrics", note: "Approved for Series B lead investor diligence.", status: "Approved" }
          ],
          folders: [
            { name: "01. Cohort Retention & NRR", files: "5 Sheets", locked: false },
            { name: "02. Enterprise Pipeline & Contracts", files: "8 PDFs", locked: false }
          ],
          qa: [
            { firm: "IC Partner", q: "Net dollar retention across mid-market accounts?", status: "Answered" }
          ],
          bids: [
            { firm: "Draft Term Sheet", amount: "₹28 Cr", type: "20% Primary Equity", state: "IC Review" }
          ]
        },
        {
          id: "inv-ev",
          name: "EV Battery Pack SME",
          currentDeals: 1,
          status: "pending",
          setupStatus: "Preparation",
          storageLabel: "90 MB / 50 GB",
          storagePct: 5,
          ndaStatus: "required",
          createdAt: "Oct 11, 2026",
          valuation: "₹65 Cr",
          ebitda: "21%",
          recurring: "82%",
          deals: [
            { id: "d-inv-3", name: "Growth Equity Data Room", plan: "NDA-Gated Vault", status: "pending", storage: "90 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Growth Equity Data Room", buyer: "Investment Committee", view: false, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "EV Promoter Desk", deal: "Growth Equity Data Room", note: "Execute NDA to inspect IP patents and OEM purchase orders.", status: "Pending" }
          ],
          folders: [
            { name: "01. OEM Order Book (FY27)", files: "3 PDFs", locked: true }
          ],
          qa: [{ firm: "Founder Desk", q: "Awaiting NDA execution.", status: "Locked" }],
          bids: [{ firm: "Indicative Term Sheet", amount: "Pending NDA", type: "Structured Equity", state: "NDA Gate" }]
        },
        {
          id: "inv-d2c",
          name: "Ayurveda D2C Growth Co.",
          currentDeals: 2,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "195 MB / 50 GB",
          storagePct: 7,
          ndaStatus: "signed",
          createdAt: "Oct 05, 2026",
          valuation: "₹55 Cr",
          ebitda: "23%",
          recurring: "74%",
          deals: [
            { id: "d-inv-4", name: "Channel Mix & Margin Vault", plan: "Investor VDR", status: "active", storage: "195 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Channel Mix & Margin Vault", buyer: "Investment Committee", view: true, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Consumer Growth Co.", deal: "Channel Mix & Margin Vault", note: "Full marketplace & offline distribution metrics unlocked.", status: "Approved" }
          ],
          folders: [
            { name: "01. Marketplace ROAS & CAC", files: "4 Sheets", locked: false }
          ],
          qa: [{ firm: "Analyst", q: "Share repeat purchase cohort for Q2.", status: "Answered" }],
          bids: [{ firm: "Submitted Term Sheet", amount: "₹15 Cr", type: "Convertible + Primary", state: "Leading Offer" }]
        },
        {
          id: "inv-declined",
          name: "Retail Chain Mezzanine",
          currentDeals: 0,
          status: "rejected",
          setupStatus: "Inactive",
          storageLabel: "0 KB / 50 GB",
          storagePct: 0,
          ndaStatus: "required",
          createdAt: "Sep 22, 2026",
          valuation: "₹30 Cr",
          ebitda: "16%",
          recurring: "68%",
          deals: [],
          trash: [],
          permissions: [],
          proposals: [],
          folders: [{ name: "01. Store Lease Schedule", files: "2 PDFs", locked: true }],
          qa: [{ firm: "IC Note", q: "Outside sector mandate.", status: "Closed" }],
          bids: []
        }
      ],
      fundraiser: [
        {
          id: "fr-series-a",
          name: "Series A Growth Capital",
          currentDeals: 3,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "410 MB / 50 GB",
          storagePct: 14,
          ndaStatus: "signed",
          createdAt: "Oct 15, 2026",
          valuation: "₹35 Cr Raise",
          ebitda: "26%",
          recurring: "91%",
          deals: [
            { id: "d-fr-1", name: "PE & Growth Fund Vault", plan: "Pro Fundraise Vault", status: "active", storage: "180 MB" },
            { id: "d-fr-2", name: "Family Office & HNI Vault", plan: "Pro Fundraise Vault", status: "active", storage: "135 MB" },
            { id: "d-fr-3", name: "NBFC Working Capital Pack", plan: "Pro Fundraise Vault", status: "pending", storage: "95 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "PE & Growth Fund Vault", buyer: "Bharat Growth Partners", view: true, download: true, ndaRequired: true },
            { dealName: "Family Office & HNI Vault", buyer: "Mehta Family Office", view: true, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Bharat Growth Partners", deal: "PE & Growth Fund Vault", note: "Requested FY26 unit economics & MIS pack.", status: "Approved" },
            { firm: "Vertex NBFC Credit", deal: "NBFC Working Capital Pack", note: "Awaiting NDA approval for debt facility terms.", status: "Pending" }
          ],
          folders: [
            { name: "01. Investor Pitch & 5-Year Model", files: "4 Docs", locked: false },
            { name: "02. Audited Financials & GST Returns", files: "6 Docs", locked: false }
          ],
          qa: [
            { firm: "Bharat Growth Partners", q: "Confirm use of proceeds for Tier-2 expansion.", status: "Answered" }
          ],
          bids: [
            { firm: "Bharat Growth Partners", amount: "₹22 Cr", type: "Lead Equity Commitment", state: "Leading Term Sheet" },
            { firm: "Mehta Family Office", amount: "₹13 Cr", type: "Co-Invest Equity", state: "Reviewing" }
          ]
        },
        {
          id: "fr-debt",
          name: "Working Capital Debt Line",
          currentDeals: 1,
          status: "pending",
          setupStatus: "Preparation",
          storageLabel: "110 MB / 50 GB",
          storagePct: 5,
          ndaStatus: "required",
          createdAt: "Oct 10, 2026",
          valuation: "₹18 Cr Debt",
          ebitda: "24%",
          recurring: "85%",
          deals: [
            { id: "d-fr-4", name: "NBFC & Credit Fund Room", plan: "Pro Fundraise Vault", status: "pending", storage: "110 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "NBFC & Credit Fund Room", buyer: "Apex Credit NBFC", view: false, download: false, ndaRequired: true }
          ],
          proposals: [
            { firm: "Apex Credit NBFC", deal: "NBFC & Credit Fund Room", note: "Submitted EOI for structured venture debt.", status: "Pending" }
          ],
          folders: [
            { name: "01. AR/AP Aging & Bank Statements", files: "5 PDFs", locked: true }
          ],
          qa: [{ firm: "Apex Credit NBFC", q: "Pending NDA clearance to view bank statements.", status: "Locked" }],
          bids: [{ firm: "Apex Credit NBFC", amount: "₹18 Cr @ 13.5%", type: "Secured NCD", state: "NDA Gate" }]
        },
        {
          id: "fr-bridge",
          name: "Pre-Series B Bridge",
          currentDeals: 2,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "160 MB / 50 GB",
          storagePct: 6,
          ndaStatus: "signed",
          createdAt: "Oct 03, 2026",
          valuation: "₹12 Cr Bridge",
          ebitda: "29%",
          recurring: "93%",
          deals: [
            { id: "d-fr-5", name: "Existing Investor Bridge", plan: "Pro Fundraise Vault", status: "active", storage: "160 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Existing Investor Bridge", buyer: "Seed Syndicate Angels", view: true, download: true, ndaRequired: true }
          ],
          proposals: [
            { firm: "Seed Syndicate Angels", deal: "Existing Investor Bridge", note: "Pro-rata allocation confirmed.", status: "Approved" }
          ],
          folders: [{ name: "01. Bridge SAFE & Cap Table", files: "3 PDFs", locked: false }],
          qa: [{ firm: "Angel Lead", q: "Confirm valuation cap.", status: "Answered" }],
          bids: [{ firm: "Seed Syndicate Angels", amount: "₹12 Cr", type: "Convertible Note", state: "Committed" }]
        },
        {
          id: "fr-archived",
          name: "Seed Round (Closed)",
          currentDeals: 0,
          status: "rejected",
          setupStatus: "Inactive",
          storageLabel: "0 KB / 50 GB",
          storagePct: 0,
          ndaStatus: "required",
          createdAt: "Sep 18, 2026",
          valuation: "₹6 Cr",
          ebitda: "18%",
          recurring: "80%",
          deals: [],
          trash: [{ id: "d-fr-6", name: "Archived Seed Vault", plan: "Pro Fundraise Vault", status: "trash", storage: "0 KB" }],
          permissions: [],
          proposals: [],
          folders: [{ name: "01. Executed SHA", files: "2 PDFs", locked: true }],
          qa: [],
          bids: []
        }
      ],
      consultant: [
        {
          id: "con-healthcare",
          name: "Mandate: Healthcare Chain",
          currentDeals: 3,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "520 MB / 50 GB",
          storagePct: 16,
          ndaStatus: "signed",
          createdAt: "Oct 15, 2026",
          valuation: "₹85 Cr",
          ebitda: "31%",
          recurring: "86%",
          deals: [
            { id: "d-con-1", name: "Strategic Acquirer Room", plan: "Advisor Mandate Vault", status: "active", storage: "220 MB" },
            { id: "d-con-2", name: "PE Buyout Syndicate Room", plan: "Advisor Mandate Vault", status: "active", storage: "190 MB" },
            { id: "d-con-3", name: "Legal & Tax Q&A Desk", plan: "Advisor Mandate Vault", status: "active", storage: "110 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Strategic Acquirer Room", buyer: "MedCorp Strategic", view: true, download: false, ndaRequired: true },
            { dealName: "PE Buyout Syndicate Room", buyer: "Meridian PE", view: true, download: true, ndaRequired: true }
          ],
          proposals: [
            { firm: "MedCorp Strategic", deal: "Strategic Acquirer Room", note: "Advisor-vetted buyer cleared for IM access.", status: "Approved" },
            { firm: "SouthCare Partners", deal: "PE Buyout Syndicate Room", note: "Awaiting client sign-off on NDA.", status: "Pending" }
          ],
          folders: [
            { name: "01. Information Memorandum (IM)", files: "3 PDFs", locked: false },
            { name: "02. Quality of Earnings (QoE)", files: "5 Sheets", locked: false }
          ],
          qa: [
            { firm: "Meridian PE", q: "Verify lease expiry across 8 IVF centres.", status: "Answered" }
          ],
          bids: [
            { firm: "Meridian PE", amount: "₹88.0 Cr", type: "Majority Buyout", state: "Leading Bid" },
            { firm: "MedCorp Strategic", amount: "₹82.5 Cr", type: "100% Acquisition", state: "Shortlisted" }
          ]
        },
        {
          id: "con-mfg",
          name: "Mandate: Auto Ancillary Exit",
          currentDeals: 2,
          status: "pending",
          setupStatus: "Preparation",
          storageLabel: "145 MB / 50 GB",
          storagePct: 6,
          ndaStatus: "required",
          createdAt: "Oct 11, 2026",
          valuation: "₹60 Cr",
          ebitda: "25%",
          recurring: "79%",
          deals: [
            { id: "d-con-4", name: "Teaser & IM Preparation", plan: "Advisor Mandate Vault", status: "pending", storage: "145 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Teaser & IM Preparation", buyer: "Client Promoter Team", view: true, download: true, ndaRequired: true }
          ],
          proposals: [
            { firm: "Industrial Growth Buyers", deal: "Teaser & IM Preparation", note: "2 buyers awaiting promoter NDA gate.", status: "Pending" }
          ],
          folders: [
            { name: "01. Redacted No-Name Teaser", files: "2 PDFs", locked: true }
          ],
          qa: [{ firm: "Advisory Team", q: "Finalizing EBITDA normalization adjustments.", status: "Active" }],
          bids: [{ firm: "Valuation Benchmark", amount: "₹55–65 Cr", type: "Sell-Side Target", state: "Preparation" }]
        },
        {
          id: "con-buyside",
          name: "Buy-Side Search: SaaS",
          currentDeals: 1,
          status: "approved",
          setupStatus: "Active",
          storageLabel: "95 MB / 50 GB",
          storagePct: 4,
          ndaStatus: "signed",
          createdAt: "Oct 04, 2026",
          valuation: "₹40 Cr",
          ebitda: "28%",
          recurring: "92%",
          deals: [
            { id: "d-con-5", name: "Shortlisted Targets Pack", plan: "Advisor Mandate Vault", status: "active", storage: "95 MB" }
          ],
          trash: [],
          permissions: [
            { dealName: "Shortlisted Targets Pack", buyer: "Acquirer Client Board", view: true, download: true, ndaRequired: true }
          ],
          proposals: [
            { firm: "Target SaaS Founder", deal: "Shortlisted Targets Pack", note: "NDA counter-signed via advisor.", status: "Approved" }
          ],
          folders: [{ name: "01. Target Comparison Matrix", files: "3 Sheets", locked: false }],
          qa: [{ firm: "Legal Counsel", q: "IP assignment clauses verified.", status: "Answered" }],
          bids: [{ firm: "Client LOI Draft", amount: "₹38.0 Cr", type: "All-Cash + Earnout", state: "Ready to Dispatch" }]
        },
        {
          id: "con-closed",
          name: "Mandate: Specialty Chem",
          currentDeals: 0,
          status: "rejected",
          setupStatus: "Inactive",
          storageLabel: "0 KB / 50 GB",
          storagePct: 0,
          ndaStatus: "required",
          createdAt: "Sep 20, 2026",
          valuation: "₹120 Cr",
          ebitda: "30%",
          recurring: "88%",
          deals: [],
          trash: [{ id: "d-con-6", name: "Archived Closing Pack", plan: "Advisor Mandate Vault", status: "trash", storage: "0 KB" }],
          permissions: [],
          proposals: [],
          folders: [{ name: "01. Executed SPA & Closing Memo", files: "4 PDFs", locked: true }],
          qa: [],
          bids: []
        }
      ]
    };

    const wsState = {
      role: "sell",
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

    function getRoleConfig() {
      return ROLE_CONFIGS[wsState.role] || ROLE_CONFIGS.sell;
    }
    function getWsProjects() {
      return wsProjectsByRole[wsState.role] || wsProjectsByRole.sell;
    }

    function setWsRole(role, emitSync = true) {
      const normalized = ROLE_KEYS.includes(role) ? role : "sell";
      wsState.role = normalized;
      wsState.filter = "All";
      wsState.view = "workspace";
      wsState.dealTab = "deals";
      wsState.activeVaultId = null;
      wsState.openMenuId = null;
      wsState.openDealDropId = null;
      const list = getWsProjects();
      wsState.selectedId = list.length ? list[0].id : null;
      renderWorkspaceSection();
      if (emitSync) {
        window.dispatchEvent(new CustomEvent("dms-role-changed", { detail: { role: normalized, source: "ws" } }));
      }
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
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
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
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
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
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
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
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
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
      p.permissions.push({ dealName: newDeal.name, buyer: "Pending Counterparty Invite", view: true, download: false, ndaRequired: true });
      renderWorkspaceSection();
    }
    function toggleWsPerm(idx, field) {
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
      if (!p || !p.permissions[idx]) return;
      p.permissions[idx][field] = !p.permissions[idx][field];
      renderWorkspaceSection();
    }
    function updateWsProposalStatus(idx, nextStatus) {
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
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
      wsState.vdrMobileNavOpen = false;
      renderWorkspaceSection();
    }

    function toggleVdrMobileNav(forceOpen) {
      wsState.vdrMobileNavOpen = typeof forceOpen === "boolean" ? forceOpen : !wsState.vdrMobileNavOpen;
      renderWorkspaceSection();
    }

    function openDealVaultPreview(dealId, toolIdx) {
      const p = getWsProjects().find(x => x.id === wsState.selectedId);
      if (!p) return;
      const d = p.deals.find(x => x.id === dealId) || p.trash.find(x => x.id === dealId);
      if (!d) return;
      wsState.view = "deal_setup";
      wsState.activeVaultId = dealId;
      wsState.vaultToolIdx = typeof toolIdx === "number" ? toolIdx : 0;
      wsState.vdrMobileNavOpen = false;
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
      const list = getWsProjects();
      const idx = list.findIndex(p => p.id === id);
      if (idx !== -1) list.splice(idx, 1);
      if (wsState.selectedId === id && list.length) wsState.selectedId = list[0].id;
      wsState.openMenuId = null;
      renderWorkspaceSection();
    }
    function signWsNda(id) {
      const p = getWsProjects().find(x => x.id === id);
      if (!p) return;
      p.ndaStatus = "signed";
      p.status = "approved";
      p.setupStatus = "Active";
      p.deals.forEach(d => { if (d.status === "pending") d.status = "active"; });
      p.permissions.forEach(perm => { perm.view = true; });
      p.proposals.forEach(pr => { if (pr.status === "Pending") pr.status = "Approved"; });
      p.folders.forEach(f => { f.locked = false; });
      renderWorkspaceSection();
    }
    function openWsCreateModal() {
      const cfg = getRoleConfig();
      const bodyEl = document.getElementById("fbSubModalBody");
      bodyEl.classList.remove("is-vdr-wide");
      bodyEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
          <div>
            <div style="font-size:10px;font-weight:700;color:#1b72e8;text-transform:uppercase;letter-spacing:0.08em;">${cfg.label} Workspace</div>
            <h3 style="margin:3px 0 0;font-size:20px;font-weight:800;color:#111827;">${cfg.modalTitle}</h3>
          </div>
          <button type="button" onclick="closeFindSubModal()" style="padding:6px 11px;border-radius:8px;background:#f1f5f9;font-weight:700;color:#475569;">&times;</button>
        </div>
        <form onsubmit="submitWsProject(event)" style="padding-top:16px;display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">${cfg.modalFieldLabel}</label>
            <input id="wsNewName" required type="text" placeholder="${cfg.modalFieldPlaceholder}" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">${cfg.modalMeta1Label}</label>
              <input id="wsNewVal" required type="text" value="${cfg.modalMeta1Default}" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">${cfg.modalMeta2Label}</label>
              <input id="wsNewEbitda" required type="text" value="${cfg.modalMeta2Default}" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:8px;">
            <button type="button" onclick="closeFindSubModal()" style="padding:10px 18px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;font-weight:700;color:#475569;">Cancel</button>
            <button type="submit" style="padding:10px 20px;border-radius:10px;background:#1b72e8;color:#fff;font-weight:700;">${cfg.modalSubmitText}</button>
          </div>
        </form>`;
      document.getElementById("fbSubModalBackdrop").classList.add("is-open");
    }
    function submitWsProject(e) {
      e.preventDefault();
      const cfg = getRoleConfig();
      const name = document.getElementById("wsNewName").value.trim() || "New Deal";
      const val = document.getElementById("wsNewVal").value.trim() || cfg.modalMeta1Default;
      const ebitda = document.getElementById("wsNewEbitda").value.trim() || cfg.modalMeta2Default;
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
          { id: "d-new-" + Date.now(), name: name + " Vault", plan: `${cfg.label} Deal Vault`, status: "active", storage: "0 KB" }
        ],
        trash: [],
        permissions: [
          { dealName: name + " Vault", buyer: `${cfg.label} Deal Team`, view: true, download: true, ndaRequired: true }
        ],
        proposals: [],
        folders: [
          { name: "01. Financial Model & P&L", files: "2 PDFs", locked: false },
          { name: "02. Balance Sheet Pack", files: "1 PDF", locked: false }
        ],
        qa: [{ firm: `${cfg.label} Desk`, q: "Initial VDR folder structure ready.", status: "Active" }],
        bids: []
      };
      getWsProjects().unshift(newProj);
      wsState.selectedId = newProj.id;
      wsState.filter = "All";
      closeFindSubModal();
      renderWorkspaceSection();
    }

    function renderFourStepGuide(items) {
      return `
        <div class="vdr-explain-card" style="padding:28px 32px;border-radius:14px;">
          <div class="vdr-guide-list" style="display:flex;flex-direction:column;gap:18px;">
            ${items.map((item, li, arr) => `
              <div class="vdr-guide-item" style="display:flex;align-items:flex-start;gap:16px;${li < arr.length - 1 ? "padding-bottom:16px;border-bottom:1px solid #f1f5f9;" : ""}">
                <span class="vdr-guide-badge" style="width:28px;height:28px;border-radius:999px;background:#eff6ff;color:#1b72e8;font-size:13.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;"><span class="vdr-guide-step-prefix">Step&nbsp;</span>${li + 1}</span>
                <div class="vdr-guide-body">
                  <div class="vdr-guide-title" style="font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:16.5px;font-weight:700;color:#0f172a;margin-bottom:4px;">${item.t}</div>
                  <div class="vdr-guide-desc" style="font-size:15px;font-weight:400;color:#334155;line-height:1.55;">${item.d}</div>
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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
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
      const cfg = getRoleConfig();
      const canManage = cfg.canManage;

      if (wsState.activeVaultId) {
        const activeDeal = (p.deals || []).find(x => x.id === wsState.activeVaultId) || (p.trash || []).find(x => x.id === wsState.activeVaultId);
        if (activeDeal) {
          const idx = wsState.vaultToolIdx || 0;
          const mod = VDR_MODULES[idx] || VDR_MODULES[0];
          container.innerHTML = renderSculptedFrame(activeDeal.name, `
            <div class="vdr-shell">
              <div class="vdr-mobile-topbar">
                <div class="vdr-mobile-title-wrap">
                  <button type="button" onclick="closeInlineVdrRoom()" class="vdr-mobile-back" aria-label="Back to ${cfg.dealTabLabels.deals}">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
                  </button>
                  <div style="min-width:0;">
                    <div style="font-size:10px;font-weight:700;color:#1b72e8;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${mod.label}</div>
                    <div style="font-size:13.5px;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${activeDeal.name}</div>
                  </div>
                </div>
                <button type="button" onclick="toggleVdrMobileNav(true)" class="vdr-mobile-burger" aria-label="Open vault navigation">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                </button>
              </div>

              <div
                class="vdr-mobile-backdrop ${wsState.vdrMobileNavOpen ? "is-open" : ""}"
                onclick="toggleVdrMobileNav(false)"
                aria-hidden="true"
              ></div>

              <nav class="vdr-rail ${wsState.vdrMobileNavOpen ? "is-mobile-open" : ""}" aria-label="Data Room Tools">
                <div class="vdr-mobile-drawer-head">
                  <span style="font-size:13px;font-weight:800;color:#0f172a;">Vault Menu</span>
                  <button type="button" onclick="toggleVdrMobileNav(false)" class="vdr-mobile-close" aria-label="Close vault navigation">&times;</button>
                </div>
                <button type="button" onclick="closeInlineVdrRoom()" class="vdr-back-deals">
                  <span>&larr;</span>
                  <span>Back to ${cfg.dealTabLabels.deals}</span>
                </button>
                <div class="vdr-vault-badge">
                  <div style="font-size:10px;font-weight:700;color:#1b72e8;text-transform:uppercase;letter-spacing:0.06em;">${p.name}</div>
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
                    <div style="font-size:12.5px;font-weight:600;color:#64748b;">${p.name} / ${activeDeal.name} / <strong style="color:#1b72e8;">${mod.label}</strong></div>
                    <h3 style="margin:4px 0 0;font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:24px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">${mod.title}</h3>
                  </div>
                  <button type="button" onclick="backToWorkspaceView()" class="ds-back-btn">
                    <span class="ds-back-circle">&times;</span>
                    <span>${cfg.closeBtnText}</span>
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
        const ndaBanner = !canManage && p.ndaStatus === "required"
          ? `<div class="ws-nda-banner">
              <div><strong>Digital NDA Required:</strong> Sign the confidential NDA to unlock full VDR folders and financials for <strong>${p.name}</strong>.</div>
              <button type="button" onclick="signWsNda('${p.id}')" class="ws-nda-sign-btn">Sign NDA &amp; Unlock</button>
            </div>`
          : "";
        const cards = (p.deals || []).map(d => {
          const dropOpen = wsState.openDealDropId === d.id;
          return `
            <div class="ds-deal-card" onclick="openDealVaultPreview('${d.id}')">
              <div class="ds-deal-card-top">
                <span class="ds-deal-status ${d.status === "pending" ? "pending" : "active"}">${d.status}</span>
                ${canManage ? `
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
          ${ndaBanner}
          <div class="ds-deals-grid">
            ${cards}
            ${canManage ? `
              <button type="button" class="ds-deal-card ds-deal-add" onclick="createNewDealVault()">
                <span style="width:38px;height:38px;border-radius:999px;background:#fff;border:1px solid #cbd5e1;display:inline-flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;">+</span>
                <span style="font-size:13px;font-weight:700;">New Deal Vault</span>
              </button>
            ` : ""}
          </div>
          ${(!p.deals || !p.deals.length) ? `<div style="margin-top:16px;font-size:13px;color:#64748b;text-align:center;">No active vaults found.${canManage ? " Restore from Trash or add a new vault." : ""}</div>` : ""}
        `;
      } else if (wsState.dealTab === "permissions") {
        const buyersText = (p.permissions && p.permissions.length)
          ? p.permissions.map(r => `${r.dealName} (${r.buyer})`).join(", ")
          : `vaults inside ${p.name}`;
        bodyHtml = canManage
          ? renderFourStepGuide([
              { t: "Control View Access", d: `Choose which counterparties or groups can open ${buyersText}.` },
              { t: "Allow or Block Downloads", d: "Turn file download ON or OFF per deal vault so confidential PDFs stay view-only." },
              { t: "Require Digital NDA", d: "Keep sensitive financial and legal folders locked until the counterparty signs the NDA." },
              { t: "Update Access Anytime", d: "Change view, download, or NDA rules for any participant with one click." }
            ])
          : renderFourStepGuide([
              { t: "Assigned Vault Permissions", d: `Your active access scope covers ${buyersText}.` },
              { t: "NDA Gate Status", d: `Current status: ${p.ndaStatus === "signed" ? "Digital NDA Verified — folders unlocked." : "NDA Required — sign NDA from the Target Vaults tab to unlock."}` },
              { t: "View & Watermarked Downloads", d: "Every viewed or exported file is automatically stamped with your verified account watermark." },
              { t: "Team Member Access", d: "Invite internal analysts or external legal counsel within your approved participant group." }
            ]);
      } else if (wsState.dealTab === "proposals") {
        const propText = (p.proposals && p.proposals.length)
          ? p.proposals.map(pr => `${pr.firm} (${pr.status})`).join(", ")
          : `counterparties for ${p.name}`;
        bodyHtml = canManage
          ? renderFourStepGuide([
              { t: "Receive Counterparty Requests", d: `See incoming NDA clearances and deal access requests from ${propText}.` },
              { t: "Read Request Notes", d: "Check each buyer or investor's profile and mandate details before granting vault entry." },
              { t: "Approve or Decline", d: "Approve qualified participants to unlock VDR folders or decline mismatched requests." },
              { t: "Track Pending Requests", d: `The red badge (${pendingProps}) shows how many requests are waiting for review.` }
            ])
          : renderFourStepGuide([
              { t: "Expression of Interest (EOI)", d: `Track your submitted EOI & NDA clearance status (${propText}).` },
              { t: "Confidential Teaser Review", d: "Initial no-name metrics are visible before identity disclosure." },
              { t: "Seller / Issuer Approval", d: "Once approved, full company identity and VDR folders become accessible." },
              { t: "Direct Q&A & Follow-Up", d: "Coordinate diligence questions directly inside the Deal Room." }
            ]);
      } else if (wsState.dealTab === "bidding") {
        const bidText = (p.bids && p.bids.length)
          ? p.bids.map(b => `${b.firm} — ${b.amount} (${b.state})`).join("; ")
          : `offers submitted for ${p.name}`;
        bodyHtml = canManage
          ? renderFourStepGuide([
              { t: "Receive Formal Bids & Terms", d: `Review incoming IOIs, LOIs, or term sheets (${bidText}).` },
              { t: "Compare Valuation & Structure", d: `Measure every offer against your ${p.valuation} target and ${p.ebitda} profile.` },
              { t: "Check Counterparty Status", d: "Track whether each bidder is Reviewing, Shortlisted, NDA Gate, or Leading." },
              { t: "Select Winning Partner", d: "Advance the top bidder or lead investor into final SPA / SHA execution." }
            ])
          : renderFourStepGuide([
              { t: "Submit Binding Bid / Term Sheet", d: `Manage your active offer or term sheet (${bidText}).` },
              { t: "Benchmark Valuation", d: `Target benchmark: ${p.valuation} · Margin/Growth profile: ${p.ebitda}.` },
              { t: "Track Counter-Offers", d: "Review seller or promoter counter-proposals and revise cash/equity terms." },
              { t: "Move to Closing", d: "Once shortlisted, transition into final Term Sheet and digital SPA / SHA signing." }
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
                  <button type="button" onclick="restoreWsDeal('${t.id}')" style="margin-top:12px;padding:7px 14px;border-radius:8px;background:#1b72e8;color:#fff;font-size:12px;font-weight:700;">Restore Vault</button>
                </div>
              `).join("")}
            </div>
          ` : `<div style="padding:48px;text-align:center;color:#94a3b8;font-size:14px;">Trash is empty.</div>`}
        `;
      }

      container.innerHTML = renderSculptedFrame(cfg.dealTabLabels.deals, `
          <aside class="ds-sidebar">
            <div>
              <h3 class="ds-side-title">${cfg.sidebarTitle}</h3>
              <div class="ds-nav-list">
                <button type="button" onclick="setWsDealTab('deals')" class="ds-nav-btn ${wsState.dealTab === "deals" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                    <span>${cfg.dealTabLabels.deals}</span>
                  </span>
                </button>
                <button type="button" onclick="setWsDealTab('permissions')" class="ds-nav-btn ${wsState.dealTab === "permissions" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                    <span>${cfg.dealTabLabels.permissions}</span>
                  </span>
                </button>
                <button type="button" onclick="setWsDealTab('proposals')" class="ds-nav-btn ${wsState.dealTab === "proposals" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    <span>${cfg.dealTabLabels.proposals}</span>
                  </span>
                  ${pendingProps > 0 ? `<span class="ds-count-pill" style="background:#ef4444;color:#fff;">${pendingProps}</span>` : ""}
                </button>
                <button type="button" onclick="setWsDealTab('bidding')" class="ds-nav-btn ${wsState.dealTab === "bidding" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                    <span>${cfg.dealTabLabels.bidding}</span>
                  </span>
                </button>
              </div>
            </div>

            <div class="ds-nav-list" style="padding-top:16px;border-top:1px solid #f1f5f9;">
              ${canManage ? `
                <button type="button" onclick="setWsDealTab('trash')" class="ds-nav-btn ${wsState.dealTab === "trash" ? "active" : ""}">
                  <span class="ds-nav-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                    <span>Trash</span>
                  </span>
                  ${trashCount > 0 ? `<span class="ds-count-pill" style="background:#f1f5f9;color:#475569;">${trashCount}</span>` : ""}
                </button>
              ` : ""}
              <button type="button" onclick="backToWorkspaceView()" class="ds-nav-btn danger">
                <span class="ds-nav-left">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                  <span>Back to Workspace</span>
                </span>
              </button>
            </div>
          </aside>

          <div class="ds-main">
            <div class="ds-topbar">
              <button id="wsBackToWorkspaceBtn" type="button" onclick="backToWorkspaceView()" class="ds-back-btn">
                <span class="ds-back-circle">&times;</span>
                <span>${cfg.closeBtnText}</span>
              </button>
            </div>

            <nav class="ds-mobile-nav" aria-label="Workspace sections">
              <button type="button" onclick="setWsDealTab('deals')" class="ds-mobile-nav-btn ${wsState.dealTab === "deals" ? "active" : ""}">
                <span>${cfg.dealTabLabels.deals}</span>
              </button>
              <button type="button" onclick="setWsDealTab('permissions')" class="ds-mobile-nav-btn ${wsState.dealTab === "permissions" ? "active" : ""}">
                <span>${cfg.dealTabLabels.permissions}</span>
              </button>
              <button type="button" onclick="setWsDealTab('proposals')" class="ds-mobile-nav-btn ${wsState.dealTab === "proposals" ? "active" : ""}">
                <span>${cfg.dealTabLabels.proposals}</span>
                ${pendingProps > 0 ? `<span class="ds-count-pill" style="background:#ef4444;color:#fff;">${pendingProps}</span>` : ""}
              </button>
              <button type="button" onclick="setWsDealTab('bidding')" class="ds-mobile-nav-btn ${wsState.dealTab === "bidding" ? "active" : ""}">
                <span>${cfg.dealTabLabels.bidding}</span>
              </button>
              ${canManage ? `
                <button type="button" onclick="setWsDealTab('trash')" class="ds-mobile-nav-btn ${wsState.dealTab === "trash" ? "active" : ""}">
                  <span>Trash</span>
                  ${trashCount > 0 ? `<span class="ds-count-pill" style="background:#f1f5f9;color:#475569;">${trashCount}</span>` : ""}
                </button>
              ` : ""}
            </nav>

            <div class="ds-card">
              <div class="ds-card-head">
                <div class="ds-title-group">
                  <h3 id="dsProjectTitle" class="ds-proj-title">${p.name}</h3>
                  <span class="ds-badge-green">${cfg.badgeLabel}</span>
                </div>

                <div class="ds-head-controls">
                  ${canManage ? `
                    <select class="ds-status-select" onchange="updateWsProjectSetupStatus(this.value)">
                      <option value="Active" ${p.setupStatus === "Active" ? "selected" : ""}>Active</option>
                      <option value="Preparation" ${p.setupStatus === "Preparation" ? "selected" : ""}>Preparation</option>
                      <option value="Inactive" ${p.setupStatus === "Inactive" ? "selected" : ""}>Inactive</option>
                    </select>
                  ` : `
                    <span class="ds-badge-green" style="background:${p.ndaStatus === "signed" ? "#eff6ff" : "#fffbeb"};color:${p.ndaStatus === "signed" ? "#1b72e8" : "#b45309"};">
                      ${p.ndaStatus === "signed" ? "✓ NDA Signed" : "NDA Required"}
                    </span>
                  `}

                  <div class="ds-storage-box">
                    <span style="width:32px;height:32px;border-radius:999px;background:#eff6ff;color:#1b72e8;display:inline-flex;align-items:center;justify-content:center;">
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

                  <button type="button" onclick="setWsDealTab('permissions')" class="ds-cog-btn" title="${cfg.dealTabLabels.permissions}">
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
      if (dsView) {
        dsView.style.display = isDealSetup ? "block" : "none";
        dsView.classList.toggle("is-popup-open", isDealSetup);
        if (!dsView.dataset.backdropBound) {
          dsView.dataset.backdropBound = "1";
          dsView.addEventListener("click", (e) => {
            if (e.target === dsView && window.innerWidth <= 640) {
              backToWorkspaceView();
            }
          });
        }
      }
      if (typeof window !== "undefined" && window.innerWidth <= 640) {
        document.body.style.overflow = isDealSetup ? "hidden" : "";
      }

      const cfg = getRoleConfig();
      const projects = getWsProjects();
      const canManage = cfg.canManage;

      const orgTitle = document.getElementById("wsOrgTitle");
      if (orgTitle) orgTitle.textContent = `${cfg.label} Workspace`;
      const orgSubtitle = document.getElementById("wsOrgSubtitle");
      if (orgSubtitle) orgSubtitle.textContent = cfg.subtitle;

      const createBtn = document.getElementById("wsCreateBtn");
      if (createBtn) {
        createBtn.style.display = "inline-flex";
        const spanEl = createBtn.querySelector("span");
        if (spanEl) spanEl.textContent = cfg.createLabel;
      }

      const tabs = ["All", "Approved", "Pending", "Rejected", "NDA Required"];
      const getMatches = (p, tab) => {
        if (tab === "Approved") return p.status === "approved";
        if (tab === "Pending") return p.status === "pending";
        if (tab === "Rejected") return p.status === "rejected";
        if (tab === "NDA Required") return p.ndaStatus === "required";
        return true;
      };

      document.getElementById("wsFilterTabs").innerHTML = tabs.map(tab => {
        const cnt = projects.filter(p => getMatches(p, tab)).length;
        return `<button type="button" onclick="setWsFilter('${tab}')" class="ws-tab ${wsState.filter === tab ? "active" : ""}">${tab} <span style="opacity:0.65;font-size:11px;">(${cnt})</span></button>`;
      }).join("");

      const filtered = projects.filter(p => getMatches(p, wsState.filter));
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
                      ${canManage ? `
                        <div class="ws-dots-wrap" style="position:relative;">
                          <button type="button" class="ws-dots-btn" onclick="toggleWsMenu(event, '${p.id}')" title="Project Options">&#8942;</button>
                          ${showMenu ? `
                            <div class="ws-dots-menu">
                              <button type="button" class="ws-dots-item" onclick="event.stopPropagation(); openWsDealSetup('${p.id}');">${cfg.openBtnText}</button>
                              <button type="button" class="ws-dots-item danger" onclick="deleteWsProject(event, '${p.id}')">Delete</button>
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
                    <span class="ws-card-meta-lbl">${cfg.dealTabLabels.deals}</span>
                    <span class="ws-card-meta-val">${p.currentDeals}</span>
                  </div>
                  <div>
                    <span class="ws-card-meta-lbl">Created</span>
                    <span class="ws-card-meta-val" style="color:#475569;">${p.createdAt}</span>
                  </div>
                </div>

                <button type="button" onclick="event.stopPropagation(); ${selected ? "backToWorkspaceView()" : `openWsDealSetup('${p.id}')`};" class="ws-card-btn ${selected ? "is-open" : ""}">
                  <span>${selected ? "Viewing Below" : cfg.openBtnText}</span>
                  <span class="ws-card-btn-arrow">${selected ? "&darr;" : "&rarr;"}</span>
                </button>
              </div>`;
          }).join("")
        : `<div style="grid-column:1/-1;padding:36px;text-align:center;background:#ffffff;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b;font-size:13.5px;">No ${cfg.label.toLowerCase()} items match the "${wsState.filter}" tab.</div>`;

      const activeProj = projects.find(p => p.id === wsState.selectedId) || filtered[0] || projects[0];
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
    const onWsRoleSync = (e) => {
      if (e.detail?.source === 'ws') return;
      if (e.detail?.role) setWsRole(e.detail.role, false);
    };
  document.addEventListener('keydown', onDocKeydown);
  window.addEventListener('dms-role-changed', onWsRoleSync);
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
  window.toggleVdrMobileNav = toggleVdrMobileNav;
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
    document.body.style.overflow = "";
    if (typeof stopMotionCanvas === 'function') stopMotionCanvas();
    clearInterval(mosaicTimer);
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('keydown', onDocKeydown);
    window.removeEventListener('dms-role-changed', onWsRoleSync);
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
    try { delete window.toggleVdrMobileNav; } catch (_) {}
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
