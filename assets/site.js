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

  /* ---------- Scroll progress and card spotlight ---------- */

  const progress = document.querySelector('.progress');
  if (progress) {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progress.style.setProperty('--p', String(pct));
      progress.classList.toggle('is-on', pct > 0.005);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }

  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.spot').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Career path ---------- */

  const career = document.querySelector('[data-career]');
  if (career) {
    const steps = career.querySelectorAll('[data-step]');
    const panels = career.querySelectorAll('[data-panel]');
    const show = (key) => {
      steps.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-step') === key)));
      panels.forEach((pnl) => { pnl.hidden = pnl.getAttribute('data-panel') !== key; });
    };
    steps.forEach((b) => b.addEventListener('click', () => show(b.getAttribute('data-step'))));
    show('lead');
  }

  /* ---------- Stack map ---------- */

  const stack = document.querySelector('[data-stack]');
  if (stack) {
    const filters = stack.querySelectorAll('[data-filter]');
    const chipsAll = stack.querySelectorAll('[data-tags]');
    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.getAttribute('data-filter');
        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        stack.classList.toggle('is-filtered', f !== 'all');
        chipsAll.forEach((c) => {
          const on = f === 'all' || c.getAttribute('data-tags').split(' ').indexOf(f) !== -1;
          c.classList.toggle('is-on', f !== 'all' && on);
        });
      });
    });
  }

  /* ---------- Try a workflow ---------- */

  const demo = document.querySelector('[data-demo]');
  if (demo) {
    const form = demo.querySelector('[data-demo-form]');
    const typeSel = demo.querySelector('[data-demo-type]');
    const amountIn = demo.querySelector('[data-demo-amount]');
    const submitBtn = demo.querySelector('[data-demo-submit]');
    const errorEl = demo.querySelector('[data-demo-error]');
    const flowNodes = demo.querySelectorAll('[data-demo-flow] [data-step]');
    const taskBox = demo.querySelector('[data-demo-task]');
    const taskText = demo.querySelector('[data-demo-task-text]');
    const statusEl = demo.querySelector('[data-demo-status]');
    const rowsEl = demo.querySelector('[data-demo-rows]');
    const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nfDemo = new Intl.NumberFormat('en-US');
    const T = {
      types: { travel: ['Travel', 'سفر'], equipment: ['Equipment', 'معدات'], training: ['Training course', 'دورة تدريبية'] },
      status: {
        idle: ['Waiting for a request.', 'بانتظار طلب.'],
        running: ['The process is running…', 'الإجراء يعمل…'],
        waiting: ['Waiting for the manager. That’s you.', 'بانتظار المدير، وهو أنت.'],
        approved: ['Approved and sent to finance.', 'تمت الموافقة وأُرسل للمالية.'],
        auto: ['Under the limit, approved automatically.', 'أقل من الحد، تمت الموافقة تلقائياً.'],
        rejected: ['Rejected. Nothing was sent to finance.', 'رُفض الطلب، ولم يُرسل شيء للمالية.']
      },
      rowStatus: {
        progress: ['In progress', 'قيد التنفيذ'], waiting: ['Waiting for approval', 'بانتظار الموافقة'],
        approved: ['Approved', 'موافق عليه'], auto: ['Auto-approved', 'موافقة تلقائية'], rejected: ['Rejected', 'مرفوض']
      },
      task: ['You’re the manager now. Request #%id: %type, %amount JOD.', 'أنت المدير الآن. الطلب رقم %id: %type، %amount دينار.']
    };
    const records = [];
    let nextId = 1041;
    let state = 'idle';
    let current = null;
    let pendingDecision = null;
    const ix = () => (lang() === 'ar' ? 1 : 0);
    const pause = (ms) => new Promise((r) => setTimeout(r, fast ? 0 : ms));
    const node = (k) => demo.querySelector('[data-demo-flow] [data-step="' + k + '"]');
    const mark = (k, cls) => { const n = node(k); n.classList.remove('is-active'); n.classList.add(cls); };
    const activate = (k) => { node(k).classList.add('is-active'); };

    function renderRows() {
      if (!records.length) return;
      rowsEl.textContent = '';
      records.slice().reverse().forEach((r) => {
        const tr = document.createElement('tr');
        tr.className = 'is-' + r.status;
        const cells = ['#' + r.id, T.types[r.type][ix()], nfDemo.format(r.amount) + (ix() ? ' دينار' : ' JOD'), T.rowStatus[r.status][ix()]];
        cells.forEach((c, i) => {
          const td = document.createElement('td');
          if (i === 3) { const b = document.createElement('span'); b.className = 'demo-badge'; b.textContent = c; td.append(b); }
          else td.textContent = c;
          tr.append(td);
        });
        rowsEl.append(tr);
      });
    }
    function setStatus(key) { state = key; statusEl.textContent = T.status[key][ix()]; }
    function paintOptions() {
      typeSel.querySelectorAll('option').forEach((o) => { o.textContent = o.getAttribute('data-' + lang()); });
    }
    function paintTask() {
      if (!current) return;
      taskText.textContent = T.task[ix()].replace('%id', current.id).replace('%type', T.types[current.type][ix()]).replace('%amount', nfDemo.format(current.amount));
    }
    langListeners.push(() => { paintOptions(); setStatus(state); renderRows(); paintTask(); });

    async function run(rec) {
      submitBtn.disabled = true;
      flowNodes.forEach((n) => n.classList.remove('is-active', 'is-done', 'is-skipped', 'is-rejected'));
      setStatus('running');
      activate('submit'); await pause(450); mark('submit', 'is-done');
      activate('check'); await pause(600); mark('check', 'is-done');
      activate('gw'); await pause(600); mark('gw', 'is-done');
      if (rec.amount > 500) {
        activate('approve');
        rec.status = 'waiting'; renderRows();
        current = rec; paintTask();
        taskBox.hidden = false;
        setStatus('waiting');
        const decision = await new Promise((resolve) => { pendingDecision = resolve; });
        taskBox.hidden = true;
        if (decision === 'reject') {
          mark('approve', 'is-rejected');
          node('pay').classList.add('is-skipped');
          activate('end'); await pause(450); mark('end', 'is-done');
          rec.status = 'rejected'; setStatus('rejected');
        } else {
          mark('approve', 'is-done');
          activate('pay'); await pause(600); mark('pay', 'is-done');
          activate('end'); await pause(450); mark('end', 'is-done');
          rec.status = 'approved'; setStatus('approved');
        }
      } else {
        node('approve').classList.add('is-skipped');
        activate('pay'); await pause(600); mark('pay', 'is-done');
        activate('end'); await pause(450); mark('end', 'is-done');
        rec.status = 'auto'; setStatus('auto');
      }
      current = null;
      renderRows();
      submitBtn.disabled = false;
    }

    demo.querySelectorAll('[data-decision]').forEach((b) => {
      b.addEventListener('click', () => {
        if (pendingDecision) { const r = pendingDecision; pendingDecision = null; r(b.getAttribute('data-decision')); }
      });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;
      const amount = Math.round(Number(amountIn.value));
      if (!amount || amount < 1) { errorEl.hidden = false; amountIn.focus(); return; }
      errorEl.hidden = true;
      const rec = { id: nextId++, type: typeSel.value, amount, status: 'progress' };
      records.push(rec);
      if (records.length > 5) records.shift();
      renderRows();
      run(rec);
    });
    paintOptions();
    setStatus('idle');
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
