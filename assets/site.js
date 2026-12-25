(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const mobileMenu = window.matchMedia('(max-width: 950px)');
  const header = $('.site-header');
  const menu = $('.menu');
  const links = $('#navigation');
  const landing = document.body.classList.contains('landing');
  $('#year').textContent = new Date().getFullYear();

  function setMenu(open) {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    const open = !links.classList.contains('open');
    setMenu(open);
    if (open) links.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  mobileMenu.addEventListener('change', () => setMenu(false));

  // Highlight the section in view without changing the visitor's history.
  const sections = landing ? $$('#navigation a[href^="#"], .bar a[href="#contact"]').map(a => ({
    a, el: $(a.getAttribute('href'))
  })) : [];
  const bar = $('.reading-progress');
  let selected, scheduled = false;
  function updatePosition() {
    scheduled = false;
    if (landing) {
      const line = header.offsetHeight + Math.min(170, innerHeight * 0.25);
      const active = sections.filter(({el}) => el.getBoundingClientRect().top <= line).pop() || sections[0];
      if (active !== selected) {
        sections.forEach(({a}) => a.removeAttribute('aria-current'));
        active.a.setAttribute('aria-current', 'location');
        selected = active;
      }
    }
    if (bar) {
      const distance = Math.max(1, $('article').getBoundingClientRect().bottom + scrollY - innerHeight);
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / distance)) + ')';
    }
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updatePosition);
  }
  if (bar || landing) {
    updatePosition();
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    document.addEventListener('toggle', scheduleUpdate, true);
  }

  const filters = $$('.filters button');
  filters.forEach((button, pos) => button.addEventListener('click', () => {
    filters.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    $$('.posts article').forEach(card => {
      card.hidden = pos !== 0 && card.dataset.topic !== button.textContent;
    });
  }));

  if (!landing) return;

  // Tiny points of reflected light around the processor.
  const sparks = $('.sparks');
  [[19,32],[24,47],[33,15],[16,55],[39,10],[74,22],[80,38],[79,57],[87,32],[82,63],[20,81],[70,85],[66,12],[29,23],[11,41]].forEach(([x,y],index) => {
    const light = document.createElement('span');
    light.className = 'spark';
    light.style.cssText = 'left:'+x+'%;top:'+y+'%;animation-delay:-'+(index*1.23)+'s';
    sparks.append(light);
  });

  // Self-contained sample run. No real queue, account or extension is accessed.
  const panel = $('.console');
  const target = $('#target');
  const delay = $('#delay');
  const run = $('#run');
  const stop = $('#stop');
  const ticks = $$('.meter span');
  const editor = $('#editor');
  const input = $('#entries');
  let queue = [
    'Can you share the practice file?',
    'Where can I find the GST example?',
    'Is the session recording available?'
  ];
  let state = 'ready';
  let completed = 0;
  let timer;
  const labels = {
    ready: ['Ready', 'Start demo', 'Waiting to start'],
    running: ['Running', 'Pause', 'Measuring speed…'],
    paused: ['Paused', 'Resume', 'Timer paused'],
    stopped: ['Stopped', 'Start again', 'Run stopped'],
    complete: ['Complete', 'Run again', 'All tasks completed']
  };
  let started;
  function drawDemo() {
    const total = Number(target.value);
    const ratio = completed / total;
    const finished = state === 'complete' || (state === 'stopped' && completed > 0);
    const current = (finished ? completed - 1 : completed) % queue.length;
    const prefix = finished ? 'Last confirmed' : state === 'running' ? 'Checking' : 'Up next';
    $('#queue-label').textContent = prefix + ' · ' + (current + 1) + ' of ' + queue.length;
    $('#entry').textContent = queue[current];
    const [name, action, eta] = labels[state];
    panel.dataset.state = state;
    if ($('.status').textContent !== name) $('.status').textContent = name;
    $('#done').textContent = completed;
    $('#left').textContent = total - completed;
    $('#current').textContent = completed + ' / ' + total + ' tasks';
    $('#percent').textContent = Math.round(100 * ratio) + '%';
    $('#arc').setAttribute('stroke-dashoffset', String(100 - 100 * ratio));
    ticks.forEach((tick, idx) => tick.classList.toggle('filled', idx < Math.round(ticks.length * ratio)));
    $('#eta').textContent = state === 'running' && performance.now() - started >= 4900
      ? '~' + Math.ceil((total - completed) * Number(delay.value)) + 's left' : eta;
    $('#run span').textContent = action;

    const active = state === 'running' || state === 'paused';
    stop.disabled = !active;
    target.disabled = active;
    delay.disabled = state === 'running';
  }
  function changeState(next) {
    clearInterval(timer);
    state = next;
    if (state === 'ready') completed = 0;
    if (state === 'running') {
      started = performance.now();
      timer = setInterval(() => {
        completed++;
        if (completed >= Number(target.value)) changeState('complete');
        else drawDemo();
      }, Number(delay.value) * 1000);
    }
    drawDemo();
  }
  function startDemo() {
    if (state === 'running') return;
    if (state !== 'paused') completed = 0;
    changeState('running');
  }
  run.addEventListener('click', () => {
    if (state === 'running') changeState('paused');
    else startDemo();
  });
  stop.addEventListener('click', () => changeState('stopped'));
  $('#reset').addEventListener('click', () => changeState('ready'));
  target.addEventListener('change', () => changeState('ready'));
  delay.addEventListener('change', () => {
    if (state !== 'paused') changeState('ready');
  });
  let resumeOnClose;
  $('.queue-preview').addEventListener('click', () => {
    resumeOnClose = state === 'running';
    if (resumeOnClose) changeState('paused');
    input.value = queue.join('\n');
    input.setCustomValidity('');
    $('#editor-info').textContent = completed || resumeOnClose
      ? 'Saving resets demo progress. Cancel to return to this run.'
      : 'This sample queue won’t post to EduTrack.';
    editor.returnValue = '';
    editor.showModal();
  });
  function readQueue() {
    return [...new Set(input.value.split('\n').map(line => line.trim()).filter(Boolean))];
  }
  input.addEventListener('input', () => {
    input.setCustomValidity(readQueue().length ? '' : 'Add at least one sample comment.');
  });
  editor.addEventListener('close', () => {
    if (editor.returnValue === 'save') {
      queue = readQueue();
      changeState('ready');
    } else if (resumeOnClose) startDemo();
  });
  $('#try-demo').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const destination = window.matchMedia('(max-width: 760px)').matches || innerHeight < $('#product').offsetHeight + header.offsetHeight
      ? '#demo' : '#product';
    if (location.hash !== destination) location.hash = destination;
    else $(destination).scrollIntoView();
    $('#demo').focus({preventScroll:true});
    startDemo();
  });
  drawDemo();

  // WhatsApp opens a draft. Visitors confirm the message in WhatsApp.
  const form = $('#enquiryForm');
  const contactURL = $('#whatsapp').href;
  const service = $('#service');
  const result = $('#form-status');
  const hint = result.textContent;
  form.querySelector('button[type="submit"]').disabled = false;
  const fullName = $('#name');
  function resetDraft() {
    fullName.setCustomValidity('');
    result.textContent = hint;
  }
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => {
    service.value = a.dataset.plan;
    resetDraft();
  }));
  form.addEventListener('input', resetDraft);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!fullName.value.trim()) {
      fullName.setCustomValidity('Enter your name.');
      fullName.reportValidity();
      return;
    }
    const phone = $('#phone').value.trim();
    const details = $('#message').value.trim();
    const message = [
      'Hello EduDare, I’m interested in ' + service.selectedOptions[0].textContent + '.',
      'Name: ' + fullName.value.trim(),
      'Email: ' + $('#email').value.trim(),
      phone ? 'Phone: ' + phone : '',
      details
    ].filter(Boolean).join('\n');
    const link = document.createElement('a');
    link.href = contactURL + '?text=' + encodeURIComponent(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open the draft again';
    result.replaceChildren('Press send in WhatsApp to deliver your enquiry. ', link);
    link.click();
  });
})();
