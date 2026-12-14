// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const V = require('../saudi-validators.js');

// Build a 10-digit ID with a correct Luhn check digit (test data only).
function makeId(first9) {
  for (let c = 0; c <= 9; c++) if (V.validateNationalId(first9 + c).valid) return first9 + c;
  throw new Error('no check digit');
}

test('IBAN: valid example with bank lookup', () => {
  const r = V.validateIban('SA03 8000 0000 6080 1016 7519');
  assert.strictEqual(r.valid, true);
  assert.strictEqual(r.iban, 'SA0380000000608010167519');
  assert.strictEqual(r.formatted, 'SA03 8000 0000 6080 1016 7519');
  assert.strictEqual(r.bankCode, '80');
  assert.strictEqual(r.bank.en, 'Al Rajhi Bank');
  assert.strictEqual(r.account, '000000608010167519');
});

test('IBAN: accepts lower case, dashes and Arabic digits', () => {
  assert.ok(V.validateIban('sa03-8000-0000-6080-1016-7519').valid);
  assert.ok(V.validateIban('SA٠٣٨٠٠٠٠٠٠٠٦٠٨٠١٠١٦٧٥١٩').valid);
});

test('IBAN: errors', () => {
  assert.strictEqual(V.validateIban('').error, 'EMPTY');
  assert.strictEqual(V.validateIban('AE070331234567890123456').error, 'NOT_SAUDI');
  assert.strictEqual(V.validateIban('SA038000000060801016751').error, 'LENGTH');
  assert.strictEqual(V.validateIban('SA0380000000608010167518').error, 'CHECKSUM');
  assert.strictEqual(V.validateIban('SA03800000006080101675!9').error, 'FORMAT');
});

test('IBAN: every single-digit typo is caught', () => {
  const good = 'SA0380000000608010167519';
  for (let i = 2; i < good.length; i++) {
    for (let d = 0; d <= 9; d++) {
      if (String(d) === good[i]) continue;
      const bad = good.slice(0, i) + d + good.slice(i + 1);
      assert.strictEqual(V.validateIban(bad).valid, false, bad);
    }
  }
});

test('IBAN: buildIban round trip for every known bank', () => {
  for (const code of Object.keys(V.BANKS)) {
    const iban = V.buildIban(code, '1234567890');
    const r = V.validateIban(iban);
    assert.ok(r.valid, iban);
    assert.strictEqual(r.bank, V.BANKS[code]);
  }
  assert.strictEqual(V.validateIban(V.buildIban('99', '1')).bank, null); // unknown bank, still a valid IBAN
});

test('National ID / Iqama', () => {
  const citizen = makeId('100000000');
  const resident = makeId('212345678');
  assert.deepStrictEqual(V.validateNationalId(citizen), { valid: true, id: citizen, type: 'citizen' });
  assert.strictEqual(V.validateNationalId(resident).type, 'resident');
  const wrong = citizen.slice(0, 9) + ((Number(citizen[9]) + 1) % 10);
  assert.strictEqual(V.validateNationalId(wrong).error, 'CHECKSUM');
  assert.strictEqual(V.validateNationalId('3123456789').error, 'PREFIX');
  assert.strictEqual(V.validateNationalId('12345').error, 'LENGTH');
  assert.strictEqual(V.validateNationalId('12345678a9').error, 'FORMAT');
});

test('VAT number', () => {
  assert.ok(V.validateVatNumber('310122393500003').valid);
  assert.strictEqual(V.validateVatNumber('210122393500003').error, 'PREFIX');
  assert.strictEqual(V.validateVatNumber('310122393500004').error, 'PREFIX');
  assert.strictEqual(V.validateVatNumber('31012239350003').error, 'LENGTH');
});

test('Mobile numbers in every common form', () => {
  for (const v of ['0501234567', '501234567', '+966501234567', '00966501234567', '+966 50 123 4567', '٠٥٠١٢٣٤٥٦٧', '966-50-123-4567']) {
    assert.deepStrictEqual(V.validateMobile(v), { valid: true, e164: '+966501234567', local: '0501234567' }, v);
  }
  assert.strictEqual(V.validateMobile('0112345678').error, 'PREFIX');
  assert.strictEqual(V.validateMobile('05012345').error, 'LENGTH');
});

test('detect()', () => {
  assert.strictEqual(V.detect('SA0380000000608010167519').kind, 'iban');
  assert.strictEqual(V.detect('310122393500003').kind, 'vat');
  assert.strictEqual(V.detect(makeId('100000000')).kind, 'nationalId');
  assert.strictEqual(V.detect('0501234567').kind, 'mobile');
  assert.strictEqual(V.detect('hello').kind, 'unknown');
});
