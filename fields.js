/* Contact fields shared by the site and the dashboard.
   d = default shown until edited; real = the default is real data, not a placeholder. */
window.CONTACT_FIELDS = [
  {k:'c_phone',     l:'هاتف الحجوزات',      d:'+965 9899 2120', real:true, type:'tel'},
  {k:'c_whatsapp',  l:'واتساب',             d:'+965 9899 2120', real:true, type:'whatsapp'},
  {k:'c_email',     l:'البريد الإلكتروني',  d:'info@dralsalemkw.com', real:true, type:'email'},
  {k:'c_instagram', l:'إنستغرام',           d:'@dralsalemkw', real:true, type:'instagram'},
  {k:'c_clinic',    l:'العيادة',            d:'مستشفى العرف ومستشفى كابيتال، الكويت', real:true},
  {k:'c_hours',     l:'مواعيد العيادة',     d:''},
  {k:'c_booking',   l:'رابط حجز المواعيد',  d:'', type:'url'},
  {k:'c_tiktok',    l:'تيك توك',            d:'@dralsalemkw', real:true, type:'tiktok'},
  {k:'c_x',         l:'منصة X',             d:'@dralsalem', real:true, type:'x'},
  {k:'c_youtube',   l:'يوتيوب',             d:'@dralsalem', real:true, type:'youtube'}
];

/* Social accounts shown as icons (contact section and footer on every page). */
window.SOCIAL_URL = (type, v) => {
  v = String(v || '').trim();
  if (!v) return '';
  if (/^https:\/\//.test(v)) return v;
  const h = v.replace(/^@/, '');
  return ({instagram: 'https://www.instagram.com/' + h, x: 'https://x.com/' + h, tiktok: 'https://www.tiktok.com/@' + h, youtube: 'https://www.youtube.com/@' + h})[type] || '';
};
window.SOCIAL_ICONS = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.9 7.9 0 0 0 4.4 1.4V6.7c-2.4 0-4.4-2-4.4-4.7z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M6.5 5h11A4.5 4.5 0 0 1 22 9.5v5a4.5 4.5 0 0 1-4.5 4.5h-11A4.5 4.5 0 0 1 2 14.5v-5A4.5 4.5 0 0 1 6.5 5zM10 8.8v6.4l5.6-3.2z"/></svg>'
};
window.SOCIAL_HTML = v => (window.CONTACT_FIELDS || []).filter(f => window.SOCIAL_ICONS[f.type]).map(f => {
  const u = window.SOCIAL_URL(f.type, v[f.k] ?? f.d);
  return u ? `<a href="${u.replace(/"/g, '&quot;')}" target="_blank" rel="noopener" aria-label="${f.l}" title="${f.l}">${window.SOCIAL_ICONS[f.type]}</a>` : '';
}).join('');
