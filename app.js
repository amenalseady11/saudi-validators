/* Demo page for saudi-validators. Everything runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  const V = window.SaudiValidators;
  const UI_KEY = 'saudi-validators:ui';
  const T = {
    ar: {
      appName: 'مدقق الأرقام السعودية', heroTitle: 'تحقق من الآيبان والهوية والرقم الضريبي',
      heroSub: 'يعرف اسم البنك من الآيبان، ويكشف الأخطاء الكتابية قبل التحويل أو إصدار الفاتورة.',
      tabIban: 'الآيبان', tabId: 'الهوية / الإقامة', tabVat: 'الرقم الضريبي', tabMobile: 'الجوال', tabBulk: 'فحص قائمة',
      lIban: 'رقم الآيبان (IBAN)', lId: 'رقم الهوية الوطنية أو الإقامة', lVat: 'الرقم الضريبي (15 خانة)', lMobile: 'رقم الجوال',
      phIban: 'SA03 8000 0000 6080 1016 7519', phId: '1XXXXXXXXX', phVat: '3XXXXXXXXXXXXX3', phMobile: '05XXXXXXXX',
      valid: 'صحيح ✓', invalid: 'غير صحيح', bank: 'البنك', bankCode: 'رمز البنك', account: 'رقم الحساب', formatted: 'بالتنسيق',
      unknownBank: 'بنك غير موجود في القائمة', legacy: 'رمز قديم بعد الاندماج', type: 'النوع', citizen: 'مواطن (هوية وطنية)', resident: 'مقيم (إقامة)',
      e164: 'الصيغة الدولية', local: 'الصيغة المحلية', copy: 'نسخ', copied: 'تم النسخ ✓',
      bulkLabel: 'الصق قائمة (رقم في كل سطر، أو ملف CSV وسأقرأ أول عمود)', bulkRun: 'افحص القائمة', bulkFile: 'اختر ملف CSV', bulkCsv: 'تنزيل النتائج CSV',
      colValue: 'القيمة', colKind: 'النوع', colStatus: 'النتيجة', colDetail: 'التفاصيل',
      kinds: { iban: 'آيبان', nationalId: 'هوية/إقامة', vat: 'رقم ضريبي', mobile: 'جوال', unknown: 'غير معروف' },
      summary: (ok, all) => `${ok} صحيح من ${all}`,
      note: 'التحقق يتم في متصفحك فقط ولا يُرسل أي رقم لأي جهة. صحة الرقم حسابياً لا تعني أن الحساب أو الهوية موجودة فعلاً.',
      footer: 'أداة مجانية ومفتوحة المصدر'
    },
    en: {
      appName: 'Saudi Validators', heroTitle: 'Check IBANs, national IDs and VAT numbers',
      heroSub: 'Finds the bank from an IBAN and catches typos before you transfer money or issue an invoice.',
      tabIban: 'IBAN', tabId: 'National ID / Iqama', tabVat: 'VAT number', tabMobile: 'Mobile', tabBulk: 'Check a list',
      lIban: 'IBAN', lId: 'National ID or Iqama number', lVat: 'VAT registration number (15 digits)', lMobile: 'Mobile number',
      phIban: 'SA03 8000 0000 6080 1016 7519', phId: '1XXXXXXXXX', phVat: '3XXXXXXXXXXXXX3', phMobile: '05XXXXXXXX',
      valid: 'Valid ✓', invalid: 'Not valid', bank: 'Bank', bankCode: 'Bank code', account: 'Account number', formatted: 'Formatted',
      unknownBank: 'Bank not in the list', legacy: 'old code after a merger', type: 'Type', citizen: 'Citizen (national ID)', resident: 'Resident (Iqama)',
      e164: 'International', local: 'Local', copy: 'Copy', copied: 'Copied ✓',
      bulkLabel: 'Paste a list (one per line, or a CSV file: I read the first column)', bulkRun: 'Check list', bulkFile: 'Choose CSV file', bulkCsv: 'Download results CSV',
      colValue: 'Value', colKind: 'Type', colStatus: 'Result', colDetail: 'Details',
      kinds: { iban: 'IBAN', nationalId: 'ID / Iqama', vat: 'VAT number', mobile: 'Mobile', unknown: 'Unknown' },
      summary: (ok, all) => `${ok} of ${all} valid`,
      note: 'Checks run only in your browser; no number is sent anywhere. A number that passes the checksum is well-formed, which does not prove the account or ID exists.',
      footer: 'Free and open source'
    }
  };
  const TABS = {
    iban: { label: 'lIban', ph: 'phIban', fn: V.validateIban },
    id: { label: 'lId', ph: 'phId', fn: V.validateNationalId },
    vat: { label: 'lVat', ph: 'phVat', fn: V.validateVatNumber },
    mobile: { label: 'lMobile', ph: 'phMobile', fn: V.validateMobile }
  };

  let lang = localStorage.getItem(UI_KEY) || ((navigator.language || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar');
  if (!T[lang]) lang = 'ar';
  let tab = 'iban';
  let bulkRows = [];
  const t = k => T[lang][k];
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const msg = code => V.MESSAGES[lang][code] || code;

  function bankName(r) {
    if (!r.bank) return t('unknownBank');
    return (lang === 'ar' ? r.bank.ar : r.bank.en) + (r.bank.legacy ? ` (${t('legacy')})` : '');
  }

  function details(kind, r) {
    if (!r.valid) return [];
    if (kind === 'iban') return [[t('bank'), bankName(r)], [t('bankCode'), r.bankCode], [t('account'), r.account], [t('formatted'), r.formatted]];
    if (kind === 'id' || kind === 'nationalId') return [[t('type'), t(r.type)]];
    if (kind === 'mobile') return [[t('e164'), r.e164], [t('local'), r.local]];
    return [];
  }

  function renderSingle() {
    const v = $('#single').value;
    const out = $('#singleResult');
    if (!v.trim()) { out.innerHTML = ''; return; }
    const r = TABS[tab].fn(v);
    const rows = details(tab, r).map(([k, val]) => `<dt>${esc(k)}</dt><dd class="${/\d/.test(val) ? 'ltr' : ''}">${esc(val)}</dd>`).join('');
    out.innerHTML = `<div class="res ${r.valid ? '' : 'is-bad'}">
      <div class="res-main">${r.valid ? t('valid') : t('invalid')}</div>
      ${r.valid ? '' : `<div class="res-sub">${esc(msg(r.error))}${r.length ? ` (${r.length})` : ''}</div>`}
      ${rows ? `<dl class="kv">${rows}</dl>` : ''}
    </div>`;
  }

  function parseList(text) {
    const values = text.split(/\r?\n/).map(line => line.split(/[,;\t]/)[0].replace(/^"|"$/g, '').trim()).filter(Boolean);
    if (values.length && !/\d/.test(values[0])) values.shift(); // skip a CSV header row
    return values;
  }

  function runBulk() {
    const values = parseList($('#bulk').value).slice(0, 5000);
    bulkRows = values.map(v => ({ value: v, r: V.detect(v) }));
    renderBulk();
  }

  function renderBulk() {
    const ok = bulkRows.filter(x => x.r.valid).length;
    $('#bulkSummary').textContent = bulkRows.length ? t('summary')(ok, bulkRows.length) : '';
    $('#bulkCsv').disabled = !bulkRows.length;
    if (!bulkRows.length) { $('#bulkTable').innerHTML = ''; return; }
    $('#bulkTable').innerHTML = `<thead><tr><th>#</th><th>${t('colValue')}</th><th>${t('colKind')}</th><th>${t('colStatus')}</th><th>${t('colDetail')}</th></tr></thead><tbody>` +
      bulkRows.map((x, i) => {
        const d = x.r.valid ? details(x.r.kind, x.r).slice(0, 1).map(p => p[1]).join('') : msg(x.r.error);
        return `<tr><td>${i + 1}</td><td class="mono ltr">${esc(x.value)}</td><td>${t('kinds')[x.r.kind]}</td>
          <td><span class="badge ${x.r.valid ? '' : 'bad'}">${x.r.valid ? t('valid') : t('invalid')}</span></td><td>${esc(d)}</td></tr>`;
      }).join('') + '</tbody>';
  }

  function downloadCsv() {
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const lines = [['value', 'type', 'valid', 'error', 'bank_code', 'bank_en', 'bank_ar', 'normalized'].join(',')];
    for (const x of bulkRows) {
      const r = x.r;
      lines.push([x.value, r.kind, r.valid, r.error || '', r.bankCode || '', r.bank ? r.bank.en : '', r.bank ? r.bank.ar : '', r.iban || r.id || r.vat || r.e164 || ''].map(q).join(','));
    }
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'validation-results.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function setTab(name) {
    tab = name;
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $('#panel-single').hidden = name === 'bulk';
    $('#panel-bulk').hidden = name !== 'bulk';
    if (name !== 'bulk') {
      $('#singleLabel').textContent = t(TABS[name].label);
      $('#single').placeholder = t(TABS[name].ph);
      renderSingle();
    }
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $('#uiLangBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    setTab(tab);
    renderBulk();
  }

  document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { setTab(b.dataset.tab); $('#single').value = ''; renderSingle(); }));
  $('#single').addEventListener('input', renderSingle);
  $('#bulkRun').addEventListener('click', runBulk);
  $('#bulkCsv').addEventListener('click', downloadCsv);
  $('#bulkFile').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then(txt => { $('#bulk').value = txt; runBulk(); });
  });
  $('#uiLangBtn').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem(UI_KEY, lang); applyLang(); });
  applyLang();
})();
