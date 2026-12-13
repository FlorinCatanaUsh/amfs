'use strict';

const $ = selector => document.querySelector(selector);
let previous = new Set();
let current;
const dialog = $('dialog');
const frame = $('iframe');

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

const rows = Array.from({length: 3}, (_, i) => {
  const element = document.createElement('div');
  element.className = 'rand';
  element.style.setProperty('--x', '18.84%');
  element.style.setProperty('--y', `${36.83 + i * 17.64}%`);
  element.innerHTML = '<span class="termen"></span><span class="semn">−</span><span class="termen"></span><span class="semn">=</span><button type="button" class="raspuns" aria-haspopup="dialog"></button><span class="indicator" role="status"></span>';
  const [left, , right, , answer, status] = element.children;
  const row = {left, right, answer, status, a: 0, b: 0};
  answer.addEventListener('click', () => {
    current = row;
    const params = new URLSearchParams({a:row.a, b:row.b, answer:answer.textContent, embedded:'1'});
    frame.src = './termeni/?' + params;
    dialog.showModal();
  });
  $('.randuri').append(element);
  return row;
});

function genereazaSet(previous) {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const next = new Set();
  const exception = rand(0, 2);
  const majorityBorrows = Math.random() < .5;
  const exercises = [4, 5, 6].map((digits, index) => {
    const min = 10 ** (digits - 1);
    const max = 10 ** digits - 1;
    let a, b, key;
    do {
      a = rand(min, max);
      if (majorityBorrows === (index === exception)) {
        b = [...String(a)].reduce((value, digit, i) => value * 10 + rand(i === 0 ? 1 : 0, Number(digit)), 0);
      } else {
        b = rand(min, a);
        if (!Array.from({length: digits}, (_, i) => 10 ** i).some(place =>
          Math.floor(a / place) % 10 < Math.floor(b / place) % 10)) continue;
      }
      key = a + ':' + b;
      if (!previous.has(key)) break;
    } while (true);
    next.add(key);
    return {a, b};
  });
  for (let i = exercises.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [exercises[i], exercises[j]] = [exercises[j], exercises[i]];
  }
  return {exercises, next};
}

function render() {
  const {exercises, next} = genereazaSet(previous);
  rows.forEach((row, i) => {
    const {a, b} = exercises[i];
    row.a = a;
    row.b = b;
    row.left.textContent = a;
    row.right.textContent = b;
    row.answer.textContent = '';
    row.answer.setAttribute('aria-label', `Rezultat pentru ${a} − ${b}`);
    row.status.textContent = '';
  });
  previous = next;
}

control('Verifică!', [776, 797, 167, 83], () => {
  rows.forEach(({a, b, answer, status}) => {
    const correct = answer.textContent !== '' && Number(answer.textContent) === a - b;
    status.textContent = answer.textContent === '' ? '' : correct ? '✓' : '✗';
    status.classList.toggle('gresit', !correct);
  });
});
control('Următorul exercițiu', [953, 798, 276, 84], render);
$('#inchide').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { current = null; frame.removeAttribute('src'); });
window.addEventListener('message', event => {
  const value = event.data?.raspunsScadere;
  if (!current || event.origin !== location.origin || event.source !== frame.contentWindow || typeof value !== 'string' || !/^\d{1,7}$/.test(value)) return;
  current.answer.textContent = value;
  current.status.textContent = '';
  dialog.close();
});
render();
