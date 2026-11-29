(() => {
  'use strict';

  const root = document.documentElement;
  const lang = () => (root.getAttribute('data-lang') === 'ar' ? 'ar' : 'en');

  /* ---------- Language ---------- */

  const META = {
    en: {
      title: 'Sami Sabarna | Appian Developer & Intelligent Automation Engineer',
      desc: 'Sami Sabarna is an Appian developer and intelligent automation engineer in Amman, Jordan, building Appian, Blue Prism and AI solutions for financial and government organisations.'
    },
    ar: {
      title: 'سامي صبارنة | مطوّر Appian ومهندس أتمتة ذكية',
      desc: 'سامي صبارنة، مطوّر Appian ومهندس أتمتة ذكية في عمّان، الأردن، يبني حلول Appian وBlue Prism والذكاء الاصطناعي لمؤسسات مالية وحكومية.'
    }
  };
  const metaDesc = document.querySelector('meta[name="description"]');
  const langListeners = [];

  function applyLang(l, persist) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    root.setAttribute('data-lang', l);
    document.title = META[l].title;
    if (metaDesc) metaDesc.setAttribute('content', META[l].desc);
    // Accessible names that live in attributes follow the language too.
    document.querySelectorAll('[data-aria-en]').forEach((el) => {
      el.setAttribute('aria-label', el.getAttribute('data-aria-' + l) || el.getAttribute('data-aria-en'));
    });
    langListeners.forEach((fn) => fn(l));
    if (!persist) return;
    try { localStorage.setItem('lang', l); } catch (e) { /* storage unavailable */ }
    try {
      const url = new URL(window.location.href);
      if (l === 'ar') url.searchParams.set('lang', 'ar');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    } catch (e) { /* ignore */ }
  }

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(lang() === 'ar' ? 'en' : 'ar', true));
  });

  /* ---------- Email (assembled here to keep it away from simple scrapers) ---------- */

  const address = ['samisabarnh2001', 'outlook.com'].join('@');
  document.querySelectorAll('[data-mail]').forEach((link) => {
    link.setAttribute('href', 'mailto:' + address);
    const text = link.querySelector('[data-mail-text]');
    if (text) text.textContent = address;
  });

  /* ---------- Header and footer ---------- */

  const header = document.querySelector('.site-header');
  const onScroll = () => { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Project details ---------- */

  document.querySelectorAll('[data-case]').forEach((btn) => {
    const dialog = document.getElementById('case-' + btn.getAttribute('data-case'));
    if (!dialog || typeof dialog.showModal !== 'function') { btn.hidden = true; return; }
    btn.addEventListener('click', () => dialog.showModal());
  });
  document.querySelectorAll('dialog.case-dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    // A click on the dimmed backdrop (outside the panel) closes it.
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  });

  /* ---------- Savings calculator ---------- */

  const calc = document.querySelector('[data-calc]');
  if (calc) {
    const DAYS = 250;
    const nf = new Intl.NumberFormat('en-US');
    const nf1 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    const input = (k) => calc.querySelector('[data-in="' + k + '"]');
    const out = (k) => calc.querySelectorAll('[data-out="' + k + '"]');
    const mail = calc.querySelector('[data-calc-mail]');

    function update() {
      const times = Number(input('times').value);
      const minutes = Number(input('minutes').value);
      const share = Number(input('share').value);
      const manual = (times * minutes * DAYS) / 60;
      const saved = manual * share / 100;
      const fte = saved / (8 * DAYS);
      out('times').forEach((el) => { el.textContent = nf.format(times); });
      out('minutes').forEach((el) => { el.textContent = nf.format(minutes); });
      out('share').forEach((el) => { el.textContent = share + '%'; });
      out('hours').forEach((el) => { el.textContent = nf.format(Math.round(saved)); });
      out('manual').forEach((el) => { el.textContent = nf.format(Math.round(manual)); });
      out('left').forEach((el) => { el.textContent = nf.format(Math.round(manual - saved)); });
      out('fte').forEach((el) => { el.textContent = nf1.format(fte); });
      calc.style.setProperty('--left', String(Math.max(0.02, 1 - share / 100)));
      ['times', 'minutes', 'share'].forEach((k) => {
        const el = input(k);
        el.style.setProperty('--fill', ((el.value - el.min) / (el.max - el.min) * 100) + '%');
      });
      if (mail) {
        const l = lang();
        const subject = l === 'ar'
          ? 'أتمتة مهمة: ' + times + ' مرة باليوم، ' + minutes + ' دقائق كل مرة'
          : 'Automating a task: ' + times + ' times a day, ' + minutes + ' minutes each';
        const body = l === 'ar'
          ? 'مرحبا سامي،\n\nعندي مهمة تتكرر ' + times + ' مرة باليوم وتأخذ حوالي ' + minutes + ' دقائق كل مرة. الحاسبة تقدّر توفير حوالي ' + nf.format(Math.round(saved)) + ' ساعة بالسنة. ممكن نحكي؟\n'
          : 'Hi Sami,\n\nI have a task that happens ' + times + ' times a day and takes about ' + minutes + ' minutes each time. Your calculator estimates about ' + nf.format(Math.round(saved)) + ' hours a year could be saved. Can we talk?\n';
        mail.setAttribute('href', 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
      }
    }
    calc.addEventListener('input', update);
    langListeners.push(update);
    update();
  }

  applyLang(lang(), false);

  /* ---------- Process canvas ---------- */

  const canvas = document.querySelector('[data-canvas]');
  if (!canvas) return;

  const svg = canvas.querySelector('.bpmn');
  const token = canvas.querySelector('[data-token]');
  const log = canvas.querySelector('[data-log]');
  const toggle = canvas.querySelector('[data-canvas-toggle]');
  const tabs = canvas.querySelectorAll('[data-scenario]');

  // Each example uses the same swimlane layout: start, bot task, AI task, gateway, person, system, end.
  const SCENARIOS = {
    invoice: {
      icon: '#i-mail',
      lanes: [['Email', 'البريد'], ['Bot', 'الروبوت'], ['AI', 'ذكاء اصطناعي'], ['Team', 'الفريق'], ['ERP', 'ERP']],
      labels: {
        start: ['New invoice', 'فاتورة جديدة'], rpa: ['Save the PDF', 'حفظ المرفق'], ai: ['Read the fields', 'قراءة البيانات'],
        gw: ['Certain?', 'مؤكدة؟'], team: ['Review it', 'مراجعة الحالة'], erp: ['Post to ERP', 'ترحيل إلى ERP'], end: ['Done', 'تم']
      },
      steps: {
        start: ['Invoice email received', 'وصل بريد يحمل فاتورة'],
        rpa: ['Invoice PDF saved', 'تم حفظ ملف الفاتورة'],
        ai: ['Vendor, amount and due date read', 'قُرئ اسم المورّد والمبلغ وتاريخ الاستحقاق'],
        gwYes: ['All fields certain, no review needed', 'كل البيانات مؤكدة، لا حاجة للمراجعة'],
        gwNo: ['Amount unclear, sent for review', 'المبلغ غير واضح، أُرسلت للمراجعة'],
        team: ['Reviewer confirmed the amount', 'أكّد الموظف المبلغ'],
        erp: ['Invoice posted to the ERP', 'رُحّلت الفاتورة إلى ERP'],
        end: ['Process complete', 'اكتملت العملية']
      }
    },
    onboarding: {
      icon: '#i-app',
      lanes: [['Portal', 'البوابة'], ['Bot', 'الروبوت'], ['AI', 'ذكاء اصطناعي'], ['HR', 'HR'], ['IT', 'IT']],
      labels: {
        start: ['New hire', 'موظف جديد'], rpa: ['Create accounts', 'إنشاء الحسابات'], ai: ['Check documents', 'فحص الوثائق'],
        gw: ['Complete?', 'مكتملة؟'], team: ['Ask for missing', 'طلب النواقص'], erp: ['Grant access', 'منح الصلاحيات'], end: ['Ready', 'جاهز']
      },
      steps: {
        start: ['New hire submitted in the HR portal', 'تسجيل موظف جديد في بوابة الموارد البشرية'],
        rpa: ['Email and system accounts created', 'أُنشئت حسابات البريد والأنظمة'],
        ai: ['ID and contract checked', 'تم فحص الهوية والعقد'],
        gwYes: ['All documents valid', 'كل الوثائق سليمة'],
        gwNo: ['Signed contract missing, HR notified', 'العقد الموقّع ناقص، تم إبلاغ الموارد البشرية'],
        team: ['HR collected the signed contract', 'استلمت الموارد البشرية العقد الموقّع'],
        erp: ['Access granted, laptop booked', 'مُنحت الصلاحيات وحُجز اللابتوب'],
        end: ['Ready for day one', 'جاهز من أول يوم']
      }
    },
    loan: {
      icon: '#i-app',
      lanes: [['Portal', 'البوابة'], ['Bot', 'الروبوت'], ['AI', 'ذكاء اصطناعي'], ['Credit', 'الائتمان'], ['Core', 'النظام']],
      labels: {
        start: ['Loan request', 'طلب قرض'], rpa: ['Fetch credit data', 'جلب بيانات الائتمان'], ai: ['Score the risk', 'تقييم المخاطر'],
        gw: ['Low risk?', 'مخاطرة قليلة؟'], team: ['Officer review', 'مراجعة الموظف'], erp: ['Book the loan', 'تسجيل القرض'], end: ['Approved', 'تمت الموافقة']
      },
      steps: {
        start: ['Loan request submitted online', 'وصل طلب قرض من الموقع'],
        rpa: ['Credit bureau report fetched', 'تم جلب تقرير الائتمان'],
        ai: ['Risk scored from income and history', 'قُيّمت المخاطر من الدخل والسجل'],
        gwYes: ['Low risk, straight approval', 'مخاطرة قليلة، موافقة مباشرة'],
        gwNo: ['Medium risk, sent to a credit officer', 'مخاطرة متوسطة، أُحيل لموظف الائتمان'],
        team: ['Officer approved with conditions', 'وافق الموظف بشروط'],
        erp: ['Loan booked in core banking', 'سُجّل القرض في النظام البنكي'],
        end: ['Customer notified', 'تم إبلاغ العميل']
      }
    }
  };
  const STEP_NODE = { start: 'start', rpa: 'rpa', ai: 'ai', gwYes: 'gw', gwNo: 'gw', team: 'team', erp: 'erp', end: 'end' };
  const STEP_KEY = { start: 'trigger', rpa: 'rpa', ai: 'ai', gwYes: 'gateway', gwNo: 'gateway', team: 'human', erp: 'api', end: 'done' };
  const KEY_COLOR = { start: 'var(--accent)', rpa: 'var(--accent)', ai: 'var(--accent-2)', gw: 'var(--accent-2)', team: 'var(--node-team)', erp: 'var(--accent-3)', end: 'var(--accent)' };

  // [sequence flow to travel, step reached]
  const PATH_STRAIGHT = [[null, 'start'], ['f1', 'rpa'], ['f2', 'ai'], ['f3', 'gwYes'], ['f4y', 'erp'], ['f6', 'end']];
  const PATH_REVIEW = [[null, 'start'], ['f1', 'rpa'], ['f2', 'ai'], ['f3', 'gwNo'], ['f4n', 'team'], ['f5n', 'erp'], ['f6', 'end']];

  let scenario = SCENARIOS.invoice;
  let generation = 0;          // bumps when the example changes, so an old run stops
  let paused = false;
  let inView = true;
  let pageVisible = !document.hidden;
  const running = () => !paused && inView && pageVisible;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setState = (state) => { canvas.setAttribute('data-state', state); };
  const nodesOf = (id) => canvas.querySelectorAll('[data-node="' + id + '"]');
  const svgShown = () => !!svg && svg.getClientRects().length > 0;

  function paintScenario() {
    canvas.querySelectorAll('[data-lane]').forEach((el) => {
      const pair = scenario.lanes[Number(el.getAttribute('data-lane'))];
      el.textContent = pair[el.getAttribute('lang') === 'ar' ? 1 : 0];
    });
    canvas.querySelectorAll('[data-label]').forEach((el) => {
      const pair = scenario.labels[el.getAttribute('data-label')];
      el.textContent = pair[el.getAttribute('lang') === 'ar' ? 1 : 0];
    });
    canvas.querySelectorAll('[data-start-icon]').forEach((el) => el.setAttribute('href', scenario.icon));
  }

  function addLog(stepId) {
    const pair = scenario.steps[stepId];
    const node = STEP_NODE[stepId];
    const li = document.createElement('li');
    li.style.setProperty('--c', KEY_COLOR[node]);
    const key = document.createElement('span');
    key.className = 'log-key';
    key.textContent = STEP_KEY[stepId];
    li.append(key);
    ['en', 'ar'].forEach((l, i) => {
      const msg = document.createElement('span');
      msg.className = 'log-msg';
      msg.lang = l;
      msg.textContent = pair[i];
      li.append(msg);
    });
    log.append(li);
    while (log.children.length > 5) log.firstElementChild.remove();
  }

  function settleActive() {
    canvas.querySelectorAll('[data-node].is-active').forEach((n) => {
      n.classList.remove('is-active');
      n.classList.add('is-done');
    });
  }

  function resetDiagram() {
    canvas.querySelectorAll('[data-node]').forEach((n) => n.classList.remove('is-active', 'is-done'));
    canvas.querySelectorAll('.flow').forEach((f) => f.classList.remove('is-done'));
    canvas.querySelectorAll('.flow-lit').forEach((f) => {
      f.classList.remove('is-on');
      f.style.strokeDasharray = '';
      f.style.strokeDashoffset = '';
    });
  }

  // A wait that stops counting while paused, off screen or in a background tab.
  function wait(ms) {
    return new Promise((resolve) => {
      let left = ms;
      let last = performance.now();
      const tick = () => {
        const now = performance.now();
        if (running()) left -= now - last;
        last = now;
        if (left <= 0) resolve();
        else setTimeout(tick, 50);
      };
      setTimeout(tick, 50);
    });
  }

  function travel(seg, gen) {
    const base = svg ? svg.querySelector('[data-seg="' + seg + '"]') : null;
    const lit = svg ? svg.querySelector('[data-lit="' + seg + '"]') : null;
    const finish = () => {
      if (gen !== generation) return;
      if (base) base.classList.add('is-done');
      if (lit) { lit.style.strokeDashoffset = '0'; lit.classList.add('is-on'); }
    };
    if (!base || !lit || !svgShown()) return wait(480).then(finish);

    return new Promise((resolve) => {
      let len = 0;
      try { len = base.getTotalLength(); } catch (e) { len = 0; }
      if (!len) { finish(); resolve(); return; }
      const duration = Math.max(380, len * 4.2);
      lit.style.strokeDasharray = len + ' ' + len;
      lit.style.strokeDashoffset = String(len);
      lit.classList.add('is-on');
      let elapsed = 0;
      let last = performance.now();
      const frame = (now) => {
        if (gen !== generation) { resolve(); return; }
        if (running()) elapsed += now - last;
        last = now;
        const p = Math.min(1, elapsed / duration);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        try {
          const pt = base.getPointAtLength(e * len);
          token.setAttribute('cx', pt.x.toFixed(1));
          token.setAttribute('cy', pt.y.toFixed(1));
        } catch (err) { /* diagram hidden mid-run */ }
        lit.style.strokeDashoffset = String(len * (1 - e));
        if (p < 1) requestAnimationFrame(frame);
        else { finish(); resolve(); }
      };
      requestAnimationFrame(frame);
    });
  }

  async function runOnce(path, gen) {
    token.setAttribute('cx', '80');
    token.setAttribute('cy', '38');
    canvas.classList.add('has-token');
    for (const [seg, stepId] of path) {
      if (seg) await travel(seg, gen);
      if (gen !== generation) return;
      settleActive();
      nodesOf(STEP_NODE[stepId]).forEach((n) => n.classList.add('is-active'));
      addLog(stepId);
      await wait(stepId === 'end' ? 700 : 560);
      if (gen !== generation) return;
    }
    settleActive();
    await wait(2200);
    if (gen !== generation) return;
    canvas.classList.remove('has-token');
    await wait(450);
    if (gen !== generation) return;
    resetDiagram();
    await wait(650);
  }

  async function loop(gen) {
    await wait(500);
    for (let i = 0; gen === generation; i += 1) {
      await runOnce(i % 2 === 0 ? PATH_STRAIGHT : PATH_REVIEW, gen);
    }
  }

  function renderStatic() {
    setState('static');
    resetDiagram();
    log.textContent = '';
    PATH_STRAIGHT.forEach(([seg, stepId]) => {
      if (seg && svg) {
        const base = svg.querySelector('[data-seg="' + seg + '"]');
        const lit = svg.querySelector('[data-lit="' + seg + '"]');
        if (base) base.classList.add('is-done');
        if (lit) lit.classList.add('is-on');
      }
      nodesOf(STEP_NODE[stepId]).forEach((n) => n.classList.add('is-done'));
      addLog(stepId);
    });
  }

  function start() {
    generation += 1;
    paintScenario();
    if (reduceMotion) { renderStatic(); return; }
    resetDiagram();
    canvas.classList.remove('has-token');
    log.textContent = '';
    if (!paused) setState('running');
    loop(generation);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = SCENARIOS[tab.getAttribute('data-scenario')];
      if (!next || next === scenario) return;
      scenario = next;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      start();
    });
  });

  if (toggle) {
    toggle.addEventListener('click', () => {
      paused = !paused;
      setState(paused ? 'paused' : 'running');
    });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1].isIntersecting;
    }, { threshold: 0.1 }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; });

  start();
})();
