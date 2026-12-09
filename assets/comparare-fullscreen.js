(() => {
  const links = [...document.querySelectorAll('[data-comparare-link]')];
  if (window.parent !== window) {
    for (const link of document.querySelectorAll('#back, #home')) link.target = '_top';
    return;
  }
  if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) return;

  const onLesson = document.body.hasAttribute('data-comparare-lesson');
  let frame;
  let tried = false;
  const fullscreen = document.createElement('button');
  fullscreen.type = 'button';
  fullscreen.textContent = 'Ecran complet';
  fullscreen.hidden = true;
  fullscreen.style.cssText = 'position:fixed;z-index:10001;right:12px;top:8px;padding:.35rem .65rem;border:1px solid #6d4a2d;border-radius:.45rem;background:#fff7e6;color:#452817;font:700 .85rem system-ui;cursor:pointer';
  document.body.append(fullscreen);

  function enter() {
    tried = true;
    if (document.fullscreenElement) return;
    document.documentElement.requestFullscreen().then(() => {
      if (matchMedia('(pointer: coarse)').matches) screen.orientation?.lock?.('landscape').catch(() => {});
    }).catch(() => {});
  }

  function showFrame(url) {
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'Comparare · Clasa I';
      frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;background:#f8eddc';
      document.querySelector('main').hidden = true;
      frame.src = url;
      document.body.append(frame);
    }
    fullscreen.hidden = Boolean(document.fullscreenElement);
  }

  document.addEventListener('fullscreenchange', () => {
    fullscreen.hidden = Boolean(document.fullscreenElement) || (!frame && !onLesson);
  });
  fullscreen.addEventListener('click', enter);

  if (onLesson) {
    fullscreen.hidden = false;
    document.addEventListener('click', event => {
      if (!tried && event.target.closest('main') && !event.target.closest('a')) enter();
    }, {capture:true});
  }

  for (const link of links) link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enter();
    showFrame(link.href);
  });
})();
