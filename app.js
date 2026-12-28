(() => {
  'use strict';

  const articleBody = document.getElementById('articleBody');
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* 1. Author click -> expand affiliations and highlight */
  const affDetails = document.getElementById('affiliationsDetails');
  const authorLinks = document.querySelectorAll('.author-link');
  authorLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const affId = `aff-${btn.dataset.aff}`;
      const wasActive = btn.classList.contains('active');
      authorLinks.forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.affiliations-list li').forEach((li) => li.classList.remove('highlight'));

      if (!wasActive) {
        if (affDetails) affDetails.open = true;
        btn.classList.add('active');
        document.getElementById(affId)?.classList.add('highlight');
      }
    });
  });

  /* 2. Scroll-spy on right-rail Table of Contents */
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const sectionTargets = tocLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const el = id ? document.getElementById(id) : null;
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  function updateActiveSection() {
    let current = sectionTargets[0];
    const offset = 110;
    for (const item of sectionTargets) {
      if (item.el.getBoundingClientRect().top <= offset) {
        current = item;
      }
    }
    if (current) {
      tocLinks.forEach((l) => l.classList.remove('active'));
      current.link.classList.add('active');
    }
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();

  /* 3. Automatic in-text citation linking + reference preview popover */
  const citationRules = [
    { re: /Alarcon y Marikawa,\s*2022/g, id: 'ref-alarcon-2022' },
    { re: /Aoki,\s*2022/g, id: 'ref-aoki-2022' },
    { re: /Artus y Chazaud,\s*2014/g, id: 'ref-artus-2014' },
    { re: /Athanasouli (?:<em>)?et al\.(?:<\/em>)?,\s*2025/g, id: 'ref-athanasouli-2025' },
    { re: /Bedzhov (?:<em>)?et al\.(?:<\/em>)?,\s*2014/g, id: 'ref-bedzhov-2014-phil' },
    { re: /Bedzhov y Zernicka[–-]Goetz,\s*2014/g, id: 'ref-bedzhov-2014-cell' },
    { re: /Bianchi (?:<em>)?et al\.(?:<\/em>)?,\s*2014/g, id: 'ref-bianchi-2014' },
    { re: /Burtscher y Lickert,\s*2009/g, id: 'ref-burtscher-2009' },
    { re: /Chan (?:<em>)?et al\.(?:<\/em>)?,\s*2019/g, id: 'ref-chan-2019' },
    { re: /Chowdhary y Hadjantonakis,\s*2022/g, id: 'ref-chowdhary-2022' },
    { re: /Dai (?:<em>)?et al\.(?:<\/em>)?,\s*2024/g, id: 'ref-dai-2024' },
    { re: /Fierro[–-]González (?:<em>)?et al\.(?:<\/em>)?,\s*2013/g, id: 'ref-fierro-2013' },
    { re: /Gilbert y Barresi,\s*2020/g, id: 'ref-gilbert-2020' },
    { re: /Herrero (?:<em>)?et al\.(?:<\/em>)?,\s*2005/g, id: 'ref-herrero-2005' },
    { re: /Hiramatsu (?:<em>)?et al\.(?:<\/em>)?,\s*2013/g, id: 'ref-hiramatsu-2013' },
    { re: /Huang (?:<em>)?et al\.(?:<\/em>)?,\s*2024/g, id: 'ref-huang-2024' },
    { re: /James (?:<em>)?et al\.(?:<\/em>)?,\s*2020/g, id: 'ref-james-2020' },
    { re: /Jin (?:<em>)?et al\.(?:<\/em>)?,\s*2011/g, id: 'ref-jin-2011' },
    { re: /Kojima (?:<em>)?et al\.(?:<\/em>)?,\s*2025/g, id: 'ref-kojima-2025' },
    { re: /Kwon (?:<em>)?et al\.(?:<\/em>)?,\s*2008/g, id: 'ref-kwon-2008' },
    { re: /La Spina (?:<em>)?et al\.(?:<\/em>)?,\s*2016/g, id: 'ref-laspina-2016' },
    { re: /Litscher y Wassarman,\s*1996/g, id: 'ref-litscher-1996' },
    { re: /Maître (?:<em>)?et al\.(?:<\/em>)?,\s*2015/g, id: 'ref-maitre-2015' },
    { re: /Maître (?:<em>)?et al\.(?:<\/em>)?,\s*2016/g, id: 'ref-maitre-2016' },
    { re: /Manjon (?:<em>)?et al\.(?:<\/em>)?,\s*2025/g, id: 'ref-manjon-2025' },
    { re: /Morriss[–-]Kay y Srinivas,\s*2024/g, id: 'ref-morriss-2024' },
    { re: /Myles y Primakoff,\s*1997/g, id: 'ref-myles-1997' },
    { re: /Pereira (?:<em>)?et al\.(?:<\/em>)?\s*\(2011\)/g, id: 'ref-pereira-2011' },
    { re: /Ryan (?:<em>)?et al\.(?:<\/em>)?,\s*2019/g, id: 'ref-ryan-2019' },
    { re: /Scheffler (?:<em>)?et al\.(?:<\/em>)?,\s*2021/g, id: 'ref-scheffler-2021' },
    { re: /Siu (?:<em>)?et al\.(?:<\/em>)?,\s*2021/g, id: 'ref-siu-2021' },
    { re: /Skory (?:<em>)?et al\.(?:<\/em>)?(?:,\s*2026|\s*\(2026\))/g, id: 'ref-skory-2026' },
    { re: /Solter (?:<em>)?et al\.(?:<\/em>)?,\s*2002/g, id: 'ref-solter-2002' },
    { re: /Stival (?:<em>)?et al\.(?:<\/em>)?,\s*2018/g, id: 'ref-stival-2018' },
    { re: /Tarkowski en 1959/g, id: 'ref-tarkowski-1959' },
    { re: /University of New South Wales,\s*2026/g, id: 'ref-unsw-2026' },
    { re: /Wassarman y Litscher,\s*2018/g, id: 'ref-wassarman-2018' },
    { re: /Wen y Wang,\s*2025/g, id: 'ref-wen-2025' },
    { re: /White (?:<em>)?et al\.(?:<\/em>)?,\s*2018/g, id: 'ref-white-2018' },
    { re: /Wu y Wang,\s*2026/g, id: 'ref-wu-2026' },
    { re: /Wylie y Anderson,\s*2002/g, id: 'ref-wylie-2002' },
    { re: /Xu (?:<em>)?et al\.(?:<\/em>)?,\s*2021/g, id: 'ref-xu-2021' },
    { re: /Yang,\s*2025/g, id: 'ref-yang-2025' },
    { re: /Young (?:<em>)?et al\.(?:<\/em>)?,\s*2015/g, id: 'ref-young-2015' },
    { re: /Zalazar (?:<em>)?et al\.(?:<\/em>)?,\s*2020/g, id: 'ref-zalazar-2020' },
    { re: /Zhang (?:<em>)?et al\.(?:<\/em>)?,\s*2021/g, id: 'ref-zhang-2021' },
  ];

  const proseTargets = articleBody.querySelectorAll('section:not(#referencias) p, figcaption');
  proseTargets.forEach((el) => {
    let html = el.innerHTML;
    citationRules.forEach(({ re, id }) => {
      html = html.replace(re, (match) => {
        return `<a href="#${id}" class="cite-link" data-ref-id="${id}">${match}</a>`;
      });
    });
    el.innerHTML = html;
  });

  const popover = document.getElementById('citePopover');
  const popoverBody = document.getElementById('citePopoverBody');
  const closePopoverBtn = document.getElementById('closePopover');

  function openCitePopover(refId, anchorEl) {
    const refItem = document.getElementById(refId);
    if (!refItem) return;

    const refClone = refItem.querySelector('div').cloneNode(true);
    const linksWrap = refClone.querySelector('.ref-links');
    const externalLink = linksWrap?.querySelector('a');
    const externalHref = externalLink ? externalLink.href : null;
    if (linksWrap) linksWrap.remove();

    popoverBody.innerHTML = `
      <div>${refClone.innerHTML.trim()}</div>
      <div class="cite-popover-actions">
        <a href="#${refId}" data-jump-ref="${refId}">Ir a Referencias</a>
        ${externalHref ? `<a href="${externalHref}" target="_blank" rel="noopener noreferrer">Abrir artículo</a>` : ''}
      </div>
    `;

    popover.classList.add('open');

    const rect = anchorEl.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    let top = rect.bottom + 8;
    let left = rect.left;

    if (left + popRect.width > window.innerWidth - 12) {
      left = window.innerWidth - popRect.width - 12;
    }
    if (left < 12) left = 12;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popRect.height - 8);
    }

    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  }

  function closePopover() {
    popover.classList.remove('open');
  }

  function jumpToReference(refId) {
    closePopover();
    const refEl = document.getElementById(refId);
    if (!refEl) return;
    if (refEl.classList.contains('hidden-by-filter')) {
      const refSearch = document.getElementById('refSearch');
      if (refSearch) {
        refSearch.value = '';
        refSearch.dispatchEvent(new Event('input'));
      }
    }
    refEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.querySelectorAll('.ref-item.flash-highlight').forEach((el) => el.classList.remove('flash-highlight'));
    refEl.classList.add('flash-highlight');
    setTimeout(() => refEl.classList.remove('flash-highlight'), 2400);
  }

  articleBody.addEventListener('click', (e) => {
    const link = e.target.closest('a.cite-link[data-ref-id]');
    if (!link) return;
    e.preventDefault();
    openCitePopover(link.dataset.refId, link);
  });

  popoverBody.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump-ref]');
    if (!jump) return;
    e.preventDefault();
    jumpToReference(jump.dataset.jumpRef);
  });

  closePopoverBtn?.addEventListener('click', closePopover);
  document.addEventListener('click', (e) => {
    if (!popover.classList.contains('open')) return;
    if (e.target.closest('#citePopover') || e.target.closest('a.cite-link[data-ref-id]')) return;
    closePopover();
  });

  /* 4. Filter references */
  const refSearch = document.getElementById('refSearch');
  const refItems = Array.from(document.querySelectorAll('#referencesList .ref-item'));
  refSearch?.addEventListener('input', () => {
    const q = refSearch.value.trim().toLowerCase();
    refItems.forEach((item) => {
      const match = !q || item.textContent.toLowerCase().includes(q);
      item.classList.toggle('hidden-by-filter', !match);
    });
  });

  /* 5. Cite modal & copy actions */
  const citeModal = document.getElementById('citeModal');
  document.querySelectorAll('[data-open-cite]').forEach((btn) => {
    btn.addEventListener('click', () => citeModal.classList.add('open'));
  });

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        showToast('Copiado al portapapeles');
      } catch {
        showToast('Selecciona el texto para copiarlo');
      }
    });
  });

  document.getElementById('copyLinkBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Enlace copiado al portapapeles');
    } catch {
      showToast(window.location.href);
    }
  });

  /* 6. Figure Lightbox */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxCaption = document.getElementById('lightboxCaption');

  function openLightbox(figId) {
    const fig = document.getElementById(figId);
    const media = fig?.querySelector('.figure-canvas img, .figure-canvas svg');
    const caption = fig?.querySelector('figcaption');
    if (!media) return;
    lightboxTitle.textContent = figId === 'figura-1' ? 'Figura 1' : 'Figura 2';
    lightboxStage.innerHTML = media.outerHTML;
    lightboxCaption.innerHTML = caption ? caption.innerHTML : '';
    lightboxModal.classList.add('open');
  }

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger.dataset.lightbox));
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal)?.classList.remove('open');
    });
  });

  [citeModal, lightboxModal].forEach((modal) => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePopover();
      citeModal?.classList.remove('open');
      lightboxModal?.classList.remove('open');
    }
  });
})();
