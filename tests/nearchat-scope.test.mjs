import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { NEARCHAT_SCOPE_REPLY } from '../src/lib/nearchat.js';

const source = await readFile(new URL('../supabase/functions/neartech-customer-chat/neartech-context.ts',import.meta.url),'utf8');
const { parseNeartechAnswer, outOfScopeReply } = await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`);

test('an out-of-scope classification always produces the requested fixed reply', () => {
  for (const answer of ['', 'Unrelated facts', { nested:'Unrelated facts' }]) {
    assert.equal(parseNeartechAnswer(JSON.stringify({scope:'out_of_scope',answer})),outOfScopeReply);
  }
  assert.equal(outOfScopeReply,'Maaf, saya hanya menjawab pertanyaan sesuai yang ada di web dan layanannya.');
  assert.equal(outOfScopeReply,NEARCHAT_SCOPE_REPLY,'the visitor recommendation menu must recognize the server refusal');
});

test('in-scope answers preserve natural text, contextual follow-up questions, and line breaks', () => {
  const answer = 'NearRetail membantu mencatat stok dan transaksi toko.\nIni untuk satu toko atau beberapa cabang?';
  assert.equal(parseNeartechAnswer(JSON.stringify({scope:'neartech',answer})),answer);
  assert.equal(parseNeartechAnswer('```json\n'+JSON.stringify({scope:'neartech',answer})+'\n```'),answer);
});

test('invalid scope and unstructured output cannot leak into visitor messages', () => {
  for (const content of ['Plain answer','null','[]','{}','{"scope":"unknown","answer":"Leak"}','{"scope":"neartech","answer":" "}','{"scope":"neartech","answer":123}','prefix {"scope":"neartech","answer":"Leak"}']) {
    assert.throws(() => parseNeartechAnswer(content));
  }
});
