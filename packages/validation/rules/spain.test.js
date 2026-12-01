import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Validator } from '../src/Validator.js';
import { spanishFiscalIdError, spanishPostalCodeError, SPANISH_PROVINCES } from './spain.js';

const en = new Validator({ language: 'en' });
const es = new Validator({ language: 'es' });
const contextWith = (values) => ({ valueOf: (name) => values[name] });

describe('spanishFiscalIdError', () => {
  test('accepts NIF, NIE and CIF with their control, also in lowercase', () => {
    for (const id of ['12345678Z', 'x1234567l', 'Y1234567X', 'B12345674', 'Q2826000H', ' a58818501 ']) {
      assert.equal(spanishFiscalIdError(id), '', id);
    }
  });

  test('tells a wrong control from a wrong format', () => {
    // K, P, Q and S take a control letter; A, B, E and H, a digit
    for (const id of ['12345678A', 'B12345675', 'Q28260008', 'B1234567D']) {
      assert.equal(spanishFiscalIdError(id), 'control', id);
    }
    for (const id of ['1234567Z', 'ESB12345674', 'I1234567A', 'B-12345674']) {
      assert.equal(spanishFiscalIdError(id), 'format', id);
    }
  });
});

describe('spanishPostalCodeError', () => {
  test('5 digits starting with a province code', () => {
    assert.equal(Object.keys(SPANISH_PROVINCES).length, 52);
    assert.equal(spanishPostalCodeError('46001'), '');
    assert.equal(spanishPostalCodeError(' 28013 '), '');
    for (const code of ['4600', '460011', '53001', '00001', 'A6001']) {
      assert.equal(spanishPostalCodeError(code), 'format', code);
    }
  });

  test('belongs to the province, when it is known', () => {
    assert.equal(spanishPostalCodeError('46001', '46'), '');
    assert.equal(spanishPostalCodeError('24001', '46'), 'province');
    assert.equal(spanishPostalCodeError('24001', ''), '');
  });
});

describe('registered rules', () => {
  test('only apply in Spain when the country field is given', async () => {
    const spain = contextWith({ country_code: 'ES', province: '46' });
    const france = contextWith({ country_code: 'FR', province: '46' });

    assert.equal(await es.validateValue('XX', 'spanishFiscalId:country_code', spain), 'El CIF/NIF no tiene un formato válido.');
    assert.equal(await es.validateValue('XX', 'spanishFiscalId:country_code', france), '');
    assert.equal(
      await es.validateValue('24001', 'spanishPostalCode:country_code,province', spain),
      'El código postal 24001 no corresponde a la provincia de Valencia.',
    );
    assert.equal(await es.validateValue('24001', 'spanishPostalCode:country_code,province', france), '');
  });

  test('without a country field they always apply, with a message per reason', async () => {
    assert.equal(
      await en.validateValue('12345678A', 'spanishFiscalId', contextWith({})),
      'The control letter or digit of the tax ID is not correct.',
    );
    assert.equal(
      await en.validateValue('2400', 'spanishPostalCode', contextWith({})),
      'A Spanish postal code has 5 digits and starts with a province code (01–52).',
    );
  });
});
