/* =========================================================================
   MediBook — front-end behaviour
   ========================================================================= */
(function () {
  'use strict';

  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* --------------------------------------------------------- 1. Theme --- */
  const THEME_KEY = 'medibook_theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    $$('#themeToggle svg').forEach((svg) => {
      const useNight = theme === 'light';
      svg.outerHTML = useNight
        ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><path d="M21 13.2A9 9 0 1 1 10.8 3a7 7 0 0 0 10.2 10.2z"/></svg>'
        : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.5M12 20v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M1.5 12H4M20 12h2.5M4.2 19.8L6 18M18 6l1.8-1.8"/></svg>';
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('#themeToggle')) {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    }
  });

  /* ---------------------------------------------------------- 2. Nav ---- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('#navToggle')) {
      $('#mainNav')?.classList.toggle('open');
    }

    const toggle = e.target.closest('[data-dropdown-toggle]');
    if (toggle) {
      e.preventDefault();
      const menu = toggle.parentElement.querySelector('[data-dropdown-menu]');
      const wasOpen = menu.classList.contains('open');
      $$('[data-dropdown-menu].open').forEach((m) => m.classList.remove('open'));
      if (!wasOpen) menu.classList.add('open');
      return;
    }

    if (!e.target.closest('[data-dropdown]')) {
      $$('[data-dropdown-menu].open').forEach((m) => m.classList.remove('open'));
    }
  });

  document.addEventListener('click', function (e) {
    if (e.target.closest('#sideToggle')) {
      $('#dashSide')?.classList.toggle('open');
    }
  });

  /* ----------------------------------------------- 3. Confirm + modals -- */
  document.addEventListener('submit', function (e) {
    const form = e.target;
    const msg  = form.dataset.confirm;
    if (msg && !window.confirm(msg)) {
      e.preventDefault();
      return;
    }
    if (form.dataset.busy === '1') {
      e.preventDefault();
      return;
    }
    form.dataset.busy = '1';
    const btn = form.querySelector('button[type="submit"], input[type="submit"]');
    if (btn && !form.dataset.noSpinner) {
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span> Working…';
      btn.disabled = true;
      window.setTimeout(function () {
        btn.innerHTML = original;
        btn.disabled = false;
      }, 12000);
    }
  });

  document.addEventListener('click', function (e) {
    const openBtn = e.target.closest('[data-modal-open]');
    if (openBtn) {
      e.preventDefault();
      const modal = document.getElementById(openBtn.dataset.modalOpen);
      if (modal) {
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
      return;
    }
    const closeBtn = e.target.closest('[data-modal-close]');
    if (closeBtn) {
      e.preventDefault();
      const modal = closeBtn.closest('.modal-backdrop');
      if (modal) {
        modal.classList.remove('open');
        document.body.style.overflow = '';
      }
    }
  });

  document.addEventListener('click', function (e) {
    if (e.target.classList.contains('modal-backdrop')) {
      e.target.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  /* -------------------------------------------------------- 4. Flashes --- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-dismiss]')) {
      e.target.closest('.alert')?.remove();
    }
  });

  setTimeout(function () {
    $$('#flashStack .alert-success, #flashStack .alert-info').forEach((el) => {
      el.style.transition = 'opacity .4s, transform .4s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      setTimeout(() => el.remove(), 420);
    });
  }, 6500);

  /* -------------------------------------------------------- 5. Toasts --- */
  window.medibookToast = function (message, kind) {
    const host = $('#toastHost');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (kind === 'error' ? 'err' : 'ok');
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => el.remove(), 320);
    }, 4000);
  };

  /* -------------------------------------------- 6. Auto-submit filters --- */
  $$('[data-autosubmit]').forEach((el) => {
    el.addEventListener('change', function () { el.form?.submit(); });
  });

  /* ------------------------------------------------- 7. Booking widget -- */
  const slotGrid = $('[data-slots]');
  if (slotGrid) {
    const hidden = $('[name="start_time"]');
    const summary = $('[data-slot-summary]');
    const dateLabel = $('[data-date-label]');

    slotGrid.addEventListener('click', function (e) {
      const btn = e.target.closest('.slot');
      if (!btn || btn.disabled) return;
      $$('.slot', slotGrid).forEach((s) => s.classList.remove('selected'));
      btn.classList.add('selected');
      if (hidden) hidden.value = btn.dataset.time || '';
      if (summary) {
        summary.textContent = (dateLabel ? dateLabel.textContent + ' at ' : '') + (btn.textContent.trim());
        const box = $('[data-slot-box]');
        if (box) box.classList.add('callout', 'brand');
      }
    });

    // Keep a previously chosen slot highlighted after a validation bounce.
    if (hidden && hidden.value) {
      const pre = slotGrid.querySelector('.slot[data-time="' + hidden.value + '"]');
      if (pre) pre.classList.add('selected');
    }
  }

  /* ------------------------------------------------- 8. Rating selector -- */
  $$('[data-rating]').forEach(function (wrap) {
    const input = wrap.querySelector('input[type="hidden"]');
    const stars = $$('.star-btn', wrap);
    const label  = $('[data-rating-label]', wrap);

    const paint = (value) => {
      stars.forEach((s) => {
        const on = Number(s.dataset.value) <= value;
        s.classList.toggle('on', on);
        s.style.color = on ? '#f5a524' : 'var(--ink-300)';
      });
      if (label) label.textContent = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][value] || 'Rate';
    };

    stars.forEach((s) => {
      s.addEventListener('click', function () {
        const v = Number(s.dataset.value);
        if (input) input.value = String(v);
        paint(v);
      });
      s.addEventListener('mouseenter', () => paint(Number(s.dataset.value)));
    });
    wrap.addEventListener('mouseleave', () => paint(Number(input?.value || 0)));
    paint(Number(input?.value || 0));
  });

  /* ------------------------------------------------ 9. Password helper -- */
  $$('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
    });
  });

  $$('[data-strength]').forEach(function (input) {
    const bar   = $('[data-strength-bar]', input.form);
    const label = $('[data-strength-label]', input.form);
    if (!bar) return;
    input.addEventListener('input', function () {
      const v = input.value;
      let score = 0;
      if (v.length >= 8) score++;
      if (/[A-Z]/.test(v)) score++;
      if (/\d/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v)) score++;
      if (v.length >= 12) score++;
      const pct = [0, 20, 40, 60, 80, 100][score];
      bar.style.width = pct + '%';
      bar.style.background = score <= 1 ? 'var(--danger)' : score <= 2 ? 'var(--warning)' : score <= 3 ? '#3b82f6' : 'var(--success)';
      if (label) label.textContent = ['', 'Very weak', 'Weak', 'Fair', 'Good', 'Strong'][score] || '';
    });
  });

  /* ------------------------------------------------- 10. Copy buttons --- */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    e.preventDefault();
    const text = btn.dataset.copy;
    const done = () => {
      const old = btn.innerHTML;
      btn.innerHTML = 'Copied!';
      window.medibookToast('Copied to clipboard');
      setTimeout(() => { btn.innerHTML = old; }, 1400);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(done).catch(() => window.prompt('Copy this value:', text));
    } else {
      window.prompt('Copy this value:', text);
    }
  });

  /* -------------------------------------------- 11. Demo login buttons -- */
  $$('.demo-row').forEach(function (row) {
    row.addEventListener('click', function () {
      const email = row.dataset.email;
      const pass  = row.dataset.password;
      if (!email || !pass) return;
      const form = $('#loginForm');
      if (!form) return;
      form.email.value = email;
      form.password.value = pass;
      form.querySelector('button[type="submit"]').click();
    });
  });

  /* ------------------------------------------ 12. Fee / total preview --- */
  $$('[data-fee-source]').forEach(function (input) {
    const target = $('[data-fee-target]');
    if (!target) return;
    const update = () => {
      const fee = Number(input.dataset.feeSource) || Number(input.value) || 0;
      target.textContent = '₹' + fee.toLocaleString('en-IN');
    };
    input.addEventListener('input', update);
    input.addEventListener('change', update);
  });

  /* ------------------------------------------- 13. Tabs & pill filters -- */
  $$('[data-pill]').forEach(function (pill) {
    pill.addEventListener('click', function (e) {
      e.preventDefault();
      const form = pill.dataset.pill;
      if (form) {
        const input = document.querySelector('[name="' + form + '"]');
        if (input) { input.value = pill.dataset.value || ''; input.form.submit(); return; }
      }
      if (pill.tagName === 'A' && pill.getAttribute('href')) {
        window.location.href = pill.getAttribute('href');
      }
    });
  });

  /* ------------------------------------------- 14. Schedule day toggle - */
  $$('[data-day-toggle]').forEach(function (checkbox) {
    const day = checkbox.getAttribute('data-day-toggle');
    const rows = $$('.schedule-row[data-day-row="' + day + '"]');
    const sync = () => {
      rows.forEach((row) => {
        const own = row.querySelector('[data-day-toggle]');
        row.classList.toggle('off', own ? !own.checked : !checkbox.checked);
        $$('input[type="time"], select', row).forEach((i) => {
          i.disabled = own ? !own.checked : !checkbox.checked;
        });
      });
    };
    checkbox.addEventListener('change', sync);
    sync();
  });

  /* -------------------------------------------- 15. Print appointment -- */
  $$('[data-print]').forEach((btn) => btn.addEventListener('click', () => window.print()));
})();
