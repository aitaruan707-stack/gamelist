// Optional audience measurement only. No ad consent or advertising SDK is loaded here.
(() => {
  const {host, measurement, measure} = document.currentScript.dataset;
  const key = 'zupilo.analytics.v1';
  const disable = 'ga-disable-' + measurement;
  const controls = document.getElementById('analytics-controls');
  const status = document.getElementById('analytics-status');
  const options = controls?.querySelectorAll('[data-analytics-choice]') || [];
  let initialized = false;
  let enabled = false;
  const read = () => {
    try { return localStorage.getItem(key) === 'on'; }
    catch { return false; }
  };
  function clearCookies() {
    try {
      const names = ['_ga', '_ga_' + measurement.replace(/^G-/, '')];
      const domain = location.hostname.replace(/^www\./, '');
      for (const name of names) {
        for (const suffix of ['', '; Domain=' + location.hostname, '; Domain=' + domain]) {
          document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax' + suffix;
        }
      }
    } catch { /* A blocked cookie jar must never prevent opting out. */ }
  }
  function apply() {
    const allowed = read();
    if (controls) {
      status.textContent = 'Optional analytics is ' + (allowed ? 'on.' : 'off.');
      for (const button of options) {
        button.setAttribute('aria-pressed', String((button.dataset.analyticsChoice === 'on') === allowed));
      }
      controls.hidden = false;
    }
    if (location.hostname !== host || measure !== 'yes') return;
    window[disable] = !allowed;
    if (allowed === enabled) return;
    enabled = allowed;
    window.dataLayer ||= [];
    function tag() { window.dataLayer.push(arguments); }
    const denied = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
    if (!initialized) tag('consent','default',{...denied, analytics_storage:'denied'});
    tag('consent','update',{...denied,analytics_storage:allowed?'granted':'denied'});
    if (!allowed || initialized) return;
    initialized = true;
    tag('js',new Date());
    tag('config',measurement,{
      allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurement);
    document.head.append(script);
  }
  for (const option of options) option.addEventListener('click', () => {
    const choice = option.dataset.analyticsChoice;
    try {
      localStorage.setItem(key,choice);
      if (choice === 'off') clearCookies();
      apply();
    } catch {
      status.textContent = 'This browser could not save your choice. Check your site storage settings.';
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply();
  });
  window.addEventListener('pageshow', apply);
  apply();
})();
