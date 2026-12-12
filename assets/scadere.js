'use strict';

const $ = selector => document.querySelector(selector);
const form = $('#operands');
const board = $('#calculation');
const feedback = $('#feedback');
const descazut = $('#descazut');
const scazator = $('#scazator');
const columns = Number(board.dataset.columns);
const orders = ['unități', 'zeci', 'sute', 'unități de mii', 'zeci de mii', 'sute de mii', 'unități de milioane'];
let inputs = [];
let solution;
let shown;

function digits(value, width) {
  return String(value).padStart(width, '0').split('').map(Number);
}

function borrowSources(upper, lower) {
  const sources = new Set();
  for (let column = upper.length - 1; column > 0; column--) {
    const outgoing = Number(sources.has(column));
    if (upper[column] - outgoing < lower[column]) sources.add(column - 1);
  }
  return sources;
}

function element(parent, tag, klass, column) {
  const node = document.createElement(tag);
  node.className = klass;
  if (column !== undefined) node.style.gridColumn = column + 1;
  parent.append(node);
  return node;
}

function render(a, b) {
  shown = [a, b];
  solution = a - b;
  const extra = Number(String(a).length > columns);
  const width = columns + extra;
  const upper = digits(a, width);
  const lower = digits(b, width);
  const sources = borrowSources(upper, lower);
  const hints = new Map();
  const upperCells = new Map();
  const transferred = new Set();
  board.replaceChildren();
  board.style.setProperty('--columns', width);
  feedback.textContent = '';
  inputs = [];

  const hintRow = element(board, 'div', 'row hints');
  for (const source of sources) {
    const hint = element(hintRow, 'span', 'borrow', source + 1);
    hint.setAttribute('aria-hidden', 'true');
    element(hint, 'span', 'ten').textContent = '10';
    hints.set(source + 1, hint);
  }

  const upperRow = element(board, 'div', 'row');
  upper.forEach((value, i) => {
    const source = sources.has(i);
    const cell = element(upperRow, source ? 'button' : 'span', 'cell' + (source ? ' raised' : ''), i);
    upperCells.set(i, cell);
    cell.textContent = i < width - String(a).length && !source ? '' : value;
    if (!source) return;
    cell.type = 'button';
    cell.setAttribute('aria-label', 'Împrumută de la ordinul ' + orders[width - i - 1]);
    cell.addEventListener('click', () => {
      if (transferred.has(i)) return;
      if (upper[i] === 0) {
        feedback.textContent = 'Împrumută mai întâi din coloana din stânga.';
        upperCells.get(i - 1)?.focus();
        return;
      }
      transferred.add(i);
      upper[i]--;
      upper[i + 1] += 10;
      cell.textContent = upper[i] % 10;
      cell.classList.remove('raised');
      cell.disabled = true;
      upperCells.get(i + 1).textContent = upper[i + 1] % 10;
      if (hints.has(i) && upper[i] < 10) hints.get(i).classList.add('passed');
      hints.get(i + 1).classList.add('active');
      feedback.textContent = '10 la ordinul ' + orders[width - i - 2] + '.';
      const next = sources.has(i + 1) && !transferred.has(i + 1) ? upperCells.get(i + 1) : inputs[inputs.length - 1];
      next.focus();
    });
  });
  element(upperRow, 'span', 'sign', width).textContent = '−';

  const lowerRow = element(board, 'div', 'row');
  const resultRow = element(board, 'div', 'row result');
  for (let i = extra; i < width; i++) {
    element(lowerRow, 'span', 'cell', i).textContent = i < width - String(b).length ? '' : lower[i];
    const input = element(resultRow, 'input', 'cell', i);
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Rezultat, ' + orders[width - i - 1]);
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(-1);
      input.removeAttribute('aria-invalid');
      feedback.textContent = '';
      if (input.value) inputs[i - extra - 1]?.focus();
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') check();
    });
    inputs.push(input);
  }
}

function check() {
  const answer = inputs.map(input => input.value).join('');
  const first = inputs.findIndex(input => input.value);
  const gap = first < 0 ? inputs[inputs.length - 1] : inputs.slice(first).find(input => !input.value);
  if (gap) {
    feedback.textContent = 'Completează cifrele rezultatului, începând de la unități.';
    gap.focus();
    return;
  }
  const correct = Number(answer) === solution;
  inputs.forEach(input => input.setAttribute('aria-invalid', String(!correct)));
  feedback.textContent = correct ? 'Corect!' : 'Mai încearcă!';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const a = Number(descazut.value);
  const b = Number(scazator.value);
  if (b > a || a - b >= 10 ** columns) {
    feedback.textContent = 'Alege un scăzător cel mult egal cu descăzutul și un rezultat care încape în căsuțe.';
    scazator.focus();
    return;
  }
  render(a, b);
});
$('#check').addEventListener('click', check);
$('#reset').addEventListener('click', () => render(...shown));
render(Number(descazut.value), Number(scazator.value));
