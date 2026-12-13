'use strict';

const $ = selector => document.querySelector(selector);
const groups = [
  {id: 'mult', label: 'Înmulțire', symbol: '×', on: true},
  {id: 'div', label: 'Împărțire', symbol: ':', on: false}
];
const numbers = Array.from({length: 10}, (_, i) => i + 1);
const rows = [];

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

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

function pressed(button, value) {
  button.setAttribute('aria-pressed', String(value));
}

function refresh() {
  for (const group of groups) {
    pressed(group.toggle, group.on);
    group.panel.hidden = !group.on;
    group.filters.forEach((button, i) => pressed(button, group.on && (group.mix || group.number === i + 1)));
    pressed(group.mixButton, group.on && group.mix);
    pressed(group.lockButton, group.on && group.locked);
  }
}

function addRow(group, slot, a, b, result) {
  const node = document.createElement('div');
  node.className = 'rand ' + group.id;
  node.style.setProperty('--x', slot < 3 ? '12.3%' : '56.6%');
  node.style.setProperty('--y', `${39.8 + (slot % 3) * 15.3}%`);
  node.innerHTML = '<span class="a"></span><span class="b"></span><input class="raspuns" inputmode="numeric" maxlength="3" autocomplete="off"><button type="button" class="ajutor"></button><span class="indicator" role="status"></span>';
  const [left, right, answer, help, indicator] = node.children;
  left.textContent = a;
  right.textContent = b;
  answer.setAttribute('aria-label', `Rezultat pentru ${a} ${group.symbol} ${b}`);
  help.setAttribute('aria-label', group.id === 'mult' ? 'Rezolvă prin adunare repetată' : 'Rezolvă prin scădere repetată');
  help.setAttribute('aria-haspopup', 'dialog');
  const row = {group, a, b, result, answer, indicator};
  rows.push(row);
  answer.addEventListener('input', () => {
    answer.value = answer.value.replace(/\D/g, '');
    indicator.textContent = '';
  });
  help.addEventListener('click', () => openHelp(row));
  $('.randuri').append(node);
}

function render(advance = false) {
  const active = groups.filter(group => group.on);
  const count = active.length === 2 ? 3 : 6;
  rows.length = 0;
  $('.randuri').replaceChildren();
  active.forEach((group, side) => {
    if (advance && !group.locked && !group.mix) {
      group.number = shuffle(numbers.filter(n => n !== group.number))[0];
    }
    if (group.mix && (!group.locked || group.plan.length !== count)) {
      group.plan = shuffle(numbers).slice(0, count);
    }
    const selected = group.mix ? group.plan : Array(count).fill(group.number);
    shuffle(numbers).slice(0, count).forEach((value, i) => {
      const n = selected[i];
      const product = value * n;
      if (group.id === 'mult') addRow(group, side * 3 + i, value, n, product);
      else addRow(group, side * 3 + i, product, n, value);
    });
  });
  refresh();
}

groups.forEach((group, side) => {
  Object.assign(group, {number: 1, mix: false, locked: false, plan: [], panel: $('#filtre-' + group.id)});
  group.toggle = control($('.moduri'), group.label, side ? [830, 7, 268, 146] : [568, 7, 263, 146], () => {
    if (group.on && groups.filter(g => g.on).length === 1) return;
    group.on = !group.on;
    render();
  });
  group.filters = numbers.map((n, i) => control(group.panel, group.symbol + n,
    [(side ? 1110 : 38) + (i % 5) * 106, i < 5 ? 35 : 105, 101, 69], () => {
      group.number = n;
      group.mix = false;
      render();
    }));
  group.mixButton = control(group.panel, 'MIX ' + group.label, [side ? 1546 : 34, 181, 90, 62], () => {
    group.mix = !group.mix;
    group.plan = [];
    render();
  });
  group.lockButton = control(group.panel, 'Lacăt ' + group.label, [side ? 1549 : 36, 245, 80, 104], () => {
    group.locked = !group.locked;
    refresh();
  });
});

control($('.actiuni'), 'Verifică!', [700, 785, 225, 109], () => {
  for (const {answer, result, indicator} of rows) {
    const correct = answer.value !== '' && Number(answer.value) === result;
    indicator.textContent = answer.value === '' ? '' : correct ? '✓' : '✗';
    indicator.classList.toggle('gresit', !correct);
  }
}, false);
control($('.actiuni'), 'Următorul exercițiu', [940, 785, 375, 108], () => render(true), false);

const multiplication = $('#dialog-mult');
const division = $('#dialog-div');
const factors = [...multiplication.querySelectorAll('.factor')];
const sum = $('#suma');
const quotient = $('#cat');
const steps = $('#pasi');
const divisor = $('#impartitor');
let current;
let selected;
let count;
let remaining;

function openHelp(row) {
  current = row;
  if (row.group.id === 'mult') {
    selected = -1;
    count = 0;
    sum.textContent = '';
    $('#gata').disabled = true;
    factors.forEach((button, i) => {
      button.textContent = i ? row.b : row.a;
      pressed(button, false);
    });
    multiplication.showModal();
  } else {
    remaining = row.a;
    steps.replaceChildren();
    quotient.value = '';
    $('#gata-div').disabled = true;
    divisor.disabled = false;
    $('#deimpartit').textContent = row.a;
    divisor.textContent = row.b;
    divisor.setAttribute('aria-label', 'Scade ' + row.b);
    division.showModal();
    divisor.focus();
  }
}

function copyAnswer(dialog, value) {
  current.answer.value = value;
  current.indicator.textContent = '';
  dialog.close();
}

factors.forEach((button, i) => button.addEventListener('click', () => {
  count = selected === i ? count + 1 : 1;
  selected = i;
  const factor = Number(button.textContent);
  factors.forEach((item, index) => pressed(item, i === index));
  const terms = Array(count).fill(factor).join(' + ');
  sum.textContent = count > 1 ? terms + ' = ' + factor * count : terms;
  sum.scrollTop = sum.scrollHeight;
  $('#gata').disabled = false;
}));
$('#gata').addEventListener('click', () => copyAnswer(multiplication, Number(factors[selected].textContent) * count));
$('#inchide').addEventListener('click', () => multiplication.close());

divisor.addEventListener('click', () => {
  const b = current.b;
  if (remaining < b) return;
  const step = document.createElement('li');
  step.textContent = remaining + ' − ' + b + ' = ' + (remaining - b);
  remaining -= b;
  steps.append(step);
  if (remaining < b) {
    divisor.disabled = true;
    quotient.focus();
  }
});
quotient.addEventListener('input', () => {
  quotient.value = quotient.value.replace(/\D/g, '');
  $('#gata-div').disabled = !quotient.value;
});
$('#gata-div').addEventListener('click', () => copyAnswer(division, Number(quotient.value)));
$('#inchide-div').addEventListener('click', () => division.close());

render();
