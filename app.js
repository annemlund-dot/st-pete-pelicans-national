/* ===========================================================================
   St. Pete Pelicans National — site logic (home + sponsor pages)
   Content lives in the editable JSON files in /data. This one script runs on
   both index.html and sponsor.html; each render step only fires if its target
   elements exist on the page.
   =========================================================================== */

async function loadJSON(p){ const r = await fetch(p); if(!r.ok) throw new Error('load '+p); return r.json(); }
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

  const contact = `<strong>${esc(team.contactName)}</strong> &mdash; ${esc(team.name)}<br>
    <a href="mailto:${esc(team.contactEmail)}">${esc(team.contactEmail)}</a> &middot; ${esc(team.contactPhone)}<br>
    ${esc(team.mailingAddress)}`;
  all('[data-contact]').forEach(e=>e.innerHTML = contact);
  all('[data-footer-contact]').forEach(e=>e.innerHTML = `
    <a href="mailto:${esc(team.contactEmail)}">${esc(team.contactEmail)}</a>
    <a href="tel:${esc(team.contactPhone)}">${esc(team.contactPhone)}</a>
    <span style="display:block;margin-top:4px">${esc(team.mailingAddress)}</span>`);
}

/* ---- home: hero image, gallery, roster (names only) ---- */
function renderPhotos(photos){
  if(!photos) return;
  const hero = $('[data-hero]');
  if(hero && photos.hero) hero.src = photos.hero;
  const g = $('[data-gallery]');
  if(g) g.innerHTML = (photos.gallery||[]).map(p=>`
    <figure class="shot">
      <img src="${esc(p.src)}" alt="${esc(p.caption||'St. Pete Pelicans')}" loading="lazy">
      ${p.caption?`<figcaption class="cap">${esc(p.caption)}</figcaption>`:''}
    </figure>`).join('');
}
function renderRoster(roster){
  const el = $('[data-roster]'); if(!el) return;
  const sorted = roster.slice().sort((a,b)=>(Number(a.number)||99)-(Number(b.number)||99));
  el.innerHTML = sorted.map(p=>`
    <div class="player">
      <div class="no">${esc(p.number||'')}</div>
      <div class="nm">${esc(p.first)} ${esc(p.last)}</div>
    </div>`).join('');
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
    <p style="margin:0 0 10px"><strong>Mail to:</strong> ${esc(c.mailTo)}</p>
    <ul class="check-list">
      <li>${esc(c.memo)}</li><li>${esc(c.notify)}</li><li>${esc(c.logo)}</li><li>${esc(c.receipt)}</li>
    </ul>`;

  const packet = $('[data-packet]');
  if(packet && sponsors.packetUrl) packet.setAttribute('href', sponsors.packetUrl);

  const tax = $('[data-taxbox]');
  if(tax) tax.innerHTML = `<strong style="color:var(--ink)">Tax-deductible giving:</strong>
    The St. Pete Pelicans National is a tax-exempt 501(c)(3) organization (EIN 42-3364995)
    through the group exemption of our fiscal sponsor, Parent Booster USA. To the extent allowed
    by law, your contribution may be tax-deductible, and a donation receipt will be provided.
    Please consult your tax advisor regarding your specific situation.`;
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
    renderPhotos(photos);
    if(roster) renderRoster(roster);
    if(sponsors) renderSponsors(sponsors);
  }catch(err){
    console.error(err);
  }
})();
