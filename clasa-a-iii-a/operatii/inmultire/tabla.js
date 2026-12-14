'use strict';

const $ = selector => document.querySelector(selector);
const types = ['z u', 'zu u', 'zu z', 'zu zu', 'szu u', 'szu zu'];
const values = {
  u: Array.from({length: 8}, (_, i) => i + 2),
  z: Array.from({length: 9}, (_, i) => (i + 1) * 10),
  zu: Array.from({length: 90}, (_, i) => i + 10).filter(n => n % 10),
  szu: Array.from({length: 900}, (_, i) => i + 100).filter(n => n % 100)
};
const pools = types.map(type => {
  const [first, second] = type.split(' ').map(key => values[key]);
  return first.flatMap(a => second.filter(b => a * b <= 10000).map(b => ({a, b})));
});
let selected = 0;
let previous = new Set();

function control(parent, label, [x, y, w, h], action, toggle = true) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sprite';
  button.setAttribute('aria-label', label);
  if (toggle) button.setAttribute('aria-pressed', 'false');
  const pos = `${100*x/(1672-w)}% ${100*y/(941-h)}%`;
  const size = `${100*1672/w}% ${100*941/h}%`;
  button.style.cssText = `left:${100*x/1672}%;top:${100*y/941}%;width:${100*w/1672}%;height:${100*h/941}%;--ratio:${w}/${h};--on:url(aprins.webp) ${pos}/${size} no-repeat;--off:url(stins.webp) ${pos}/${size} no-repeat`;
  button.addEventListener('click', action);
  parent.append(button);
  return button;
}

const rows = Array.from({length: 6}, (_, i) => {
  const row = document.createElement('div');
  row.className = 'rand';
  row.style.setProperty('--x', i < 3 ? '9.1%' : '53.24%');
  row.style.setProperty('--y', `${36.34 + (i % 3) * 15.9}%`);
  row.innerHTML = '<span class="termen"></span><span class="semn">×</span><span class="termen"></span><span class="semn">=</span><input class="raspuns" inputmode="numeric" maxlength="5" autocomplete="off"><button type="button" class="ajutor-coloana"><span aria-hidden="true">▦</span><span class="indicator" role="status"></span></button>';
  const [a, , b, , answer, help] = row.children;
  const status = help.lastElementChild;
  help.addEventListener('click', () => {
    openColumnMultiplication(Number(a.textContent), Number(b.textContent), answer.value, value => {
      answer.value = value;
      status.textContent = '';
    });
  });
  answer.addEventListener('input', () => {
    answer.value = answer.value.replace(/\D/g, '');
    status.textContent = '';
  });
  $('.randuri').append(row);
  return {a, b, answer, status, help};
});

const tabs = types.map((type, i) => control($('.tipuri'), type.replace(' ', ' × '),
  [313 + i * 176, 62, 171, 69], () => {
    selected = i;
    render();
  }));

function render() {
  const available = pools[selected].filter(problem => !previous.has(problem));
  const next = new Set();
  for (const row of rows) {
    const index = Math.floor(Math.random() * available.length);
    const [problem] = available.splice(index, 1);
    next.add(problem);
    const {a, b} = problem;
    row.a.textContent = a;
    row.b.textContent = b;
    row.help.setAttribute('aria-label', `Rezolvă în coloană ${a} × ${b}`);
    row.answer.value = '';
    row.answer.setAttribute('aria-label', `Rezultat pentru ${a} × ${b}`);
    row.status.textContent = '';
    row.result = a * b;
  }
  previous = next;
  tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === selected)));
}

control($('.actiuni'), 'Verifică!', [776, 797, 167, 83], () => {
  rows.forEach(({answer, status, result}) => {
    const correct = answer.value !== '' && Number(answer.value) === result;
    status.textContent = answer.value === '' ? '' : correct ? '✓' : '✗';
    status.classList.toggle('gresit', !correct);
  });
}, false);
control($('.actiuni'), 'Următorul exercițiu', [953, 798, 276, 84], render, false);

render();
