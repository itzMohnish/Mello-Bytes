/* Mello Bytes — lightweight interactions */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header border + mobile navigation */
  const header = $('#siteHeader');
  const menuButton = $('#menuButton');
  const nav = $('#siteNav');

  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const closeMenu = () => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  };

  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  $$('#siteNav a').forEach(link => link.addEventListener('click', closeMenu));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 640) closeMenu(); });

  /* Scroll entrance */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        if (delay) setTimeout(() => entry.target.classList.add('in-view'), delay);
        else entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Bytes HTML/CSS character (from bot-character.html) ---------- */
  const characterNote = $('#characterNote');
  const bots = $$('[data-bytes]');
  const moods = ['', 'happy', 'wink', 'surprised', 'sleepy'];
  const greetings = [
    'Ready when you are.',
    'I will keep track of your tasks.',
    'One small step at a time.',
    'Working quietly in the background.'
  ];
  let greetingIndex = 0;

  bots.forEach(bot => {
    let i = 0, timer;
    function next() {
      bot.classList.remove(...moods.filter(Boolean));
      i = (i + 1) % moods.length;
      if (moods[i]) bot.classList.add(moods[i]);
      clearInterval(timer);
      if (!reduced) timer = setInterval(next, 2800);
    }
    if (!reduced) timer = setInterval(next, 2800);
    bot._nextMood = next;
    bot.addEventListener('click', () => {
      next();
      const text = greetings[greetingIndex % greetings.length];
      greetingIndex += 1;
      if (bot.id === 'characterButton') characterNote.textContent = text;
    });
  });

  /* Quick happy reaction used by the download confirmation */
  const react = (bot) => {
    if (!bot) return;
    bot.classList.remove(...moods.filter(Boolean));
    bot.classList.add('happy');
    clearTimeout(bot._reactTimer);
    bot._reactTimer = setTimeout(() => bot.classList.remove('happy'), 1200);
  };

  /* Eyes follow the pointer */
  if (!reduced) {
    window.addEventListener('pointermove', (e) => {
      bots.forEach(bot => {
        const r = bot.getBoundingClientRect();
        if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
        const face = $('.face', bot);
        if (!face) return;
        const x = Math.max(-10, Math.min(10, (e.clientX - r.left - r.width / 2) / 30));
        const y = Math.max(-7, Math.min(7, (e.clientY - r.top - r.height / 2) / 30));
        face.style.transform = `translate(${x}px, ${y}px)`;
      });
    }, { passive: true });
  }

  /* ---------- Interactive fictional desktop application ---------- */
  const appTabs = $$('.app-tab');
  const appPanels = $$('.app-panel');

  appTabs.forEach(tab => tab.addEventListener('click', () => {
    const screen = tab.dataset.appTab;
    appTabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    appPanels.forEach(panel => {
      const active = panel.id === `app-${screen}`;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      if (active && !reduced) {
        panel.style.animation = 'none';
        void panel.offsetWidth;
        panel.style.animation = '';
      }
    });
  }));

  /* Sample task checkboxes */
  const taskItems = $$('.task-item');
  const taskProgress = $('#taskProgress');
  const taskProgressBar = $('#taskProgressBar');
  const updateTasks = () => {
    const done = taskItems.filter(item => item.classList.contains('is-done')).length;
    taskProgress.textContent = `${done} of ${taskItems.length} done`;
    taskProgressBar.style.width = `${(done / taskItems.length) * 100}%`;
  };
  taskItems.forEach(item => {
    const check = $('.task-check', item);
    check.addEventListener('click', () => {
      const done = item.classList.toggle('is-done');
      check.setAttribute('aria-pressed', String(done));
      $('.task-due', item).textContent = done ? 'Done' : (item.dataset.due || 'Pending');
      updateTasks();
    });
  });
  taskItems.forEach((item, i) => {
    item.dataset.due = ['Done', '5:00 PM', 'Tomorrow'][i];
  });
  updateTasks();

  /* Sample chat */
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');
  const chatLog = $('#chatLog');

  const addChatLine = (author, text, isUser) => {
    const line = document.createElement('div');
    line.className = `chat-line ${isUser ? 'chat-line-user' : 'chat-line-bytes'}`;
    const label = document.createElement('span');
    label.className = 'chat-author';
    label.textContent = author;
    const body = document.createElement('p');
    body.textContent = text;
    line.append(label, body);
    chatLog.appendChild(line);
    while (chatLog.children.length > 8) chatLog.removeChild(chatLog.firstElementChild);
    chatLog.scrollTop = chatLog.scrollHeight;
  };

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    addChatLine('You', text, true);
    chatInput.value = '';
    const q = text.toLowerCase();
    let reply = 'Got it. I will remember that and check back with you.';
    if (/task|deadline|due|study/.test(q)) reply = 'Your next deadline is Draft project outline at 5:00 PM. Want to break it into smaller steps?';
    else if (/note/.test(q)) reply = 'You have two notes here: Project ideas and Study plan.';
    else if (/stuck|hard|distract|difficult|begin/.test(q)) reply = "No worries. Tell me what's difficult and we will pick one manageable first step.";
    setTimeout(() => addChatLine('Bytes', reply, false), 220);
  });

  /* Taskbar clock */
  const clock = $('#taskbarClock');
  const updateClock = () => {
    clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- How it works: when you ask / when Bytes checks in ---------- */
  const modeContent = {
    ask: {
      description: 'Bytes responds when you give a command.',
      lines: [
        { who: 'You', text: '"What should I study today?"', user: true },
        { who: 'Bytes', text: 'Looking at your deadlines, the project outline is due at 5:00 PM. Want to start with the first section?', user: false }
      ]
    },
    checkin: {
      description: 'Bytes proactively provides reminders and useful updates.',
      lines: [
        { who: 'Bytes · 2-hour check-in', text: "Hey! How is your task going, and what's making it difficult?", user: false },
        { who: 'You', text: '"I got distracted and do not know where to begin."', user: true },
        { who: 'Bytes', text: "Saved. Let's break it into one small step and check back in two hours.", user: false }
      ]
    }
  };

  const modeTabs = $$('.mode-tab');
  const modeDemo = $('#modeDemo');

  const renderMode = (key) => {
    const data = modeContent[key];
    const lines = data.lines.map(line => `
      <div class="demo-line ${line.user ? 'demo-user' : ''}">
        <span>${line.who}</span>
        <p>${line.text}</p>
      </div>`).join('');
    modeDemo.innerHTML = `<p class="mode-description">${data.description}</p><div class="demo-exchange">${lines}</div>`;
    if (!reduced) {
      modeDemo.style.animation = 'none';
      void modeDemo.offsetWidth;
      modeDemo.style.animation = '';
    }
  };

  modeTabs.forEach(tab => tab.addEventListener('click', () => {
    modeTabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderMode(tab.dataset.mode);
  }));
  renderMode('ask');

  /* Download confirmation */
  const downloadMeta = $('#downloadMeta');
  const originalMeta = downloadMeta.textContent;
  $$('a[download]').forEach(link => link.addEventListener('click', () => {
    characterNote.textContent = 'Download started.';
    react($('#downloadBytes'));
    const file = link.getAttribute('href').split('/').pop();
    downloadMeta.textContent = `Download started — ${file}`;
    clearTimeout(downloadMeta._resetTimer);
    downloadMeta._resetTimer = setTimeout(() => { downloadMeta.textContent = originalMeta; }, 4000);
  }));
})();
