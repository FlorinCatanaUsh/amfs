'use strict';

const $ = selector => document.querySelector(selector);
const shuffle = list => {
  const values = [...list];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
};
const secondGrade = $('.tabla').dataset.grade === '2';
const types = secondGrade
  ? ['u u', 'z z', 's s', 'szu u', 'szu zu', 'szu szu']
  : ['u u', 'z u', 'z z', 'zu u', 'zu z', 'zu zu'];
const values = {
  u: Array.from({length: 10}, (_, i) => i),
  z: Array.from({length: 9}, (_, i) => (i + 1) * 10),
  zu: Array.from({length: 90}, (_, i) => i + 10).filter(n => n % 10),
  s: Array.from({length: 9}, (_, i) => (i + 1) * 100),
  szu: Array.from({length: 900}, (_, i) => i + 100).filter(n => n % 100)
};
const groups = [
  {id: 'plus', symbol: '+', name: 'ADUNARE', on: true},
  {id: 'minus', symbol: '−', name: 'SCĂDERE', on: false}
];

function acrossOrders(a, b, add) {
  while (a || b) {
    if (add ? a % 10 + b % 10 >= 10 : a % 10 < b % 10) return true;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return false;
}

function makePools(group) {
  return types.map((type, index) => {
    const [left, right] = type.split(' ').map(key => values[key]);
    const pools = [[], []];
    const seen = [0, 0];
    const minuends = secondGrade && group.id === 'minus' && type.startsWith('szu ') ? [...left, 1000] : left;
    for (const a of minuends) {
      for (const b of right) {
        const add = group.id === 'plus';
        const result = add ? a + b : a - b;
        if (result < 0 || result > (secondGrade ? (add ? 1000 : 999) : 100)) continue;
        const carry = add && index === 0 ? result > 10
          : secondGrade ? acrossOrders(a, b, add)
          : add ? a % 10 + b % 10 >= 10 : a % 10 < b % 10;
        const mode = Number(carry);
        const pool = pools[mode];
        const count = ++seen[mode];
        const position = !secondGrade || count <= 240 ? count - 1 : Math.floor(Math.random() * count);
        if (!secondGrade || position < 240) pool[position] = {a, b, result, symbol: group.symbol, carry};
      }
    }
    return pools;
  });
}

function sprite(parent, label, box, action, toggle = true) {
  const [x,y,w,h] = box;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sprite';
  button.setAttribute('aria-label', label);
  if (toggle) button.setAttribute('aria-pressed', 'false');
  const position = `${100*x/(1672-w)}% ${100*y/(941-h)}%`;
  const size = `${100*1672/w}% ${100*941/h}%`;
  button.style.cssText = `left:${100*x/1672}%;top:${100*y/941}%;width:${100*w/1672}%;height:${100*h/941}%;--ratio:${w}/${h};--sprite:url(aprins.webp) ${position}/${size} no-repeat;--stins:url(stins.webp) ${position}/${size} no-repeat`;
  button.addEventListener('click', action);
  parent.append(button);
  return button;
}

const pressed = (button, value) => button.setAttribute('aria-pressed', String(Boolean(value)));
const columns = [...document.querySelectorAll('.coloana')];
const rows = columns.flatMap((column, j) => Array.from({length: 3}, (_, i) => {
  const row = document.createElement('div');
  row.className = 'exercitiu';
  row.style.left = j ? '56.58%' : '12.56%';
  row.style.top = `${40.62 + 13.95 * i}%`;
  row.innerHTML = '<span class="termen"></span><span></span><span class="termen"></span><span class="egal">=</span><button type="button" class="raspuns" aria-haspopup="dialog"></button><span class="indicator" role="status"></span>';
  const [a, sign, b, , answer, indicator] = row.children;
  const slot = {a, sign, b, answer, indicator, exercise: null};
  answer.addEventListener('click', () => openCalculation(slot));
  column.append(row);
  return slot;
}));

function plan(group, count) {
  if (!group.mix) return Array.from({length: count}, () => [group.type, group.mode]);
  const all = types.map((_, i) => i);
  const variants = group.pools.map((pools, i) => pools[1].length ? i : -1).filter(i => i >= 0);
  // A group of three alternates between one and two exercises in the second mode.
  const secondModeCount = count === 6 ? 3 : 1 + Number(group.moreCarry);
  const chosenCarry = shuffle(variants).slice(0, secondModeCount);
  group.moreCarry = !group.moreCarry;
  const ordinary = all.filter(i => !chosenCarry.includes(i) && group.pools[i][0].length);
  return shuffle([
    ...chosenCarry.map(i => [i, 1]),
    ...shuffle(ordinary).slice(0, count - chosenCarry.length).map(i => [i, 0])
  ]);
}

function refreshControls() {
  groups.forEach(group => {
    pressed(group.toggle, group.on);
    group.panel.hidden = !group.on;
    group.typeButtons.forEach((button, i) => pressed(button, group.on && (group.mix ? group.plan.some(([type]) => type === i) : i === group.type)));
    group.modeButtons.forEach((button, i) => {
      button.disabled = !group.mix && !group.pools[group.type][i].length;
      pressed(button, group.on && (group.mix ? group.plan.some(([,mode]) => mode === i) : i === group.mode));
    });
    pressed(group.mixButton, group.on && group.mix);
    pressed(group.lockButton, group.on && group.locked);
  });
}

function render(advance = false) {
  const active = groups.filter(group => group.on);
  let exercises = [];
  for (const group of active) {
    const count = active.length === 1 ? 6 : 3;
    if (advance && !group.locked && !group.mix) {
      group.type = shuffle(types.map((_, i) => i).filter(i => i !== group.type))[0];
      group.mode = shuffle([0,1].filter(i => group.pools[group.type][i].length))[0];
    }
    if (!group.locked || group.plan.length !== count) group.plan = plan(group, count);
    const used = new Set();
    exercises.push(...group.plan.map(([type, mode]) => {
      const exercise = shuffle(group.pools[type][mode]).find(item => !used.has(item));
      used.add(exercise);
      return exercise;
    }));
  }
  rows.forEach((row, i) => {
    const exercise = exercises[i];
    row.exercise = exercise;
    row.a.textContent = exercise.a;
    row.sign.textContent = exercise.symbol;
    row.b.textContent = exercise.b;
    row.answer.textContent = '';
    row.answer.setAttribute('aria-label', `Scrie rezultatul pentru ${exercise.a} ${exercise.symbol} ${exercise.b}`);
    row.indicator.textContent = '';
    row.indicator.classList.remove('gresit');
  });
  refreshControls();
}

groups.forEach((group, side) => {
  const offset = side ? 1068 : 0;
  Object.assign(group, {type:0, mode:0, mix:false, locked:false, moreCarry:false, plan:[], pools:makePools(group)});
  group.panel = $(`#config-${group.id}`);
  group.toggle = sprite($('.moduri'), group.name, side ? [832,21,266,145] : [568,21,264,145], () => {
    if (group.on && groups.filter(item => item.on).length === 1) return;
    group.on = !group.on;
    render();
  });
  group.typeButtons = types.map((type, i) => sprite(group.panel.querySelector('.tipuri'), type.replace(' ', group.symbol), [40 + offset + i*89,44,85,43], () => {
    group.mix = false;
    group.type = i;
    if (!group.pools[i][group.mode].length) group.mode = 1 - group.mode;
    group.plan = [];
    render();
  }));
  const modeBoxes = side ? [[1113,98,224,69],[1406,98,219,69]] : [[34,96,257,72],[295,96,266,72]];
  const modeLabels = side ? ['fără împrumut','cu împrumut'] : ['fără trecere peste ordin','cu trecere peste ordin'];
  const options = group.panel.querySelector('.optiuni');
  group.modeButtons = modeBoxes.map((box, mode) => sprite(options, modeLabels[mode], box, () => {
    if (!group.pools[group.type][mode].length) return;
    group.mode = mode;
    group.mix = false;
    group.plan = [];
    render();
  }));
  group.mixButton = sprite(options, `MIX ${group.name.toLowerCase()}`, [side ? 1547 : 34,180,89,65], () => {
    group.mix = !group.mix;
    group.plan = [];
    render();
  });
  group.lockButton = sprite(options, `Fixează tipurile pentru ${group.name.toLowerCase()}`, [side ? 1549 : 36,246,79,103], () => {
    group.locked = !group.locked;
    refreshControls();
  });
});

sprite($('.actiuni'), 'Verifică!', [700,784,225,110], () => {
  rows.forEach(({answer, exercise, indicator}) => {
    if (!answer.textContent) return;
    const correct = Number(answer.textContent) === exercise.result;
    indicator.textContent = correct ? '✓' : '✗';
    indicator.classList.toggle('gresit', !correct);
  });
}, false);
sprite($('.actiuni'), 'Următorul exercițiu', [940,785,375,107], () => render(true), false);

const dialog = $('#sablon');
const grid = $('#grila');
const message = $('#mesaj');
const hint = $('#indiciu');
let workingRow;
let cells = [];

function openCalculation(row) {
  workingRow = row;
  const {a,b,result,symbol,carry} = row.exercise;
  if (symbol === '+') {
    window.deschideAdunarea({a, b, showCarry: carry, answer: row.answer.textContent, onDone: value => {
      row.answer.textContent = value;
      row.indicator.textContent = '';
      row.indicator.classList.remove('gresit');
    }});
    return;
  }
  if (secondGrade) {
    openHundredsCalculation(row);
    return;
  }
  const subtraction = symbol === '−';
  const terms = [String(a), String(b)];
  const width = Math.max(subtraction ? 2 : 1, ...terms.map(n => n.length), String(result).length);
  if (subtraction) terms[0] = terms[0].padStart(width, ' ');
  grid.replaceChildren();
  grid.style.setProperty('--coloane', width);
  message.hidden = true;
  const needsBorrow = subtraction && carry;
  dialog.classList.toggle('imprumut-ilustrat', subtraction);
  dialog.classList.toggle('adunare-dialog', symbol === '+');
  grid.classList.remove('imprumut-aplicat');
  hint.textContent = 'Începe cu unitățile, din dreapta.';
  let borrowed;
  if (subtraction) {
    const borrowRow = document.createElement('div');
    borrowRow.className = 'rand imprumut';
    borrowed = document.createElement('span');
    borrowed.className = 'zece-imprumutata';
    borrowed.style.gridColumn = width;
    borrowed.setAttribute('role', 'status');
    borrowRow.append(borrowed);
    grid.append(borrowRow);
  }
  let carryCell;
  if (symbol === '+' && carry && a % 10 + b % 10 >= 10) {
    const carryRow = document.createElement('div');
    carryRow.className = 'rand';
    carryCell = document.createElement('span');
    carryCell.className = 'transport';
    carryCell.style.gridColumn = width - 1;
    carryCell.setAttribute('role', 'status');
    carryRow.append(carryCell);
    grid.append(carryRow);
  }
  const updateCarry = value => {
    if (!carryCell) return;
    const correct = value === String(result % 10);
    carryCell.classList.toggle('aprins', correct);
    carryCell.textContent = correct ? '1' : '';
  };
  terms.forEach((term, line) => {
    const lineElement = document.createElement('div');
    lineElement.className = 'rand';
    [...term].forEach((digit, index) => {
      const column = width - term.length + index + 1;
      const isBorrowSource = subtraction && line === 0 && column === width - 1;
      const cell = document.createElement(isBorrowSource ? 'button' : 'span');
      cell.className = 'patrat';
      cell.style.gridColumn = column;
      cell.textContent = digit;
      if (isBorrowSource) {
        cell.type = 'button';
        cell.classList.add('zecile-imprumutului');
        cell.setAttribute('aria-label', 'Zecile descăzutului' + (digit.trim() ? ': ' + digit : ''));
        cell.addEventListener('click', () => {
          if (cell.disabled) return;
          if (!needsBorrow) {
            message.textContent = 'Poți scădea unitățile direct.';
            message.hidden = false;
            return;
          }
          message.hidden = true;
          const remaining = Number(digit) - 1;
          cell.textContent = String(remaining);
          cell.disabled = true;
          grid.classList.add('imprumut-aplicat');
          cell.setAttribute('aria-label', `Zeci rămase: ${remaining}`);
          borrowed.classList.add('vizibil');
          borrowed.textContent = '10';
          hint.textContent = 'Adaugă 10 la unitățile de sus, apoi scade.';
          cells[width - 1].focus();
        });
      }
      lineElement.append(cell);
    });
    if (line === 0) {
      const operator = document.createElement('span');
      operator.className = 'plus';
      operator.style.gridColumn = width + 1;
      operator.textContent = symbol;
      lineElement.append(operator);
    }
    grid.append(lineElement);
  });
  const resultLine = document.createElement('div');
  resultLine.className = 'rand rezultat';
  const previous = row.answer.textContent.padStart(width, ' ');
  cells = Array.from({length:width}, (_, i) => {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.className = 'cifra';
    input.value = previous[i].trim();
    input.setAttribute('aria-label', ['Unități','Zeci','Sute'][width-i-1]);
    const units = i === width - 1;
    if (units) updateCarry(input.value);
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g,'').slice(-1);
      message.hidden = true;
      if (units) updateCarry(input.value);
      if (input.value && i) cells[i-1].focus();
    });
    resultLine.append(input);
    return input;
  });
  grid.append(resultLine);
  dialog.showModal();
  cells[width - 1].focus();
}

