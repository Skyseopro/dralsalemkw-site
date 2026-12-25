/* Medical topics: shared by the home page, topics.html, topic.html and the dashboard. */
(function () {
  const cfg = window.SITE_CONFIG || {};
  const SITE = 'https://dralsalemkw.com';
  const T = window.TOPICS = {};
  T.SITE = SITE;
  T.sb = (window.supabase && cfg.supabaseUrl) ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  T.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  T.EN = document.documentElement.lang === 'en';
  /* An English page shows the _en fields; a topic with no English title has no English version. */
  T.LF = ['title', 'description', 'keyword', 'body', 'sources'];
  T.loc = (t, en = T.EN) => {
    if (!t || !en) return t;
    const o = {...t};
    T.LF.forEach(k => o[k] = t[k + '_en'] || (k === 'sources' ? t.sources : ''));
    return o;
  };
  T.hasEn = t => !!String(t?.title_en || '').trim();
  T.url = slug => 'topic.html?t=' + encodeURIComponent(slug);

  /* Only a small set of tags and attributes survives, so a topic can never inject scripts or styles. */
  const ALLOW = {P:[], H2:[], H3:[], H4:[], STRONG:[], B:[], EM:[], I:[], U:[], UL:[], OL:[], LI:[], BR:[], BLOCKQUOTE:[], FIGURE:[], FIGCAPTION:[], A:['href'], IMG:['src','alt']};
  const safeUrl = (u, img) => {
    u = String(u || '').trim();
    if (/^https:\/\//i.test(u)) return u;
    if (!img && /^(mailto:|tel:)/i.test(u)) return u;
    if (/^(\/|#|[a-z0-9-]+\.html)/i.test(u) && !/^\/\//.test(u)) return u;
    return '';
  };
  T.clean = html => {
    const doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) return;
        if (n.nodeType !== 1) { n.remove(); return; }
        const tag = n.tagName;
        if (tag === 'DIV' || tag === 'SPAN') { walk(n); n.replaceWith(...n.childNodes); return; }
        if (!ALLOW[tag]) { n.remove(); return; }
        [...n.attributes].forEach(a => { if (!ALLOW[tag].includes(a.name)) n.removeAttribute(a.name); });
        if (tag === 'A') {
          const h = safeUrl(n.getAttribute('href'));
          if (!h) { n.replaceWith(...n.childNodes); return; }
          n.setAttribute('href', h);
          if (/^https:/i.test(h) && !h.startsWith(SITE)) { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener'); }
        }
        if (tag === 'IMG') {
          const s = safeUrl(n.getAttribute('src'), true);
          if (!s) { n.remove(); return; }
          n.setAttribute('src', s); n.setAttribute('loading', 'lazy');
          if (!n.hasAttribute('alt')) n.setAttribute('alt', '');
        }
        walk(n);
      });
    };
    walk(doc.body.firstChild);
    return doc.body.firstChild.innerHTML;
  };

  /* sources: one per line, "title | https://link" */
  T.sources = txt => String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.lastIndexOf('|');
    const name = (i > -1 ? l.slice(0, i) : l).trim(), link = i > -1 ? l.slice(i + 1).trim() : '';
    return {name, link: /^https:\/\//.test(link) ? link : ''};
  });

  T.card = t => `<a class="tcard" href="${T.esc(T.url(t.slug))}">` +
    (t.cover ? `<img src="${T.esc(t.cover)}" alt="" loading="lazy">` : `<span class="tph" aria-hidden="true">${T.esc((k => T.EN ? k.charAt(0).toUpperCase() + k.slice(1) : k)(t.keyword || t.title.split(/[:：]/)[0]))}</span>`) +
    `<span class="tc"><b>${T.esc(t.title)}</b><small>${T.esc(t.description)}</small><em>${T.EN ? 'Read more' : 'اقرأ الموضوع'}</em></span></a>`;

  T.list = async (limit) => {
    if (!T.sb) return [];
    let q = T.sb.from('topics').select('slug,title,description,keyword,title_en,description_en,keyword_en,cover,reviewed,created_at').eq('published', true).order('created_at', {ascending: false});
    if (T.EN) q = q.neq('title_en', '');
    if (limit) q = q.limit(limit);
    const {data, error} = await q;
    return error ? [] : (data || []).map(t => T.loc(t));
  };

  /* ---------- SEO signals, used by the dashboard ---------- */
  T.words = html => { const d = new DOMParser().parseFromString(html || '', 'text/html'); return (d.body.textContent || '').trim().split(/\s+/).filter(Boolean).length; };
  T.seo = t => {
    const d = new DOMParser().parseFromString(t.body || '', 'text/html');
    const text = (d.body.textContent || '').trim();
    const words = text.split(/\s+/).filter(Boolean).length;
    const h2 = d.querySelectorAll('h2').length;
    const imgs = [...d.querySelectorAll('img')];
    const noAlt = imgs.filter(i => !(i.getAttribute('alt') || '').trim()).length;
    const links = [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
    const ext = links.filter(h => /^https:/.test(h) && !h.startsWith(SITE)).length, int = links.length - ext;
    const kw = (t.keyword || '').trim();
    const firstP = (d.querySelector('p')?.textContent || '');
    const has = s => kw && String(s || '').includes(kw);
    const tl = (t.title || '').trim().length, dl = (t.description || '').trim().length;
    const R = [];
    const add = (ok, label, tip, w = 1) => R.push({ok, label, tip, w});
    add(tl >= 25 && tl <= 60 ? 1 : tl ? .5 : 0, `طول العنوان: ${tl} حرفاً`, 'الأفضل بين 25 و60 حرفاً حتى يظهر كاملاً في Google.');
    add(dl >= 110 && dl <= 160 ? 1 : dl ? .5 : 0, `طول الوصف: ${dl} حرفاً`, 'الأفضل بين 110 و160 حرفاً.');
    add(kw ? 1 : 0, kw ? `الكلمة المفتاحية: «${kw}»` : 'لا توجد كلمة مفتاحية', 'الكلمة التي يبحث بها المريض، مثل «ارتجاع المريء».');
    if (kw) {
      add(has(t.title) ? 1 : 0, 'الكلمة المفتاحية في العنوان', 'ضعها في العنوان.');
      add(has(t.description) ? 1 : 0, 'الكلمة المفتاحية في الوصف', 'اذكرها في الوصف.');
      add(has(firstP) ? 1 : 0, 'الكلمة المفتاحية في أول فقرة', 'اذكرها في أول فقرة من النص.');
    }
    add(words >= 600 ? 1 : words >= 300 ? .5 : 0, `طول النص: ${words} كلمة`, 'المواضيع الطبية الأقوى عادةً 600 كلمة أو أكثر.', 2);
    add(h2 >= 3 ? 1 : h2 ? .5 : 0, `العناوين الفرعية: ${h2}`, 'قسّم النص بعناوين فرعية (ع2)، 3 على الأقل.');
    add(t.cover ? 1 : 0, t.cover ? 'صورة الغلاف موجودة' : 'لا توجد صورة غلاف', 'صورة الغلاف تظهر في البطاقات وعند مشاركة الرابط.');
    if (imgs.length) add(noAlt ? 0 : 1, noAlt ? `${noAlt} صورة بلا وصف` : 'كل الصور لها وصف', 'أضف وصفاً لكل صورة داخل النص.');
    add(int ? 1 : .5, `روابط داخلية: ${int}`, 'اربط بموضوع آخر في الموقع أو بقسم التواصل.');
    add(T.sources(t.sources).length || ext ? 1 : 0, `مصادر: ${T.sources(t.sources).length}`, 'المصادر الطبية الموثوقة ترفع الثقة بالمحتوى.');
    add(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug || '') && (t.slug || '').length <= 40 ? 1 : 0, `الرابط: ${t.slug || '—'}`, 'كلمات إنجليزية قصيرة بينها شرطة، مثل gerd.');
    const idx = t.published && t.reviewed;
    add(idx ? 1 : 0, idx ? 'قابل للظهور في Google' : (t.published ? 'منشور لكن بانتظار مراجعة الدكتور، فهو مخفي عن Google' : 'مخفي عن الزوار وعن Google'), 'يظهر في Google فقط إذا كان منشوراً ومعتمداً من الدكتور.', 2);
    const tot = R.reduce((s, r) => s + r.w, 0), got = R.reduce((s, r) => s + r.w * r.ok, 0);
    return {score: Math.round(got / tot * 100), rows: R, words, indexable: idx};
  };

  /* Footer social icons on the topic pages (the home page draws its own in site.js). */
  if (!window.SITE_RENDER && window.SOCIAL_HTML) {
    const draw = v => document.querySelectorAll('.soc').forEach(el => el.innerHTML = window.SOCIAL_HTML(v || {}));
    const ready = f => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
    ready(() => {
      draw({});
      if (T.sb && !window.SITE_PREVIEW) T.sb.from('site_content').select('data').eq('id', 1).maybeSingle().then(({data}) => draw(data?.data));
    });
  }
})();
