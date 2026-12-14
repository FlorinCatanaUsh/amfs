'use strict';

window.deschideScaderea = ({a, b, answer = '', onDone}) => {
  const width = String(a).length;
  const asset = '/assets/scadere-aurie/';
  const wide = width >= 6;
  const left = wide ? 0 : width === 5 ? 90 : width === 4 ? 185 : 380;
  const model = wide ? 7 : width;
  const shift = wide ? 26 : 0;
  const imageWidth = 1290 - left;
  const height = 925;
  const centers = Array.from({length:width}, (_, i) => (wide ? 986 : 884) - left - (wide ? 143 : 144) * (width - 1 - i));
  const pct = (value, total) => 100 * value / total + '%';
  const dialog = document.createElement('dialog');
  dialog.className = 'adunare-atelier';
  dialog.setAttribute('aria-label', 'Scădere în coloană');
  dialog.style.setProperty('--aspect', imageWidth / height);
  const panel = document.createElement('div');
  panel.className = 'adunare-panou' + (width === 1 ? ' proportional' : '');
  panel.style.setProperty('--model', width === 1 ? 'url(/assets/adunare/adunare-rama.webp)' : `url(${asset}${model}-stins.webp)`);
  if (width > 1) panel.style.setProperty('--aprins', `url(${asset}${model}-aprins.webp)`);
  panel.style.setProperty('--celula', pct(132, imageWidth));
  panel.style.setProperty('--inaltime', pct(132, height));
  panel.style.setProperty('--scris', pct(80, imageWidth).replace('%','cqw'));
  dialog.append(panel);

  const upper = [...String(a)].map(Number);
  const lower = [...String(b).padStart(width,'0')].map(Number);
  const needed = new Set();
  for (let i = width - 1; i > 0; i--) {
    if (upper[i] - Number(needed.has(i)) < lower[i]) needed.add(i - 1);
  }
  const done = new Set();
  const top = [];
  const fields = [];
  const names = ['unități','zeci','sute','mii','zeci de mii','sute de mii','unități de milioane'];

  function node(tag, name, x, y, value = '') {
    const el = document.createElement(tag);
    el.className = name;
    el.textContent = value;
    if (x !== null) el.style.setProperty('--x', pct(x,imageWidth));
    if (y !== null) el.style.setProperty('--y', pct(y,height));
    panel.append(el);
    return el;
  }

  function paintBorrow(i) {
    const x = centers[i];
    const shape = [[x-78,330],[x-12,330],[x-12,344],[x+52,254],[x+176,254],[x+176,326],[x+121,326],[x+26,364],[x+77,364],[x+77,483],[x-78,483]];
    const paint = document.createElement('span');
    paint.className = 'adunare-aprins';
    paint.style.clipPath = 'polygon(' + shape.map(([hx,hy]) => pct(hx,imageWidth)+' '+pct(hy-shift,height)).join(',') + ')';
    paint.setAttribute('aria-hidden','true');
    panel.insertBefore(paint, top[0]);
  }

  if (width === 1) {
    const line = node('span','adunare-linie',null,null);
    line.style.cssText = 'left:46%;top:67%;width:20%';
    node('span','adunare-plus',590,null,'−').style.left = '65%';
  }

  upper.forEach((digit,i) => {
    const button = i < width - 1;
    const element = node(button ? 'button' : 'span','adunare-cifra',centers[i],(button ? 404 : 412) - shift,digit);
    top.push(element);
    if (!button) return;
    element.type = 'button';
    element.setAttribute('aria-label','Descăzut, ' + names[width-i-1] + ': ' + digit);
    element.addEventListener('click', () => {
      if (!needed.has(i) || done.has(i)) return;
      if (upper[i] === 0) {
        top[i-1]?.focus();
        return;
      }
      done.add(i);
      upper[i]--;
      upper[i+1] += 10;
      paintBorrow(i);
      element.disabled = true;
      element.style.setProperty('--y', pct(412-shift,height));
      element.textContent = upper[i] % 10;
      element.setAttribute('aria-label', names[width-i-1] + ': ' + element.textContent);
      top[i+1].textContent = upper[i+1] % 10;
      if (needed.has(i-1) && done.has(i-1) && upper[i] < 10) {
        const used = node('span','adunare-linie',null,null);
        used.style.cssText = `left:${pct(centers[i]-56,imageWidth)};top:${pct(287-shift,height)};width:${pct(87,imageWidth)};height:.4%;background:#556e32`;
      }
      message.textContent = '10 la ordinul ' + names[width-i-2] + '.';
      (needed.has(i+1) && !done.has(i+1) ? top[i+1] : fields[width-1]).focus();
    });
  });
  const text = String(b).padStart(width,' ');
  function needsExtraCell(i) {
    return width === 7 && i === 0;
  }
  function paintExtraCell(cell) {
    cell.style.background = 'url(/assets/adunare/adunare-casuta.webp) center / 100% 100%';
  }
  centers.forEach((x,i) => {
    const cell = node('span','adunare-cifra',x,550-shift,text[i].trim());
    if (needsExtraCell(i) && text[i].trim()) paintExtraCell(cell);
  });
  const message = node('p','adunare-mesaj',null,null);
  message.setAttribute('role','status');
  const previous = String(answer).padStart(width,' ').slice(-width);
  centers.forEach((x,i) => {
    const input = node('input','adunare-cifra',x,712-shift);
    if (needsExtraCell(i)) paintExtraCell(input);
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.value = previous[i].trim();
    input.setAttribute('aria-label','Rezultat, ' + names[width-i-1]);
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g,'').slice(-1);
      message.textContent = '';
      if (input.value) fields[i-1]?.focus();
    });
    input.addEventListener('keydown', event => { if (event.key === 'Enter') finish(); });
    fields.push(input);
  });
  function finish() {
    const start = fields.findIndex(input => input.value);
    const gap = start < 0 ? fields[width-1] : fields.slice(start).find(input => !input.value);
    if (gap) {
      message.textContent = 'Scrie cifrele rezultatului, începând de la unități.';
      gap.focus();
      return;
    }
    onDone(String(Number(fields.map(input => input.value).join(''))));
    dialog.close();
  }
  const gata = node('button','adunare-gata',1125-left,792);
  gata.type = 'button';
  if (wide) gata.style.clipPath = 'polygon(22% 0,100% 0,100% 100%,0 100%,0 22%,22% 22%)';
  gata.setAttribute('aria-label','Gata');
  gata.style.setProperty('--gata-latime',pct(239,imageWidth));
  gata.style.setProperty('--gata-inaltime',pct(136,height));
  gata.addEventListener('click',finish);
  const close = node('button','adunare-inchide',null,null,'×');
  close.type = 'button';
  close.setAttribute('aria-label','Închide șablonul');
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  fields[width-1].focus();
};
