'use strict';

window.deschideAdunarea = (() => {
  const assets = '/assets/adunare/';
  const designs = {
    2: {w:910, x:[360,504], gata:745},
    3: {w:994, x:[360,504,647], gata:864},
    4: {w:1123, x:[328,472,615,759], gata:992},
    5: {w:1240, x:[302,445,589,732,876], gata:1109},
    6: {w:1375, x:[292,437,580,724,867,1011], gata:1244}
  };
  const names = ['unități','zeci','sute','unități de mii','zeci de mii','sute de mii','unități de milioane','zeci de milioane'];
  const percent = (value, max) => 100 * value / max + '%';

  return function open({a, b, answer = '', showCarry = true, onDone}) {
    const terms = [String(a), String(b)];
    const width = Math.max(...terms.map(term => term.length));
    const total = a + b;
    const design = designs[width];
    const dialog = document.createElement('dialog');
    dialog.className = 'adunare-atelier';
    dialog.setAttribute('aria-label', 'Adunare în coloană');
    const panel = document.createElement('div');
    panel.className = 'adunare-panou' + (design ? '' : ' proportional');
    dialog.append(panel);

    const imageWidth = design ? design.w : 900;
    const imageHeight = design ? 925 : 900;
    const size = design ? 132 : Math.min(140, 655 / (width + 1));
    const spacing = design ? 144 : size + 8;
    const centers = design ? design.x : Array.from({length: width}, (_, i) => 450 + (i - (width - 1) / 2) * spacing + spacing * .25);
    const resultCenters = [centers[0] - spacing, ...centers];
    const positions = [412, 550, 712];
    const y = index => design ? positions[index] : [405, 550, 702][index];
    dialog.style.setProperty('--aspect', imageWidth / imageHeight);
    panel.style.setProperty('--model', design ? `url(${assets}adunare-${width}-stins.webp)` : `url(${assets}adunare-rama.webp)`);
    if (design) panel.style.setProperty('--aprins', `url(${assets}adunare-${width}-aprins.webp)`);
    panel.style.setProperty('--celula', percent(size, imageWidth));
    panel.style.setProperty('--inaltime', percent(size, imageHeight));
    panel.style.setProperty('--scris', `${100*size*.61/imageWidth}cqw`);
    panel.style.setProperty('--transport', `${100*size*.37/imageWidth}cqw`);

    const add = (tag, klass, text = '') => {
      const element = document.createElement(tag);
      element.className = klass;
      element.textContent = text;
      panel.append(element);
      return element;
    };
    const position = (element, x, py) => {
      element.style.setProperty('--x', percent(x, imageWidth));
      element.style.setProperty('--y', percent(py, imageHeight));
      return element;
    };
    if (!design) {
      const line = add('span', 'adunare-linie');
      line.style.left = percent(resultCenters[0] - size / 2, imageWidth);
      line.style.width = percent((width + 1) * spacing - 8, imageWidth);
      line.style.top = '69%';
      const plus = add('span', 'adunare-plus', '+');
      plus.style.left = percent(centers[width - 1] + size * .72, imageWidth);
    }

    terms.forEach((term, line) => {
      [...term].forEach((digit, i) => {
        position(add('span', 'adunare-cifra', digit), centers[width - term.length + i], y(line));
      });
    });

    const selectors = [];
    const carried = [false];
    for (let order = 0, incoming = 0; order < width; order++) {
      const place = 10 ** order;
      incoming = Number(Math.floor(a / place) % 10 + Math.floor(b / place) % 10 + incoming >= 10);
      carried.push(Boolean(incoming));
    }
    const previous = String(answer).padStart(width + 1, ' ').slice(-(width + 1));
    const resultDigits = String(total).padStart(width + 1, '0');
    const markers = carried.map((carry, order) => {
      if (!showCarry || !carry) return null;
      const i = width - order;
      const coordinate = resultCenters[i];
      if (design && i > 0) {
        const marker = add('span', 'adunare-aprins');
        marker.style.clipPath = `inset(${percent(275,imageHeight)} ${percent(imageWidth-coordinate-25,imageWidth)} ${percent(imageHeight-329,imageHeight)} ${percent(coordinate-25,imageWidth)})`;
        marker.setAttribute('aria-label','Transport: 1');
        return marker;
      }
      const marker = position(add('span', 'adunare-transport', '1'), coordinate, 303);
      marker.setAttribute('aria-label','Transport: 1');
      return marker;
    });
    function updateCarry() {
      let priorReady = true;
      markers.forEach((marker, order) => {
        if (!marker) return;
        const i = width - order + 1;
        const ready = selectors[i].value === resultDigits[i] && (!carried[order-1] || priorReady);
        marker.hidden = !ready;
        priorReady = ready;
      });
    }

    const message = add('p', 'adunare-mesaj');
    message.setAttribute('role','status');
    resultCenters.forEach((x, i) => {
      const input = position(add('input', 'adunare-cifra'), x, y(2));
      input.type = 'text';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.value = previous[i].trim();
      input.setAttribute('aria-label', 'Rezultat, ' + (names[width-i] || 'ordinul ' + (width-i+1)));
      input.addEventListener('focus', () => input.select());
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g,'').slice(-1);
        message.textContent = '';
        updateCarry();
        if (input.value) selectors[i-1]?.focus();
      });
      input.addEventListener('keydown', event => { if (event.key === 'Enter') finish(); });
      selectors.push(input);
    });
    function finish() {
      const first = selectors.findIndex(input => input.value);
      const gap = first < 0 ? selectors[width] : selectors.slice(first).find(input => !input.value);
      if (gap) {
        message.textContent = 'Scrie cifrele rezultatului, începând de la unități.';
        gap.focus();
        return;
      }
      onDone(String(Number(selectors.map(input => input.value).join(''))));
      dialog.close();
    }

    const done = position(add('button', 'adunare-gata'), design ? design.gata : 695, design ? 792 : 812);
    done.type = 'button';
    done.setAttribute('aria-label','Gata');
    done.style.setProperty('--gata-latime', percent(design ? 239 : 205, imageWidth));
    done.style.setProperty('--gata-inaltime', percent(design ? 136 : 116, imageHeight));
    done.addEventListener('click', finish);
    const close = add('button','adunare-inchide','×');
    close.type = 'button';
    close.setAttribute('aria-label','Închide șablonul');
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove());
    updateCarry();
    document.body.append(dialog);
    dialog.showModal();
    selectors[width].focus();
  };
})();
