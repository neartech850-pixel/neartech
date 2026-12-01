import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
let server, auth, landing, widget;
const el = React.createElement;
before(async () => {
  server = await createServer({ server:{ middlewareMode:true }, appType:'custom' });
  auth = await server.ssrLoadModule('/src/pages/admin/chat/NearChatAdminAuth.jsx');
  landing = await server.ssrLoadModule('/src/pages/Landing/BlueLanding.jsx');
  widget = await server.ssrLoadModule('/src/components/chat/NearChatWidget.jsx');
});
after(async () => { await server?.close(); });
test('homepage contains one public launcher and the closed panel does not take focus', () => {
  const markup = renderToStaticMarkup(el(MemoryRouter,null,el(landing.default)));
  assert.equal((markup.match(/Buka chat Neartech/g) || []).length,1);
  assert.equal(markup.includes('id="nearchat-panel"'),false);
  assert.equal(markup.includes('id="nearchat-message"'),false);
});
test('admin login route has an accessible credential form and no chat data', () => {
  const markup = renderToStaticMarkup(el(MemoryRouter,{initialEntries:['/admin/chat/login']},el(Routes,null,
    el(Route,{path:'/admin/chat',element:el(auth.NearChatAdminRoot)},el(Route,{path:'login',element:el(auth.NearChatAdminLogin)})))));
  assert.ok(markup.includes('Masuk ke NearChat'));
  assert.ok(markup.includes('nca-email')); assert.ok(markup.includes('nca-password'));
  assert.equal(markup.includes('nca-conversation-list'),false);
});
test('an open widget asks only for a name before showing chat or optional email controls', () => {
  const markup=renderToStaticMarkup(el(widget.default,{initialOpen:true}));
  assert.ok(markup.includes('nearchat-name'));
  assert.equal(markup.includes('id="nearchat-email"'),false);
  assert.equal(markup.includes('type="email"'),false);
  assert.ok(markup.includes('Mulai Chat'));
  assert.equal(markup.includes('id="nearchat-message"'),false);
  assert.equal(markup.includes('Bicara dengan Admin'),false);
  assert.equal(markup.includes('nearchat-questions'),false);
  assert.equal(markup.includes('Failed to send'),false);
  assert.equal(markup.includes('nc-messages'),false);
  assert.equal(markup.includes('nc-widget-intro'),false);
  assert.equal(markup.includes('Halo, selamat datang'),false);
  assert.ok(markup.includes('data-view="profile"'));
});
test('a remembered session resumes without asking for a name and waits for server validation', () => {
  const oldWindow=globalThis.window;
  const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  globalThis.window={};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>key.includes('session')?JSON.stringify({conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:true,profile_complete:true,guest_name:'Dina'}):null}});
  try {
    const markup=renderToStaticMarkup(el(widget.default,{initialOpen:true}));
    assert.equal(markup.includes('nearchat-name'),false);
    assert.equal(markup.includes('type="email"'),false);
    assert.ok(markup.includes('Melanjutkan percakapan'));
    assert.ok(markup.includes('data-view="restoring"'));
    assert.equal(markup.includes('id="nearchat-message"'),false);
    assert.equal(markup.includes('Bicara dengan Admin'),false);
    assert.equal(markup.includes('nearchat-questions'),false);
    assert.equal(markup.includes('nc-messages'),false);
  }finally{
    if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;
    if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete globalThis.localStorage;
  }
});
test('an unstarted cached session cannot bypass the name form with a forged completion flag', () => {
  const oldWindow=globalThis.window;
  const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  globalThis.window={};
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>key.includes('session')?JSON.stringify({conversation_id:'11111111-1111-4111-8111-111111111111',guest_token:'a'.repeat(64),started:false,profile_complete:true,guest_name:'Dina'}):null}});
  try {
    const markup=renderToStaticMarkup(el(widget.default,{initialOpen:true}));
    assert.ok(markup.includes('data-view="profile"'));
    assert.ok(markup.includes('nearchat-name'));
    assert.equal(markup.includes('id="nearchat-message"'),false);
  } finally {
    if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;
    if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete globalThis.localStorage;
  }
});
test('protected route does not render inbox, statistics, messages, or composer before authorization', () => {
  const markup = renderToStaticMarkup(el(MemoryRouter,{initialEntries:['/admin/chat']},el(Routes,null,
    el(Route,{path:'/admin/chat',element:el(auth.NearChatAdminRoot)},el(Route,{index:true,element:el(auth.RequireChatAdmin,null,el('div',null,'PRIVATE_INBOX_DATA'))})))));
  assert.ok(markup.includes('Memeriksa akses admin'));
  assert.equal(markup.includes('PRIVATE_INBOX_DATA'),false);
});
