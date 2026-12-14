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
  element.style.setProperty('--x', i < 3 ? '7.18%' : '50.95%');
  element.style.setProperty('--y', `${40.6 + (i % 3) * 14.2}%`);
  element.innerHTML = '<span class="termen"></span><span class="semn">−</span><span class="termen"></span><span class="semn">=</span><button type="button" class="raspuns" aria-haspopup="dialog"></button><span class="indicator" role="status"></span>';
  const [left, , right, , answer, status] = element.children;
  const row = {left, right, answer, status, a: 0, b: 0};
  answer.addEventListener('click', () => {
    deschideScaderea({
      a: row.a, b: row.b, answer: answer.textContent,
      onDone(value) {
        answer.textContent = value;
        status.textContent = '';
      }
    });
  });
  $('.randuri').append(element);
  return row;
});

function render() {
  const {exercises, next} = genereazaSetClasaTrei(false, previous);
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
render();
