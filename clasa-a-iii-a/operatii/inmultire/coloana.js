'use strict';

const multiplicationLayouts = {
  '2x1': {a: [41.8,58.9], b: [58.9], y: [32.5,55,81.5], result: [25,42,58.9], size: [13,17,9], carry: [[42,12.5]]},
  '3x1': {a: [39.1,54.3,69.5], b: [69.5], y: [35,56.5,82], result: [25.1,40.4,55.6,70.9], size: [12,17,9], carry: [[54,15],[40,15]]},
  '2x2': {a: [52.7,63.6], b: [52.7,63.6], y: [24,39,85.6], result: [31,42.2,53.3,64.4], size: [9,12,7], partial: [[41.7,52.7,63.8],[30.5,41.7,52.7]], carry: [[54.9,11],[49.4,11]]},
  '3x2': {a: [41.9,52.7,63.6], b: [52.7,63.6], y: [24,39,85.6], result: [20.2,31.1,42.2,53.3,64.4], size: [9,12,7], partial: [[30.5,41.7,52.7,63.8],[19.3,30.5,41.7,52.7]], carry: [[54.9,11],[43.5,11],[49.4,11],[38,11]]}
};

function openColumnMultiplication(a, b, answer, onResult) {
  const key = String(a).length + 'x' + String(b).length;
  const layout = multiplicationLayouts[key];
  const dialog = document.createElement('dialog');
  dialog.className = 'coloana';
  dialog.setAttribute('aria-label', `Înmulțire în coloană, ${a} × ${b}`);
  const panel = document.createElement('div');
  panel.className = 'calcul';
  panel.style.backgroundImage = `url(sablon-inmultire-${key}.webp)`;
  dialog.append(panel);

  function cell(x, y, label, value, editable = false, carry = false) {
    const el = document.createElement(editable ? 'input' : 'span');
    const [w,h,font] = carry ? [9,10,layout.partial ? 4 : 6] : layout.size;
    el.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;font-size:${font}cqw`;
    el.setAttribute('aria-label', label);
    if (editable) {
      el.inputMode = 'numeric';
      el.autocomplete = 'off';
      el.maxLength = 1;
      el.value = value;
    } else {
      el.textContent = value;
    }
    panel.append(el);
    return el;
  }

  for (const [value, xs, y, label] of [[a,layout.a,layout.y[0],'Primul factor'],[b,layout.b,layout.y[1],'Al doilea factor']]) {
    [...String(value)].forEach((digit, i) => cell(xs[i], y, label, digit));
  }
  const carries = layout.carry.map(([x,y]) => cell(x,y,'Cifră reținută','',false,true));
  const partials = (layout.partial ?? []).map((xs, i) =>
    xs.map((x, j) => cell(x, [55.8,69][i], `Produsul parțial ${i+1}, cifra ${j+1}`, '', true)));
  const prior = answer.padStart(layout.result.length, ' ').slice(-layout.result.length);
  const result = layout.result.map((x,i) => cell(x,layout.y[2],`Rezultat, cifra ${i+1}`,prior[i].trim(),true));
  const multiplierDigits = [...String(b)].reverse().map(Number);
  const multiplicationRows = partials.length ? partials : [result];

  function updateCarries() {
    let index = 0;
    for (const [rowIndex, fields] of multiplicationRows.entries()) {
      let retained = 0;
      let correct = true;
      const digits = [...String(a)].reverse().map(Number);
      digits.slice(0,-1).forEach((digit, column) => {
        const product = digit * multiplierDigits[rowIndex] + retained;
        correct = correct && fields.at(-1-column).value === String(product % 10);
        retained = Math.floor(product / 10);
        carries[index++].textContent = correct && retained ? String(retained) : '';
      });
    }
  }

  const order = [...partials, result].flatMap(fields => [...fields].reverse());
  order.forEach((field, i) => {
    field.tabIndex = i === 0 ? 0 : -1;
    field.addEventListener('focus', () => field.select());
    field.addEventListener('input', () => {
      field.value = field.value.replace(/\D/g,'').slice(0,1);
      updateCarries();
      if (field.value) order[i+1]?.focus();
    });
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Tab') {
        const next = order[i + (event.key === 'ArrowRight' || event.shiftKey ? -1 : 1)];
        if (next) {
          event.preventDefault();
          next.focus();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          finish();
        }
      }
    });
  });
  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'gata-coloana';
  done.setAttribute('aria-label', 'Gata');
  done.textContent = 'GATA';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'inchide-coloana';
  close.setAttribute('aria-label', 'Închide șablonul');
  close.addEventListener('click', () => dialog.close());
  panel.append(done, close);

  function finish() {
    const first = result.findIndex(field => field.value !== '');
    if (first < 0 || result.slice(first).some(field => field.value === '')) {
      (result.slice(first < 0 ? 0 : first).reverse().find(field => !field.value))?.focus();
      return;
    }
    onResult(result.map(field => field.value).join(''));
    dialog.close();
  }
  done.addEventListener('click', finish);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  document.body.append(dialog);
  updateCarries();
  dialog.showModal();
  order[0].focus();
}
