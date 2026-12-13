'use strict';

function genereazaSetClasaTrei(adunare, previous) {
  const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  function schimbaOrdinul(a, b) {
    for (let loc = 1; loc <= 1000; loc *= 10) {
      const first = Math.floor(a / loc) % 10;
      const second = Math.floor(b / loc) % 10;
      if (adunare ? first + second >= 10 : first < second) return true;
    }
    return false;
  }
  const next = new Set();
  const exercises = [];
  for (const schimbare of [false, true]) {
    for (const [digitsA, digitsB] of [[3, 3], [4, 3], [4, 4]]) {
      const minA = 10 ** (digitsA - 1);
      const minB = 10 ** (digitsB - 1);
      const maxB = 10 ** digitsB - 1;
      let a, b, key;
      do {
        const maxA = adunare ? Math.min(10 ** digitsA - 1, 10000 - minB) : 10 ** digitsA - 1;
        a = rand(minA, maxA);
        b = rand(minB, Math.min(maxB, adunare ? 10000 - a : a));
        if (adunare && Math.random() < .5) [a, b] = [b, a];
        key = adunare ? Math.min(a,b) + ':' + Math.max(a,b) : a + ':' + b;
      } while (schimbaOrdinul(a, b) !== schimbare || previous.has(key) || next.has(key));
      next.add(key);
      exercises.push({a, b});
    }
  }
  for (let i = exercises.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [exercises[i], exercises[j]] = [exercises[j], exercises[i]];
  }
  return {exercises, next};
}
