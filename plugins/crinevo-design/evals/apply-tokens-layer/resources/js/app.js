import { invoices } from './data.js';
const $ = (s) => document.querySelector(s);
const lang = localStorage.getItem('lang') || document.documentElement.lang;
const t = await (await fetch(`locales/${lang}.json`)).json();
document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t[e.dataset.i18n]; });
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
$('#theme').onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; localStorage.setItem('theme', n); };
function render() {
  const q = $('#q').value.toLowerCase();
  const list = invoices.filter((i) => i.client.toLowerCase().includes(q));
  $('#rows').innerHTML = list.map((i) => `<tr data-testid="row-${i.id}"><td><a href="#" data-del="${i.id}" title="${t['invoices.delete']}">✕</a></td><td>${i.client}</td><td>${i.due}</td><td><span class="badge ${i.status}">${t['status.' + i.status]}</span></td></tr>`).join('');
  $('#empty').hidden = list.length > 0;
}
$('#q').oninput = render;
$('#rows').onclick = (e) => { const id = e.target.dataset.del; if (!id) return; e.preventDefault(); if (confirm(t['invoices.confirm'])) { invoices.splice(invoices.findIndex((i) => i.id === +id), 1); render(); } };
$('#new').onclick = () => { $('#modal').hidden = false; };
$('#cancel').onclick = (e) => { e.preventDefault(); $('#modal').hidden = true; };
$('#form').onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); invoices.push({ id: Date.now(), client: f.get('client'), due: f.get('due'), status: 'open' }); $('#modal').hidden = true; render(); };
render();
