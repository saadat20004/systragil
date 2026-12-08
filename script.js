/* Systragil Camping Ground — shared behaviour */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  /* smooth page transitions: fade in on load, fade out before leaving */
  requestAnimationFrame(() => body.classList.add('is-ready'));
  window.addEventListener('pageshow', e => { if (e.persisted) body.classList.remove('is-leaving'); body.classList.add('is-ready'); });
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || /^https?:/i.test(href)) return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || reduce) return;
      e.preventDefault();
      body.classList.add('is-leaving');
      setTimeout(() => { window.location.href = href; }, 320);
    });
  });

  /* header shadow + back-to-top */
  const header = document.querySelector('.site-header');
  const toTop = document.querySelector('.to-top');
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('scrolled', y > 10);
    toTop && toTop.classList.toggle('show', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* mobile menu */
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    const icon = burger.querySelector('i');
    const setOpen = open => {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (icon) { icon.classList.toggle('fa-bars', !open); icon.classList.toggle('fa-xmark', open); }
    };
    burger.addEventListener('click', e => {
      e.stopPropagation();
      setOpen(!nav.classList.contains('open'));
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', e => {
      if (nav.classList.contains('open') && !e.target.closest('.nav') && !e.target.closest('.burger')) setOpen(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setOpen(false); });
  }

  /* reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal, .dist').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* hero depth: far / mid / close layers shift by different amounts with the pointer */
  const hero = document.querySelector('.hero');
  if (hero && !reduce && window.matchMedia('(pointer:fine)').matches) {
    let raf = null;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { hero.style.setProperty('--mx', mx.toFixed(3)); hero.style.setProperty('--my', my.toFixed(3)); });
    });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
  }

  /* tabs (directions) */
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          select(n); n.focus();
        }
      });
    });
  });

  /* copy GPS */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const txt = btn.getAttribute('data-copy');
      try { await navigator.clipboard.writeText(txt); } catch (e) {
        const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      const old = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      setTimeout(() => { btn.innerHTML = old; }, 1800);
    });
  });

  /* lightbox */
  const gal = document.querySelector('.gallery');
  if (gal) {
    const items = [...gal.querySelectorAll('button')];
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><button class="lb-btn lb-prev" aria-label="Previous photo"><i class="fa-solid fa-chevron-left"></i></button><figure style="margin:0"><img alt=""><p></p></figure><button class="lb-btn lb-next" aria-label="Next photo"><i class="fa-solid fa-chevron-right"></i></button>';
    document.body.appendChild(lb);
    const img = lb.querySelector('img'), cap = lb.querySelector('p');
    let idx = 0, last = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const im = items[idx].querySelector('img');
      img.src = items[idx].dataset.full || im.src; img.alt = im.alt; cap.textContent = im.alt;
    };
    const open = i => { last = document.activeElement; show(i); lb.classList.add('open'); body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('open'); body.style.overflow = ''; last && last.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }

  /* stay cost estimator (Summer 2026 prices from the campsite) */
  const calc = document.getElementById('calc');
  if (calc) {
    const P = { adult: 2000, senior: 1700, tax: 400, power: 1200 };
    const state = { nights: 2, adult: 2, senior: 0, child: 0, units: 1 };
    const limits = { nights: [1, 30], adult: [0, 12], senior: [0, 12], child: [0, 12], units: [1, 6] };
    const fmt = n => n.toLocaleString('en-US').replace(/,/g, '.') + ' ISK';
    const render = () => {
      Object.keys(state).forEach(k => { const o = calc.querySelector('[data-out="' + k + '"]'); if (o) o.textContent = state[k]; });
      const power = calc.querySelector('#power').checked;
      const perNight = state.adult * P.adult + state.senior * P.senior + state.units * P.tax + (power ? P.power * state.units : 0);
      const total = perNight * state.nights;
      calc.querySelector('[data-total]').textContent = fmt(total);
      calc.querySelector('[data-per]').textContent = fmt(perNight) + ' per night';
    };
    calc.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.key, d = +b.dataset.step, [lo, hi] = limits[k];
      state[k] = Math.min(hi, Math.max(lo, state[k] + d));
      render();
    }));
    calc.querySelector('#power').addEventListener('change', render);
    render();
  }

  /* year */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
