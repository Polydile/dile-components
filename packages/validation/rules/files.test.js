import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { Validator } from '../src/Validator.js';
import { parseFileSize, formatFileSize } from './files.js';

const en = new Validator({ language: 'en' });
const es = new Validator({ language: 'es' });
const check = (value, rules) => en.validateValue(value, rules);

const fileOf = (name, type, size) => new File([new Uint8Array(size)], name, { type });
const pdf = fileOf('report.pdf', 'application/pdf', 3000);
const png = fileOf('photo.PNG', 'image/png', 2 * 1024 * 1024);

describe('file sizes', () => {
  test('parseFileSize accepts bytes and units (multiples of 1024)', () => {
    assert.equal(parseFileSize(1500), 1500);
    assert.equal(parseFileSize('500'), 500);
    assert.equal(parseFileSize('2KB'), 2048);
    assert.equal(parseFileSize('1.5 mb'), 1572864);
    assert.equal(parseFileSize('1GB'), 1024 ** 3);
    assert.ok(Number.isNaN(parseFileSize('big')));
  });

  test('formatFileSize', () => {
    assert.equal(formatFileSize(512), '512 B');
    assert.equal(formatFileSize(2048), '2 KB');
    assert.equal(formatFileSize(1572864), '1.5 MB');
  });
});

describe('file rules', () => {
  test('file: the value must be a file or a list of files', async () => {
    assert.equal(await check(pdf, 'file'), '');
    assert.equal(await check([pdf, png], 'file'), '');
    assert.equal(await check('report.pdf', 'file'), 'Select a file.');
    assert.equal(await check([pdf, 'other'], 'file'), 'Select a file.');
  });

  test('file rules skip empty values', async () => {
    assert.equal(await check(undefined, 'file|fileType:.pdf|maxFileSize:1KB'), '');
    assert.equal(await check([], 'file|maxFileSize:1KB'), '');
  });

  test('fileType uses the syntax of the accept attribute', async () => {
    assert.equal(await check(pdf, 'fileType:.pdf'), '');
    assert.equal(await check(pdf, 'fileType:application/pdf'), '');
    assert.equal(await check(png, 'fileType:image/*'), '');
    assert.equal(await check(png, 'fileType:.png,.jpg'), '');
    assert.equal(await check(pdf, 'fileType:image/*,.docx'), 'The file type is not allowed. Allowed types: image/*, .docx.');
  });

  test('maxFileSize and minFileSize, with readable sizes in the messages', async () => {
    assert.equal(await check(png, 'maxFileSize:2MB'), '');
    assert.equal(await check(png, 'maxFileSize:1MB'), 'The file must not be larger than 1 MB.');
    assert.equal(await check(pdf, [['maxFileSize', 1024]]), 'The file must not be larger than 1 KB.');
    assert.equal(await check(pdf, 'minFileSize:1KB'), '');
    assert.equal(await check(pdf, 'minFileSize:10KB'), 'The file must be at least 10 KB.');
    assert.equal(await es.validateValue(png, 'maxFileSize:1.5MB'), 'El archivo no puede ocupar más de 1.5 MB.');
  });

  test('with several files, every file must pass', async () => {
    assert.equal(await check([pdf, png], 'maxFileSize:1MB'), 'The file must not be larger than 1 MB.');
    assert.equal(await check([pdf, png], 'fileType:.pdf,image/*'), '');
  });

  test('values that are not files are ignored by the other rules', async () => {
    assert.equal(await check('existing-photo.jpg', 'fileType:.pdf|maxFileSize:1KB|image|minImageWidth:100'), '');
  });

  test('image fails for files that are not images', async () => {
    assert.equal(await check(pdf, 'image'), 'Select a valid image.');
  });
});
