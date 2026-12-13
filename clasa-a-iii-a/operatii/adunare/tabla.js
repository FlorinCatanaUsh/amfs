'use strict';

const $ = selector => document.querySelector(selector);
let previous = new Set();

function control(label, [x, y, width, height], action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sprite';
  button.setAttribute('aria-label', label);
  const position = (100 * x / (1672 - width)) + '% ' + (100 * y / (941 - height)) + '%';
  const size = (100 * 1672 / width) + '% ' + (100 * 941 / height) + '%';
  button.style.cssText = `left:${100*x/1672}%;top:${100*y/941}%;width:${100*width/1672}%;height:${100*height/941}%;--ratio:${width}/${height};--off:url(tabla.webp) ${position}/${size} no-repeat`;
  button.addEventListener('click', action);
  $('.actiuni').append(button);
}

const rows = Array.from({length: 6}, (_, i) => {
  const element = document.createElement('div');
  element.className = i < 3 ? 'rand' : 'rand dreapta';
  element.style.setProperty('--x', i < 3 ? '9.1%' : '51.9%');
  element.style.setProperty('--y', `${36.34 + (i % 3) * 15.9}%`);
  element.innerHTML = '<span class="termen"></span><span class="semn">+</span><span class="termen"></span><span class="semn">=</span><button type="button" class="raspuns" aria-haspopup="dialog"></button><span class="indicator" role="status"></span>';
  const [left, , right, , answer, status] = element.children;
  const row = {left, right, answer, status, a: 0, b: 0};
  answer.addEventListener('click', () => {
    window.deschideAdunarea({a: row.a, b: row.b, answer: answer.textContent, onDone: value => {
      answer.textContent = value;
      status.textContent = '';
    }});
  });
  $('.randuri').append(element);
  return row;
});

function integer(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function render() {
  const next = new Set();
  rows.forEach((row, i) => {
    let a, b, key;
    do {
      const highest = i % 3 === 0 ? 99 : i % 3 === 1 ? 999 : 9999;
      const lowest = (highest + 1) / 10;
      a = integer(lowest, highest);
      b = integer(Math.min(lowest, 10000 - a), Math.min(highest, 10000 - a));
      key = Math.min(a,b) + ':' + Math.max(a,b);
    } while (previous.has(key) || next.has(key));
    next.add(key);
    row.a = a;
    row.b = b;
    row.left.textContent = a;
    row.right.textContent = b;
    row.answer.textContent = '';
    row.answer.setAttribute('aria-label', `Rezultat pentru ${a} + ${b}`);
    row.status.textContent = '';
  });
  previous = next;
}

control('Verifică!', [776, 797, 167, 83], () => {
  rows.forEach(({a, b, answer, status}) => {
    const correct = answer.textContent !== '' && Number(answer.textContent) === a + b;
    status.textContent = answer.textContent === '' ? '' : correct ? '✓' : '✗';
    status.classList.toggle('gresit', !correct);
  });
});
control('Următorul exercițiu', [953, 798, 276, 84], render);
render();
