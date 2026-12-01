import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Validator } from '../src/Validator.js';
import { ibanError, isValidBic, sepaMandateReferenceError } from './banking.js';

const en = new Validator({ language: 'en' });
const es = new Validator({ language: 'es' });

describe('ibanError', () => {
  test('accepts valid IBANs, also with spaces and lowercase letters', () => {
    for (const iban of ['ES9121000418450200051332', 'es91 2100 0418 4502 0005 1332', 'DE89370400440532013000']) {
      assert.equal(ibanError(iban, true), '', iban);
    }
  });

  test('tells format, check digits and countries outside SEPA apart', () => {
    assert.equal(ibanError('ES912100'), 'format');
    assert.equal(ibanError('9121000418450200051332'), 'format');
    assert.equal(ibanError('ES9121000418450200051333'), 'checkDigits');
    // Valid Brazilian IBAN: only fails when SEPA is required
    assert.equal(ibanError('BR1800000000141455123924100C2'), '');
    assert.equal(ibanError('BR1800000000141455123924100C2', true), 'sepa');
  });
});

describe('isValidBic', () => {
  test('8 or 11 uppercase characters, the first 6 letters', () => {
    for (const bic of ['CAIXESBB', 'CAIXESBBXXX', 'DEUTDEFF500']) {
      assert.equal(isValidBic(bic), true, bic);
    }
    for (const bic of ['CAIX', 'CAIXESBBXX', 'caixesbb', 'CA1XESBB']) {
      assert.equal(isValidBic(bic), false, bic);
    }
  });
});

describe('sepaMandateReferenceError', () => {
  test('accepts the characters of the SEPA standard', () => {
    for (const reference of ['MANDATE-REF-001', "A1/B2 (x)?:.,'+"]) {
      assert.equal(sepaMandateReferenceError(reference), '', reference);
    }
  });

  test('rejects length, characters and slashes', () => {
    assert.equal(sepaMandateReferenceError('a'.repeat(36)), 'length');
    assert.equal(sepaMandateReferenceError('REF_001'), 'characters');
    for (const reference of ['/REF', 'REF/', 'REF//001']) {
      assert.equal(sepaMandateReferenceError(reference), 'slash', reference);
    }
  });
});

describe('registered rules', () => {
  test('iban and iban:sepa, with a message per reason', async () => {
    assert.equal(await es.validateValue('ES9121000418450200051332', 'iban:sepa'), '');
    assert.equal(await es.validateValue('ES912100', 'iban:sepa'), 'El IBAN no tiene un formato válido.');
    assert.equal(
      await es.validateValue('ES9121000418450200051333', 'iban'),
      'El IBAN no es válido: el dígito de control no coincide.',
    );
    assert.equal(await en.validateValue('BR1800000000141455123924100C2', 'iban'), '');
    assert.equal(
      await en.validateValue('BR1800000000141455123924100C2', 'iban:sepa'),
      'The IBAN must belong to a country of the SEPA area.',
    );
  });

  test('bic and sepaMandateReference', async () => {
    assert.equal(await es.validateValue('CAIX', 'bic'), 'El BIC/SWIFT no tiene un formato válido.');
    assert.equal(
      await es.validateValue('REF//1', 'sepaMandateReference'),
      'La referencia de mandato no puede empezar ni terminar con "/", ni contener "//".',
    );
    assert.equal(
      await en.validateValue('REF_1', 'sepaMandateReference'),
      'The mandate reference has characters not allowed by the SEPA standard.',
    );
  });

  test('per-field messages override each reason', async () => {
    const validator = new Validator({
      language: 'en',
      messages: { 'account.iban.checkDigits': 'Check the IBAN digits' },
    });
    assert.equal(
      await validator.validateValue('ES9121000418450200051333', 'iban', { name: 'account' }),
      'Check the IBAN digits',
    );
  });
});