function openHundredsCalculation(row) {
  const {a, b, result, symbol, carry} = row.exercise;
  const subtraction = symbol === '−';
  const width = Math.max(3, String(a).length, String(b).length, String(result).length);
  const extra = Number(subtraction && a === 1000);
  const upper = [...String(a).padStart(width, '0')].map(Number);
  const lower = [...String(b).padStart(width, '0')].map(Number);
  const orders = ['unități', 'zeci', 'sute', 'mii'];
  const sources = new Set();
  const used = new Set();
  if (subtraction) {
    for (let i = width - 1; i > 0; i--) {
      if (upper[i] - Number(sources.has(i)) < lower[i]) sources.add(i - 1);
    }
  }

  dialog.classList.remove('imprumut-ilustrat');
  dialog.classList.add('adunare-dialog');
  grid.replaceChildren();
  grid.style.setProperty('--coloane', width);
  message.hidden = true;
  const addRow = () => {
    const node = document.createElement('div');
    node.className = 'rand';
    grid.append(node);
    return node;
  };
  const cell = (parent, tag, klass, i, value = '') => {
    const node = document.createElement(tag);
    node.className = klass;
    node.style.gridColumn = i + 1;
    node.textContent = value;
    parent.append(node);
    return node;
  };
  const hintRow = addRow();
  if (subtraction) hintRow.classList.add('imprumut');
  const markers = new Map();
  let incoming = 0;
  for (let i = width - 1; i > 0; i--) {
    const sum = upper[i] + lower[i] + incoming;
    incoming = Number(sum >= 10);
    if (subtraction || (carry && incoming)) {
      const marker = cell(hintRow, 'span', subtraction ? 'imprumut-indiciu' : 'transport', subtraction ? i : i - 1, subtraction ? '10' : '');
      marker.setAttribute('aria-hidden', 'true');
      markers.set(subtraction ? i : i - 1, marker);
    }
  }
  if (!markers.size) hintRow.hidden = true;

  const firstRow = addRow();
  const upperCells = upper.map((digit, i) => {
    const button = subtraction && i < width - 1;
    const value = i < width - String(a).length ? '' : digit;
    const node = cell(firstRow, button ? 'button' : 'span', 'patrat', i, value);
    if (button) {
      node.type = 'button';
      node.classList.add('zecile-imprumutului');
      node.setAttribute('aria-label', 'Descăzut, ' + orders[width - i - 1] + (value === '' ? '' : ': ' + value));
      node.addEventListener('click', () => {
        if (!sources.has(i) || used.has(i)) return;
        if (!upper[i]) {
          upperCells[i - 1]?.focus();
          return;
        }
        used.add(i);
        upper[i]--;
        upper[i + 1] += 10;
        node.textContent = upper[i] % 10;
        node.disabled = true;
        node.setAttribute('aria-label', orders[width - i - 1] + ': ' + node.textContent);
        upperCells[i + 1].textContent = upper[i + 1] % 10;
        if (upper[i] < 10) markers.get(i)?.classList.add('transmis');
        markers.get(i + 1).classList.add('aprins');
        const next = sources.has(i + 1) && !used.has(i + 1) ? upperCells[i + 1] : cells[cells.length - 1];
        next.focus();
      });
    }
    return node;
  });
  cell(firstRow, 'span', 'plus', width, symbol);
  const secondRow = addRow();
  [...String(b)].forEach((digit, i, digits) => cell(secondRow, 'span', 'patrat', width - digits.length + i, digit));
  const resultRow = addRow();
  resultRow.classList.add('rezultat');
  const previous = row.answer.textContent.padStart(width - extra, ' ');
  const resultDigits = String(result).padStart(width, ' ');
  const updateMarkers = () => {
    if (subtraction) return;
    let available = true;
    for (let i = width - 1; i > 0; i--) {
      const marker = markers.get(i - 1);
      const dependsOnPrevious = markers.has(i);
      if (marker) {
        available = (!dependsOnPrevious || available) && cells[i].value === resultDigits[i];
        marker.textContent = available ? '1' : '';
        marker.classList.toggle('aprins', available);
      }
    }
  };
  cells = Array.from({length: width - extra}, (_, index) => {
    const i = index + extra;
    const input = cell(resultRow, 'input', 'cifra', i);
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.value = previous[index].trim();
    input.setAttribute('aria-label', 'Rezultat, ' + orders[width - i - 1]);
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(-1);
      message.hidden = true;
      updateMarkers();
      if (input.value) cells[index - 1]?.focus();
    });
    return input;
  });
  updateMarkers();
  dialog.showModal();
  cells[cells.length - 1].focus();
}

$('#inchide').addEventListener('click', () => dialog.close());
$('#calcul').addEventListener('submit', event => {
  event.preventDefault();
  const digits = cells.map(cell => cell.value).join('');
  const first = cells.findIndex(cell => cell.value);
  const gap = first < 0 ? cells[cells.length - 1] : cells.slice(first).find(cell => !cell.value);
  if (gap) {
    message.textContent = 'Completează cifrele rezultatului, începând din dreapta.';
    message.hidden = false;
    gap.focus();
    return;
  }
  workingRow.answer.textContent = String(Number(digits));
  workingRow.indicator.textContent = '';
  workingRow.indicator.classList.remove('gresit');
  dialog.close();
});

render();
