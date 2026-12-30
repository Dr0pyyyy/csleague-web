/*
 * Cookie lišta. Cookie csl_consent má stejný název, formát i verzi jako v sites/dev/lib/consent.ts,
 * aby volba platila i po výměně za plný web. Při změně uprav obojí. Na server se nic neposílá.
 */
(function () {
  var VERSION = 1, NAME = 'csl_consent=', YEAR = 365 * 24 * 60 * 60;
  var bar = document.querySelector('.consent-bar'), panel = document.querySelector('.consent-settings');
  var link = document.querySelector('.consent-open'), more = bar.querySelector('.consent-more');
  var title = panel.querySelector('h2'), embeds = panel.querySelector('[data-embeds]');
  var saved = null, opener = null; // saved drží volbu i v prohlížeči, který cookies zakazuje

  // Poškozená hodnota nebo jiná verze se bere, jako by volba nebyla.
  function read() {
    var raw = document.cookie.split('; ').filter(function (item) { return item.indexOf(NAME) === 0; })[0];
    if (!raw) return saved;
    try {
      var data = JSON.parse(decodeURIComponent(raw.slice(NAME.length)));
      return data && data.v === VERSION && typeof data.embeds === 'boolean' && typeof data.analytics === 'boolean' ? data : null;
    } catch (error) {
      return null;
    }
  }
  function close() {
    panel.hidden = true;
    bar.hidden = !!read();
    if (opener) opener.focus({ preventScroll: true });
  }
  function save(allowEmbeds) {
    // Měření návštěvnosti web nemá, analytics je proto vždy false.
    saved = { v: VERSION, necessary: true, embeds: allowEmbeds, analytics: false, ts: new Date().toISOString().replace(/\.\d+Z$/, 'Z') };
    document.cookie = NAME + encodeURIComponent(JSON.stringify(saved)) + '; Path=/; Max-Age=' + YEAR + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    if (panel.hidden) bar.hidden = true;
    else close();
  }
  function open(event) {
    var choice = read();
    opener = event.currentTarget;
    embeds.setAttribute('aria-checked', String(!!choice && choice.embeds));
    bar.hidden = true;
    panel.hidden = false;
    title.focus({ preventScroll: true });
  }

  [bar, panel].forEach(function (box) {
    box.addEventListener('click', function (event) {
      var button = event.target.closest('[data-save]');
      if (button) save(button.dataset.save === 'all' || (button.dataset.save === 'choice' && embeds.getAttribute('aria-checked') === 'true'));
    });
  });
  embeds.addEventListener('click', function () {
    embeds.setAttribute('aria-checked', String(embeds.getAttribute('aria-checked') !== 'true'));
  });
  panel.addEventListener('keydown', function (event) { if (event.key === 'Escape') close(); });
  link.addEventListener('click', open);
  more.addEventListener('click', open);
  link.hidden = false;
  bar.hidden = !!read();
})();
