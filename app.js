/* ===========================================================================
   St. Pete Pelicans National — site logic (home + sponsor pages)
   Content lives in the editable JSON files in /data. This one script runs on
   both index.html and sponsor.html; each render step only fires if its target
   elements exist on the page.
   =========================================================================== */

async function loadJSON(p){ const r = await fetch(p, {cache:'no-cache'}); if(!r.ok) throw new Error('load '+p); return r.json(); }
function $(s){ return document.querySelector(s); }
function all(s){ return Array.from(document.querySelectorAll(s)); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ---- shared: team meta, socials, contact, footer ---- */
function renderTeamMeta(team){
  all('[data-team-name]').forEach(e=>e.textContent = team.name);
  all('[data-campaign]').forEach(e=>e.textContent = team.campaign || '');
  all('[data-tagline]').forEach(e=>e.textContent = team.tagline || '');
  all('[data-about]').forEach(e=>e.textContent = team.about || '');
  all('[data-sponsor-link]').forEach(e=>e.href = team.sponsorUrl || '#');
  all('[data-instagram]').forEach(e=>e.href = team.instagramUrl || '#');
  all('[data-facebook]').forEach(e=>e.href = team.facebookUrl || '#');
  all('[data-youtube]').forEach(e=>{
    if(team.youtubeUrl) e.href = team.youtubeUrl; else e.style.display = 'none';
  });

  const contact = `<strong>${esc(team.name)}</strong><br>
    <a href="mailto:${esc(team.contactEmail)}">${esc(team.contactEmail)}</a>${team.mailingAddress?`<br>${esc(team.mailingAddress)}`:''}`;
  all('[data-contact]').forEach(e=>e.innerHTML = contact);
  all('[data-footer-contact]').forEach(e=>e.innerHTML =
    `<a href="mailto:${esc(team.contactEmail)}">${esc(team.contactEmail)}</a>${team.mailingAddress?`<span style="display:block;margin-top:4px">${esc(team.mailingAddress)}</span>`:''}`);
}

/* ---- home: hero carousel ---- */
function renderCarousel(photos){
  const slidesEl = $('[data-slides]'); if(!slidesEl || !photos) return;
  const items = (photos.carousel && photos.carousel.length) ? photos.carousel
              : [{ src: photos.hero || 'assets/photo-placeholder.png' }];
  slidesEl.innerHTML = items.map((s,i)=>`
    <div class="slide${i===0?' active':''}"><img src="${esc(s.src)}" alt="${esc(s.title||'St. Pete Pelicans')}" onerror="this.onerror=null;this.src='assets/photo-placeholder.png'"></div>`).join('');
  const dotsEl = $('[data-dots]');
  if(dotsEl) dotsEl.innerHTML = items.map((_,i)=>`<button class="${i===0?'active':''}" data-i="${i}" aria-label="Slide ${i+1}"></button>`).join('');
  const slides = [...slidesEl.children];
  const dots = dotsEl ? [...dotsEl.children] : [];
  const titleEl = $('[data-slide-title]'), textEl = $('[data-slide-text]');
  let idx = 0, timer;
  function show(i){
    idx = (i + items.length) % items.length;
    slides.forEach((s,n)=>s.classList.toggle('active', n===idx));
    dots.forEach((d,n)=>d.classList.toggle('active', n===idx));
    const it = items[idx];
    if(it.title && titleEl) titleEl.textContent = it.title;
    if(it.text && textEl) textEl.textContent = it.text;
  }
  function reset(){ clearInterval(timer); timer = setInterval(()=>show(idx+1), 5500); }
  if(items.length > 1){
    const nx=$('[data-next]'), pv=$('[data-prev]');
    if(nx) nx.addEventListener('click',()=>{show(idx+1);reset();});
    if(pv) pv.addEventListener('click',()=>{show(idx-1);reset();});
    dots.forEach(d=>d.addEventListener('click',()=>{show(+d.dataset.i);reset();}));
    reset();
  } else {
    ['[data-prev]','[data-next]'].forEach(s=>{const e=$(s); if(e) e.style.display='none';});
    if(dotsEl) dotsEl.style.display='none';
  }
  show(0);
}

/* ---- home: explore cards + gallery ---- */
function renderExplore(photos){
  const el = $('[data-explore]'); if(!el || !photos) return;
  el.innerHTML = (photos.explore||[]).map(c=>`
    <a class="feature-card" href="${esc(c.href)}">
      <img src="${esc(c.src)}" alt="${esc(c.label)}" loading="lazy" onerror="this.onerror=null;this.src='assets/photo-placeholder.png'">
      <span class="fc-label"><span>${esc(c.label)}</span><em>View &#8594;</em></span>
    </a>`).join('');
}
function renderGallery(photos){
  const g = $('[data-gallery]'); if(!g || !photos) return;
  g.innerHTML = (photos.gallery||[]).map(p=>`
    <figure class="shot">
      <img src="${esc(p.src)}" alt="${esc(p.caption||'St. Pete Pelicans')}" loading="lazy" onerror="this.onerror=null;this.src='assets/photo-placeholder.png'">
      ${p.caption?`<figcaption class="cap">${esc(p.caption)}</figcaption>`:''}
    </figure>`).join('');
}

/* ---- home: newsletter signup (opens email app as a stopgap) ---- */
function wireSignup(team){
  const f = $('[data-signup]'); if(!f) return;
  f.addEventListener('submit', e=>{
    e.preventDefault();
    const email = (f.querySelector('input')||{}).value || '';
    const sub = encodeURIComponent('Add me to St. Pete Pelicans updates');
    const body = encodeURIComponent('Please add this email to your team updates list: ' + email);
    window.location.href = `mailto:${team.contactEmail||''}?subject=${sub}&body=${body}`;
    f.innerHTML = '<div class="note">Thanks! Your email app will open to confirm.</div>';
  });
}
function renderRoster(roster){
  const el = $('[data-roster]'); if(!el) return;
  const sorted = roster.slice().sort((a,b)=>(Number(a.number)||99)-(Number(b.number)||99));
  el.innerHTML = sorted.map(p=>`
    <div class="player">
      <div class="no">${esc(p.number||'')}</div>
      <div class="nm">${esc(p.first)}</div>
    </div>`).join('');
}

/* ---- sponsor wall (sponsor page + homepage strip) ---- */
function sponsorCard(s, big){
  const inner = s.logo
    ? `<img src="${esc(s.logo)}" alt="${esc(s.name)} logo" loading="lazy">`
    : `<span class="sw-name">${esc(s.name)}</span>`;
  const body = `<span class="sw-logo">${inner}</span>${s.logo?`<span class="sw-label">${esc(s.name)}</span>`:''}`;
  return s.url
    ? `<a class="sw-card${big?' big':''}" href="${esc(s.url)}" target="_blank" rel="noopener sponsored">${body}</a>`
    : `<div class="sw-card${big?' big':''}">${body}</div>`;
}
function renderSponsorWall(sponsors){
  const wall = $('[data-sponsor-wall]');
  const strip = $('[data-sponsor-strip]');
  const list = (sponsors && sponsors.currentSponsors || []).filter(s=>s && s.name && s.name !== 'Your Business Here');
  if(!list.length){
    if(wall) wall.closest('section').style.display = 'none';
    if(strip) strip.closest('section').style.display = 'none';
    return;
  }
  const featured = list.filter(s=>s.featured);
  const rest = list.filter(s=>!s.featured);
  if(wall){
    wall.innerHTML =
      (featured.length ? `
        <div class="sw-tier-label">${esc(featured[0].tier || 'Featured Sponsor')}</div>
        <div class="sw-row sw-featured">${featured.map(s=>sponsorCard(s,true)).join('')}</div>` : '') +
      (rest.length ? `
        <div class="sw-tier-label">Team Sponsors</div>
        <div class="sw-row">${rest.map(s=>sponsorCard(s,false)).join('')}</div>` : '');
  }
  if(strip){
    strip.innerHTML = list.map(s=>sponsorCard(s, !!s.featured)).join('');
  }
}

/* ---- sponsor page ---- */
function renderSponsors(sponsors){
  const t = $('[data-tiers]'); if(!t) return; // not the sponsor page
  t.innerHTML = (sponsors.tiers||[]).map(tier=>`
    <div class="tier${tier.featured?' featured':''}">
      ${tier.featured?'<div class="tier-flag">Most Popular</div>':''}
      <div class="amt">${esc(tier.amount)}</div>
      <div class="nm">${esc(tier.name)}</div>
      <ul class="tier-benefits">${(tier.benefits||[]).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
    </div>`).join('');

  const cn = $('[data-custom]');
  if(cn) cn.innerHTML =
    (sponsors.custom ? `<p><strong>Custom sponsorships:</strong> ${esc(sponsors.custom)}</p>` : '') +
    (sponsors.inKind ? `<p><strong>In-kind contributions:</strong> ${esc(sponsors.inKind)}</p>` : '');

  const c = sponsors.checkPayment, cb = $('[data-check]');
  if(c && cb) cb.innerHTML = `
    <p style="margin:0 0 6px"><strong>Payable to:</strong> ${esc(c.payee)}</p>
    ${c.mailTo?`<p style="margin:0 0 10px"><strong>Mail to:</strong> ${esc(c.mailTo)}</p>`:''}
    <ul class="check-list">${(c.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;

  const packet = $('[data-packet]');
  if(packet && sponsors.packetUrl) packet.setAttribute('href', sponsors.packetUrl);

  const tax = $('[data-taxbox]');
  if(tax) tax.innerHTML = `<strong style="color:var(--ink)">Tax-deductible giving:</strong>
    Contributions are tax-deductible through our fiscal sponsor, Parent Booster USA, a 501(c)(3)
    organization (EIN 30-0281785). You'll receive a donation receipt for your records. To the
    extent allowed by law, your contribution may be tax-deductible; please consult your tax
    advisor regarding your specific situation.`;
}

/* close mobile menu on link tap */
document.addEventListener('click', e=>{
  if(e.target.closest('#navlinks a')) document.getElementById('navlinks').classList.remove('open');
});

(async function init(){
  try{
    const team = await loadJSON('data/team.json');
    renderTeamMeta(team);
    // Load page-specific data in parallel; ignore individual failures.
    const [photos, roster, sponsors] = await Promise.all([
      loadJSON('data/photos.json').catch(()=>null),
      loadJSON('data/roster.json').catch(()=>[]),
      loadJSON('data/sponsors.json').catch(()=>null),
    ]);
    renderCarousel(photos);
    renderExplore(photos);
    renderGallery(photos);
    wireSignup(team);
    if(roster) renderRoster(roster);
    if(sponsors){ renderSponsors(sponsors); renderSponsorWall(sponsors); }
  }catch(err){
    console.error(err);
  }
})();
