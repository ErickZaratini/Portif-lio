/* EZ// PORTFÓLIO — BOOT PRINCIPAL */
(function () {
  'use strict';

  const certificados = window.certificados || [];

  function updateStats() {
    const total = document.querySelector('[data-stat-total]');
    const horas = document.querySelector('[data-stat-horas]');
    const inst = document.querySelector('[data-stat-inst]');
    if (!total || !horas || !inst) return;
    total.textContent = String(certificados.length).padStart(2, '0');
    horas.textContent = `${certificados.reduce((a, c) => a + (parseInt(c.carga, 10) || 0), 0)}h+`;
    inst.textContent = String(new Set(certificados.map(c => c.instituicao)).size).padStart(2, '0');
  }

  const grid = document.querySelector('[data-cert-grid]');
  const instClass = inst => String(inst).toLowerCase() === 'fiap' ? 'fiap' : 'soulcode';
  const fmt = iso => {
    const [a, m] = String(iso).split('-');
    return `${m || ''}/${a || ''}`;
  };

  function renderCerts(lista) {
    if (!grid) return;
    if (!lista.length) {
      grid.innerHTML = '<p class="mono" style="color:var(--text-muted)">Nenhum certificado nesta categoria ainda.</p>';
      return;
    }
    grid.innerHTML = lista.map(c => `
      <article class="cert-card">
        <div class="cert-card__inst">
          <span class="cert-card__logo mono">${c.instituicao}</span>
          <span class="cert-card__badge cert-card__badge--${instClass(c.instituicao)} mono">${c.tipo}</span>
        </div>
        <h3 class="cert-card__titulo">${c.titulo}</h3>
        <div class="cert-card__meta"><span>⏱ ${c.carga}</span><span>📅 ${fmt(c.conclusao)}</span></div>
        <div class="cert-card__tags">${c.competencias.slice(0, 3).map(t => `<span class="badge badge--ai">${t}</span>`).join('')}</div>
        <div class="cert-card__actions"><button class="btn btn--primary" type="button" data-cert-open="${c.id}">Ver →</button></div>
      </article>
    `).join('');
  }

  function initFiltros() {
    document.querySelectorAll('[data-filters] .filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filters] .filter').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const cat = btn.dataset.cat;
        renderCerts(cat === 'todos' ? certificados : certificados.filter(c => c.categoria === cat));
      });
    });
  }

  function initModal() {
    const modal = document.querySelector('[data-cert-modal]');
    if (!modal) return;
    const iframe = modal.querySelector('[data-modal-iframe]');
    const titulo = modal.querySelector('[data-modal-titulo]');
    const meta = modal.querySelector('[data-modal-meta]');
    const download = modal.querySelector('[data-modal-download]');
    const open = modal.querySelector('[data-modal-open]');

    function fechar() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      iframe.src = '';
      document.body.style.overflow = '';
    }

    function abrir(id) {
      const cert = certificados.find(c => String(c.id) === String(id));
      if (!cert) return;
      titulo.textContent = cert.titulo;
      meta.textContent = `${cert.instituicao} · ${cert.tipo} · ${cert.carga} · ${fmt(cert.conclusao)}`;
      iframe.src = cert.arquivo;
      download.href = cert.arquivo;
      open.href = cert.arquivo;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      modal.querySelector('[data-close-modal]')?.focus?.();
    }

    document.addEventListener('click', e => {
      const trigger = e.target.closest('[data-cert-open]');
      if (trigger) abrir(trigger.dataset.certOpen);
      if (e.target.closest('[data-close-modal]')) fechar();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) fechar();
    });
  }

  function initNav() {
    const links = [...document.querySelectorAll('.nav__link')];
    links.forEach(link => link.addEventListener('click', () => {
      links.forEach(l => l.classList.remove('is-active'));
      link.classList.add('is-active');
    }));
  }

  function safe(name, fn) {
    try { fn(); console.log(`✓ ${name}`); }
    catch (err) { console.error(`✕ ${name}`, err); }
  }

  function boot() {
    safe('estatísticas', updateStats);
    safe('certificados', () => renderCerts(certificados));
    safe('filtros', initFiltros);
    safe('modal', initModal);
    safe('navegação', initNav);
    safe('Zara AI', () => window.initZaraAI?.());
    safe('Zara Flight', () => window.initZaraGame?.());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
