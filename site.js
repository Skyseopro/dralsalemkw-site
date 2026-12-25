{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const EN = !!window.SITE_EN, sfx = EN ? '_en' : '';

  /* timeline */
  const jobs = EN ? [
    {t:'Intern', p:'Farwaniya Hospital, Kuwait', s:2005, e:2006},
    {t:'Assistant Registrar, Internal Medicine', p:'Farwaniya Hospital', s:2006, e:2009},
    {t:'Registrar, Internal Medicine', p:'Farwaniya Hospital', s:2009, e:2011},
    {t:'Senior Registrar, Internal Medicine', p:'Farwaniya Hospital', s:2011, e:2015},
    {t:'Gastroenterology Fellow', p:'Hospitals in Ireland', s:2015, e:2017},
    {t:'Consultant, Internal Medicine & Gastroenterology', p:'Hospitals in Kuwait, to date', s:2017, e:new Date().getFullYear(), now:true}
  ] : [
    {t:'سنة الامتياز', p:'مستشفى الفروانية، الكويت', s:2005, e:2006},
    {t:'مساعد مسجّل، باطنية', p:'مستشفى الفروانية', s:2006, e:2009},
    {t:'مسجّل، باطنية', p:'مستشفى الفروانية', s:2009, e:2011},
    {t:'مسجّل أول، باطنية', p:'مستشفى الفروانية', s:2011, e:2015},
    {t:'زميل جهاز هضمي', p:'مستشفيات أيرلندا', s:2015, e:2017},
    {t:'استشاري باطنية وجهاز هضمي', p:'مستشفيات الكويت، حتى الآن', s:2017, e:new Date().getFullYear(), now:true}
  ];
  const a0 = 2005, end = Math.max(2026, new Date().getFullYear()), span = end - a0;
  $('tl').innerHTML = jobs.map(j => {
    const l = (j.s - a0) / span * 100, w = (j.e - j.s) / span * 100;
    const yrs = j.now ? j.s + (EN ? ' – present' : ' – الآن') : j.s + ' – ' + j.e;
    return `<div class="row"><div class="lbl"><em class="yrs">${yrs}</em><b>${j.t}</b><span>${j.p}</span></div><div class="track"><div class="bar${j.now?' now':''}" style="left:${l}%;width:${w}%" title="${yrs}"></div></div></div>`;
  }).join('');

  /* contact links */
  const CF = window.CONTACT_FIELDS || [];
  const hrefOf = (type, v) => ({
    tel: 'tel:' + v.replace(/[^\d+]/g, ''),
    whatsapp: 'https://wa.me/' + v.replace(/\D/g, ''),
    email: 'mailto:' + v,
    instagram: 'https://instagram.com/' + v.replace(/^@/, ''),
    url: /^https:\/\//.test(v) ? v : '',
    tiktok: /^https:\/\//.test(v) ? v : 'https://www.tiktok.com/@' + v.replace(/^@/, ''),
    x: /^https:\/\//.test(v) ? v : 'https://x.com/' + v.replace(/^@/, ''),
    youtube: /^https:\/\//.test(v) ? v : 'https://www.youtube.com/@' + v.replace(/^@/, '')
  })[type] || '';
  const SOCIAL = {tiktok: 1, x: 1, youtube: 1};
  const meta = sel => document.querySelector(sel);
  const setMeta = (sel, val) => { const m = meta(sel); if (m) m.setAttribute('content', val); };

  const DEF = {};
  document.querySelectorAll('[data-k]').forEach(e => DEF[e.dataset.k] = e.textContent.trim());
  const LISTS = [...document.querySelectorAll('[data-list]')];
  LISTS.forEach(el => DEF[el.dataset.list] = [...el.querySelectorAll('li')].map(li => li.textContent).join('\n'));
  CF.forEach(f => DEF[f.k] = f.d);
  DEF['seoTitle' + sfx] = document.title;
  DEF['seoDesc' + sfx] = meta('meta[name=description]').getAttribute('content');
  DEF.photo = '';
  DEF.clean = false;

  function render(v) {
    document.querySelectorAll('[data-k]').forEach(e => { if (v[e.dataset.k] != null) e.textContent = v[e.dataset.k]; });
    LISTS.forEach(el => el.innerHTML = String(v[el.dataset.list] || '').split('\n').map(s => s.trim()).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join(''));
    $('cgrid').innerHTML = CF.filter(f => !window.SOCIAL_ICONS[f.type] && String(v[f.k] || '').trim()).map(f => {
      const val = String(v[f.k]).trim();
      const ph = !f.real && val === f.d;
      const link = f.type ? hrefOf(f.type, val) : '';
      const shown = f.type === 'url' ? (EN ? 'Book an appointment' : 'احجز موعداً') : (SOCIAL[f.type] && /^https:\/\//.test(val)) ? (EN ? 'Visit' : 'زيارة الحساب') : val;
      const ltr = f.type && f.type !== 'url';
      const inner = link ? `<a href="${esc(link)}" target="_blank" rel="noopener"${ltr ? ' class="ltr"' : ''}>${esc(shown)}</a>` : `<b>${esc(shown)}</b>`;
      return `<div class="ci${f.type === 'tel' || f.type === 'whatsapp' ? '' : ' wide'}"><small>${esc(f.l)}</small><span${ph ? ' class="chk" data-m="افتراضي"' : ''}>${inner}</span></div>`;
    }).join('');
    document.querySelectorAll('.soc').forEach(el => el.innerHTML = window.SOCIAL_HTML(v));
    if (v.photo && /^https:\/\//.test(v.photo)) { $('photo').src = v.photo; setMeta('meta[property="og:image"]', v.photo); setMeta('meta[name="twitter:image"]', v.photo); }
    const st = v['seoTitle' + sfx], sd = v['seoDesc' + sfx];
    if (st) { document.title = st; setMeta('meta[property="og:title"]', st); setMeta('meta[name="twitter:title"]', st); }
    if (sd) { setMeta('meta[name=description]', sd); setMeta('meta[property="og:description"]', sd); setMeta('meta[name="twitter:description"]', sd); }
    const ph = String(v.c_phone || '').trim(), cb = $('callBtn');
    if (cb) { cb.hidden = !ph; if (ph) { cb.href = hrefOf('tel', ph); cb.querySelector('.ltr').textContent = ph.replace(/^\+965\s*/, ''); } }
    document.body.classList.toggle('clean', !!v.clean);
  }
  window.SITE_DEFAULTS = DEF;
  window.SITE_RENDER = render;
  render(DEF);

  /* saved content from Supabase */
  const cfg = window.SITE_CONFIG || {};
  if (window.supabase && cfg.supabaseUrl && !cfg.supabaseUrl.includes('YOUR-PROJECT') && !window.SITE_PREVIEW) {
    const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    sb.from('site_content').select('data').eq('id', 1).maybeSingle().then(({data}) => {
      const v = data?.data || {}, got = {};
      Object.keys(DEF).forEach(k => { if (v[k] != null) got[k] = typeof DEF[k] === 'boolean' ? !!v[k] : String(v[k]); });
      render({...DEF, ...got});
    });
  }
}
