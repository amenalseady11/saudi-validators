<div align="center">

# ✅ مدقق الأرقام السعودية | saudi-validators

**تحقق من الآيبان السعودي واعرف اسم البنك، ومن رقم الهوية والإقامة، والرقم الضريبي، ورقم الجوال.**

**Validate Saudi IBANs (and get the bank name), national ID / Iqama numbers, ZATCA VAT numbers and mobile numbers. Zero dependencies.**

### [🚀 جرّبها الآن | Try it live](https://amenalseady11.github.io/saudi-validators/)

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![No dependencies](https://img.shields.io/badge/dependencies-none-blue) ![Tests](https://img.shields.io/badge/tests-node%20--test-0b6e4f) ![TypeScript types](https://img.shields.io/badge/types-included-3178c6)

</div>

```js
validateIban('SA03 8000 0000 6080 1016 7519')
// { valid: true, bankCode: '80', bank: { en: 'Al Rajhi Bank', ar: 'مصرف الراجحي' }, formatted: 'SA03 8000 0000 6080 1016 7519', ... }
```

---

## ✨ المزايا

- **الآيبان السعودي:** فحص الطول ورقم التحقق (ISO 13616 mod-97)، واستخراج رمز البنك ورقم الحساب، واسم البنك بالعربي والإنجليزي.
- **الهوية الوطنية والإقامة:** 10 خانات، تبدأ بـ 1 للمواطن و 2 للمقيم، مع رقم التحقق (Luhn).
- **الرقم الضريبي:** 15 خانة تبدأ وتنتهي بالرقم 3 حسب هيئة الزكاة والضريبة والجمارك.
- **رقم الجوال:** يقبل 05… و 9665… و +966… و 00966… ويعطيك الصيغة الدولية والمحلية.
- **فحص قائمة كاملة:** الصق آلاف الأرقام أو ارفع ملف CSV (مثل ملف رواتب أو موردين)، وحمّل النتائج CSV.
- **يقبل الأرقام العربية والمسافات والشرطات**، ورسائل الخطأ بالعربي والإنجليزي.
- **خصوصية:** كل الفحص يتم في المتصفح ولا يُرسل أي رقم لأي جهة.

## ✨ Features

- **IBAN:** length, characters and the ISO 13616 mod-97 check, plus bank code, account number and bank name (Arabic and English) for 21 bank codes, including legacy codes after the SNB/Samba and SAB/Alawwal mergers.
- **National ID / Iqama:** 10 digits, starting with 1 (citizen) or 2 (resident), with the Luhn check digit.
- **VAT number:** 15 digits that start and end with 3.
- **Mobile:** accepts `05…`, `5…`, `+966…`, `00966…`, spaces and dashes; returns E.164 and local forms.
- **Bulk check:** paste a list or open a CSV (first column), then download the results as CSV. Handy for payroll (WPS) and supplier files.
- Arabic-Indic digits accepted; error messages in Arabic and English (`MESSAGES`).
- Runs entirely in the browser. Zero dependencies, TypeScript types included.

> A number that passes these checks is well-formed. It does not prove that the account or ID exists or who owns it.

## 📦 Usage

```html
<script src="https://amenalseady11.github.io/saudi-validators/saudi-validators.js"></script>
<script>
  const r = SaudiValidators.validateIban(input.value);
  if (!r.valid) showError(SaudiValidators.MESSAGES.ar[r.error]);
</script>
```

```js
const V = require('./saudi-validators.js');

V.validateNationalId('1XXXXXXXXX');   // { valid: true, id, type: 'citizen' } or { valid: false, error: 'CHECKSUM' }
V.validateVatNumber('310122393500003'); // { valid: true, vat: '310122393500003' }
V.validateMobile('+966 50 123 4567');  // { valid: true, e164: '+966501234567', local: '0501234567' }
V.detect('SA0380000000608010167519');  // { kind: 'iban', valid: true, ... }
V.buildIban('10', '1234567890');       // a valid IBAN for test data: 'SA7910000000001234567890'
```

| Function | Returns when valid | Error codes |
|---|---|---|
| `validateIban(v)` | `iban, formatted, bankCode, bank, account` | `EMPTY NOT_SAUDI LENGTH FORMAT CHECKSUM` |
| `validateNationalId(v)` | `id, type` (`citizen` / `resident`) | `EMPTY FORMAT LENGTH PREFIX CHECKSUM` |
| `validateVatNumber(v)` | `vat` | `EMPTY FORMAT LENGTH PREFIX` |
| `validateMobile(v)` | `e164, local` | `EMPTY FORMAT LENGTH PREFIX` |
| `detect(v)` | any of the above plus `kind` | `UNKNOWN` |

## ✅ Tests

```bash
node --test
```

Covers every error code, Arabic digits and separators, every single-digit typo in a sample IBAN, an IBAN round trip for every bank code, and all mobile formats.

## 🛠️ Run the demo locally

```bash
git clone https://github.com/amenalseady11/saudi-validators.git
cd saudi-validators
python3 -m http.server 8000   # open http://localhost:8000
```

## 🤝 Contributing

Bank codes change with mergers and new banks. If you spot a missing or outdated code, please open an issue or pull request with a source.

## 📄 License

[MIT](LICENSE). إذا أفادتك المكتبة، ⭐ النجمة تساعد غيرك يلقاها.
