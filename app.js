/* ===========================================================================
   St. Pete Pelicans National — dynamic team site
   Loads the editable JSON files in /data and renders the page. To update the
   site, edit the JSON files (schedule, news, roster, sponsors, team) — the
   record, next game, last result, and everything else recompute automatically.
   =========================================================================== */

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

async function loadJSON(path){
  const res = await fetch(path);
  if(!res.ok) throw new Error('Could not load ' + path);
  return res.json();
}

function parseDate(d){ const [y,m,day] = d.split('-').map(Number); return new Date(y, m-1, day); }
function fmtLong(d){ const dt = parseDate(d); return dt.toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric'}); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function $(sel){ return document.querySelector(sel); }
function all(sel){ return Array.from(document.querySelectorAll(sel)); }

function outcome(g){
  if(g.status !== 'final' || g.us==null || g.them==null) return null;
  if(g.us > g.them) return 'w';
  if(g.us < g.them) return 'l';
  return 't';
}

function gameCard(g, showScore){
  const dt = parseDate(g.date);
  const oc = outcome(g);
  const vsAt = g.homeAway === 'home' ? 'vs' : '@';
  let right;
  if(showScore && oc){
    const label = {w:'W',l:'L',t:'T'}[oc];
    right = `<div class="result"><span class="badge ${oc}">${label}</span><span class="score">${g.us}&ndash;${g.them}</span></div>`;
  } else {
    right = `<div class="result"><span class="time">${esc(g.time||'')}</span></div>`;
  }
  return `<div class="game">
    <div class="date"><div class="mo">${MONTHS[dt.getMonth()]}</div><div class="day">${dt.getDate()}</div></div>
    <div class="info">
      <div class="opp">${esc(vsAt)} ${esc(g.opponent)}</div>
      <div class="meta">${esc(g.tournament ? g.tournament+' · ' : '')}${esc(g.location||'')}${g.homeAway==='home'?' · Home':' · Away'}</div>
    </div>
    ${right}
  </div>`;
}

function renderSnapshot(team, games){
  const finals = games.filter(g => outcome(g));
  const w = finals.filter(g=>outcome(g)==='w').length;
  const l = finals.filter(g=>outcome(g)==='l').length;
  const t = finals.filter(g=>outcome(g)==='t').length;
  const pct = (w+l)>0 ? (w/(w+l)) : 0;
  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = games.filter(g=>g.status!=='final').sort((a,b)=>parseDate(a.date)-parseDate(b.date));
  const next = upcoming[0];
  const last = finals.slice().sort((a,b)=>parseDate(b.date)-parseDate(a.date))[0];

  const nextHtml = next
    ? `<div class="v blue">${MONTHS[parseDate(next.date).getMonth()]} ${parseDate(next.date).getDate()}</div><div class="sub">${esc(next.homeAway==='home'?'vs':'@')} ${esc(next.opponent)}</div>`
    : `<div class="v blue">&mdash;</div><div class="sub">TBD</div>`;
  const lastHtml = last
    ? `<div class="v">${outcome(last)==='w'?'W':outcome(last)==='l'?'L':'T'} ${last.us}&ndash;${last.them}</div><div class="sub">${esc(last.homeAway==='home'?'vs':'@')} ${esc(last.opponent)}</div>`
    : `<div class="v">&mdash;</div><div class="sub">No games yet</div>`;

  $('[data-snapshot]').innerHTML = `
    <div class="stat"><div class="k">Record</div><div class="v">${w}&ndash;${l}${t?'&ndash;'+t:''}</div><div class="sub">${team.season||''}</div></div>
    <div class="stat"><div class="k">Win %</div><div class="v blue">${(pct*100).toFixed(0)}%</div><div class="sub">${w+l} games</div></div>
    <div class="stat"><div class="k">Next Game</div>${nextHtml}</div>
    <div class="stat"><div class="k">Last Result</div>${lastHtml}</div>`;
}

function renderSchedule(games){
  const upcoming = games.filter(g=>g.status!=='final').sort((a,b)=>parseDate(a.date)-parseDate(b.date));
  const results  = games.filter(g=>outcome(g)).sort((a,b)=>parseDate(b.date)-parseDate(a.date));
  $('[data-upcoming]').innerHTML = upcoming.length ? upcoming.map(g=>gameCard(g,false)).join('') : '<p style="color:var(--muted)">No upcoming games scheduled yet — check back soon.</p>';
  $('[data-results]').innerHTML  = results.length  ? results.map(g=>gameCard(g,true)).join('')   : '<p style="color:var(--muted)">No results yet.</p>';
}

function renderTeam(team, roster){
  $('[data-about]').textContent = team.about || '';
  // leaders
  const withGP = roster.filter(p=>p.GP>0);
  const topBy = (key) => roster.slice().sort((a,b)=>(b[key]||0)-(a[key]||0))[0];
  const avgLeader = withGP.slice().sort((a,b)=>(b.AVG||0)-(a.AVG||0))[0] || topBy('AVG');
  const leaders = [
    {cat:'AVG', p:avgLeader, val:avgLeader ? (avgLeader.AVG||0).toFixed(3).replace(/^0/,'') : '—'},
    {cat:'HR',  p:topBy('HR'), val:topBy('HR') ? topBy('HR').HR : '—'},
    {cat:'RBI', p:topBy('RBI'), val:topBy('RBI') ? topBy('RBI').RBI : '—'},
    {cat:'SB',  p:topBy('SB'), val:topBy('SB') ? topBy('SB').SB : '—'},
  ];
  $('[data-leaders]').innerHTML = leaders.map(L => L.p ? `
    <div class="leader">
      <div class="cat">${L.cat}</div>
      <div class="who">${esc(L.p.first)} ${esc(L.p.last)}</div>
      <div class="num">${L.val}</div>
    </div>` : '').join('');
  // roster
  const sorted = roster.slice().sort((a,b)=>(Number(a.number)||99)-(Number(b.number)||99));
  $('[data-roster]').innerHTML = sorted.map(p => `
    <div class="player">
      <div class="no">${esc(p.number||'')}</div>
      <div class="nm">${esc(p.first)} ${esc(p.last)}</div>
      <div class="st">${p.AVG?('.'+(p.AVG).toFixed(3).split('.')[1]+' AVG'):''}${p.HR?(' · '+p.HR+' HR'):''}</div>
    </div>`).join('');
}

function renderNews(news){
  $('[data-news]').innerHTML = (news.posts||[]).map(p => `
    <article class="post">
      <div class="pdate">${fmtLong(p.date)}</div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.body)}</p>
    </article>`).join('');
}

function renderSponsors(team, sponsors){
  $('[data-tiers]').innerHTML = (sponsors.tiers||[]).map(t => `
    <div class="tier${t.featured?' featured':''}">
      ${t.featured?'<div class="tier-flag">Most Popular</div>':''}
      <div class="amt">${esc(t.amount)}</div>
      <div class="nm">${esc(t.name)}</div>
      <ul class="tier-benefits">${(t.benefits||[]).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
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
      <li>${esc(c.memo)}</li>
      <li>${esc(c.notify)}</li>
      <li>${esc(c.logo)}</li>
      <li>${esc(c.receipt)}</li>
    </ul>`;

  const packet = $('[data-packet]');
  if(packet && sponsors.packetUrl) packet.setAttribute('href', sponsors.packetUrl);

  $('[data-taxbox]').innerHTML = `<strong style="color:var(--ink)">Tax-deductible giving:</strong>
    The St. Pete Pelicans National is a tax-exempt 501(c)(3) organization (EIN 42-3364995)
    through the group exemption of our fiscal sponsor, Parent Booster USA. To the extent
    allowed by law, your contribution may be tax-deductible, and a donation receipt will be
    provided. Please consult your tax advisor regarding your specific situation.`;
}

/* Hide season-dependent sections until real schedule/scores/news are entered.
   Flip team.json "seasonLive" to true to reveal them (nothing is deleted). */
function applySeasonVisibility(team){
  if(team.seasonLive) return;
  document.querySelectorAll('.snapshot, #schedule, #news').forEach(el => el.style.display='none');
  document.querySelectorAll('#navlinks a[href="#schedule"], #navlinks a[href="#news"]').forEach(el => el.style.display='none');
  const heroBtn = document.querySelector('.hero a[href="#schedule"]');
  if(heroBtn) heroBtn.style.display='none';
}

function renderTeamMeta(team){
  all('[data-team-name]').forEach(e=>e.textContent = team.name);
  all('[data-campaign]').forEach(e=>e.textContent = team.campaign || '');
  all('[data-tagline]').forEach(e=>e.textContent = team.tagline || '');
  all('[data-season]').forEach(e=>e.textContent = team.season || '');
  all('[data-sponsor-link]').forEach(e=>e.href = team.sponsorUrl || '#');
  all('[data-instagram]').forEach(e=>e.href = team.instagramUrl || '#');
  all('[data-facebook]').forEach(e=>e.href = team.facebookUrl || '#');
  $('[data-contact]').innerHTML = `
    <strong>${esc(team.contactName)}</strong><br>
    ${esc(team.name)}<br>
    <a href="mailto:${esc(team.contactEmail)}">${esc(team.contactEmail)}</a><br>
    ${esc(team.contactPhone)}<br>
    ${esc(team.mailingAddress)}`;
  $('[data-footer]').innerHTML = `${esc(team.name)} &middot; ${esc(team.location)} &middot;
    <a data-sponsor-link href="${esc(team.sponsorUrl)}">Sponsor</a> &middot;
    <a href="${esc(team.instagramUrl)}">Instagram</a> &middot;
    <a href="${esc(team.facebookUrl)}">Facebook</a>`;
}

// close mobile menu on link click
document.addEventListener('click', e => {
  if(e.target.closest('#navlinks a')) document.getElementById('navlinks').classList.remove('open');
});

(async function init(){
  try {
    const [team, schedule, news, roster, sponsors] = await Promise.all([
      loadJSON('data/team.json'),
      loadJSON('data/schedule.json'),
      loadJSON('data/news.json'),
      loadJSON('data/roster.json'),
      loadJSON('data/sponsors.json'),
    ]);
    const games = schedule.games || [];
    renderTeamMeta(team);
    renderSnapshot(team, games);
    renderSchedule(games);
    renderTeam(team, roster);
    renderNews(news);
    renderSponsors(team, sponsors);
    applySeasonVisibility(team);
  } catch (err) {
    console.error(err);
    document.querySelector('[data-snapshot]').innerHTML =
      '<p style="color:#fff">Content failed to load. If you opened this file directly, run it through a local server (see README).</p>';
  }
})();
