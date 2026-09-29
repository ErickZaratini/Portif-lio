/* ═══════════════════════════════════════════════
   ZARA AI — CHAT ROBUSTO, SEM DEPENDÊNCIAS
   ═══════════════════════════════════════════════ */
(function () {
  'use strict';

  const KB = window.ZaraKnowledge || {};
  const knowledgeBase = Array.isArray(KB.knowledgeBase) ? KB.knowledgeBase : [];
  const aliases = KB.aliases || {};
  const fallbacks = Array.isArray(KB.fallbacks) && KB.fallbacks.length
    ? KB.fallbacks
    : ['Não encontrei essa informação. Pergunte sobre experiência, formação, tecnologias, projetos ou contato.'];
  const greetings = KB.greetings || [];
  const greetingAnswers = KB.greetingAnswers || ['Olá! Sou a Zara. Como posso ajudar?'];
  const thanks = KB.thanks || [];
  const thanksAnswers = KB.thanksAnswers || ['Por nada! 🐦‍⬛'];

  let els = {};
  let opened = false;
  let bound = false;

  function normalize(text) {
    return String(text || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    if (a.length < b.length) [a, b] = [b, a];
    if (!b.length) return a.length;
    const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }

  function fuzzyIncludes(word, target) {
    if (!word || !target) return false;
    if (word.length < 4) return target.includes(word);
    return target.includes(word) || (word.length > 6 && levenshtein(word, target) <= 2);
  }

  function scoreMatch(userInput, entry) {
    const input = normalize(userInput);
    const words = input.split(/\s+/).filter(w => w.length > 2);
    let score = 0;
    let hits = 0;

    (entry.keywords || []).forEach(keyword => {
      const kw = normalize(keyword);
      const kwWords = kw.split(/\s+/).filter(Boolean);
      if (!kw) return;

      if (input.includes(kw) && kw.length > 3) {
        score += 10; hits++; return;
      }
      if (kwWords.length > 1) {
        const matched = kwWords.filter(k => words.some(w => fuzzyIncludes(w, k)));
        if (matched.length === kwWords.length) { score += 6; hits++; }
        else score += matched.length * 2;
        return;
      }
      words.forEach(w => {
        if (fuzzyIncludes(w, kw)) { score += 3; hits++; }
      });
    });

    if (hits >= 3) score += 5;
    return score;
  }

  function retrieve(userInput) {
    const input = normalize(userInput);
    if (!input) return null;

    if (input.length < 30 && greetings.some(g => input.includes(normalize(g)))) return { type: 'greeting' };
    if (thanks.some(t => input.includes(normalize(t)))) return { type: 'thanks' };

    let expanded = input;
    Object.keys(aliases).forEach(alias => {
      expanded = expanded.replace(new RegExp(`\\b${alias}\\b`, 'gi'), aliases[alias]);
    });

    const scored = knowledgeBase.map(entry => ({
      entry,
      score: scoreMatch(expanded + ' ' + input, entry)
    })).sort((a, b) => b.score - a.score);

    const best = scored[0];
    const second = scored[1];
    if (!best) return { type: 'fallback' };
    if (best.score >= 6) {
      if (second && second.score >= best.score * 0.8 && second.score >= 5) {
        return { type: 'combo', entries: [best.entry, second.entry] };
      }
      return { type: 'answer', entry: best.entry };
    }
    if (best.score >= 3) return { type: 'answer', entry: best.entry };
    return { type: 'fallback' };
  }

  function smartFallback(userInput) {
    const input = normalize(userInput);
    const topics = {
      'trabalho|emprego|carreira|experiencia': 'experiencia',
      'curso|formacao|estudo|certificado': 'formacao',
      'programacao|codigo|python|java|tech|skill': 'tecnologias',
      'projeto|portfolio|site|app': 'projetos',
      'contato|email|telefone|whats|linkedin': 'contato',
      'ia|inteligencia|llm|gpt|agente|prompt': 'ia'
    };
    for (const [pattern, id] of Object.entries(topics)) {
      if (new RegExp(pattern).test(input)) {
        const entry = knowledgeBase.find(e => e.id === id);
        if (entry) return entry.answer;
      }
    }
    return null;
  }

  function cache() {
    els = {
      widget: document.querySelector('[data-chat-widget]'),
      fab: document.querySelector('[data-chat-fab]'),
      badge: document.querySelector('[data-chat-badge]'),
      window: document.querySelector('[data-chat-window]'),
      close: document.querySelector('[data-chat-close]'),
      open: document.querySelector('[data-open-chat]'),
      backdrop: document.querySelector('[data-chat-backdrop]'),
      messages: document.querySelector('[data-chat-messages]'),
      form: document.querySelector('[data-chat-form]'),
      input: document.querySelector('[data-chat-input]'),
      quick: document.querySelector('[data-quick-replies]')
    };
  }

  function sync() {
    const value = opened ? 'true' : 'false';
    els.window?.classList.toggle('is-open', opened);
    els.window?.setAttribute('aria-hidden', opened ? 'false' : 'true');
    els.fab?.setAttribute('aria-expanded', value);
    els.open?.setAttribute('aria-expanded', value);
    els.backdrop?.setAttribute('aria-hidden', opened ? 'false' : 'true');
    els.badge?.classList.toggle('is-hidden', opened);
    document.body.classList.toggle('chat-is-open', opened);
  }

  function openChat(event) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    if (!els.window) return false;
    opened = true;
    sync();
    window.setTimeout(() => els.input?.focus({ preventScroll: true }), 80);
    return false;
  }

  function closeChat(event) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    opened = false;
    sync();
    return false;
  }

  function toggleChat(event) {
    return opened ? closeChat(event) : openChat(event);
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatText(text) {
    return escapeHTML(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function addMessage(text, who) {
    if (!els.messages) return;
    const row = document.createElement('div');
    row.className = `chat-message chat-message--${who || 'zara'}`;
    const bubble = document.createElement('div');
    bubble.className = 'chat-message__bubble';
    bubble.innerHTML = who === 'user' ? escapeHTML(text) : formatText(text);
    row.appendChild(bubble);
    els.messages.appendChild(row);
    els.messages.scrollTop = els.messages.scrollHeight;
  }

  function typing() {
    if (!els.messages) return null;
    const row = document.createElement('div');
    row.className = 'chat-message chat-message--zara chat-typing';
    row.innerHTML = '<div class="chat-message__bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
    els.messages.appendChild(row);
    els.messages.scrollTop = els.messages.scrollHeight;
    return row;
  }

  async function respond(text) {
    const result = retrieve(text);
    const indicator = typing();
    await new Promise(resolve => window.setTimeout(resolve, 450));
    indicator?.remove();

    if (!result || result.type === 'fallback') {
      const smart = smartFallback(text);
      addMessage(smart || fallbacks[Math.floor(Math.random() * fallbacks.length)]);
      return;
    }
    if (result.type === 'greeting') {
      addMessage(greetingAnswers[Math.floor(Math.random() * greetingAnswers.length)]);
    } else if (result.type === 'thanks') {
      addMessage(thanksAnswers[Math.floor(Math.random() * thanksAnswers.length)]);
    } else if (result.type === 'answer') {
      addMessage(result.entry.answer || 'Tenho essa informação, mas não consegui montar a resposta.');
    } else if (result.type === 'combo') {
      addMessage(result.entries.map(e => e.answer).join('\n\n━━━━━━━━━━━━\n\n'));
    }
  }

  function submit(event) {
    event.preventDefault();
    const value = els.input?.value.trim();
    if (!value) return;
    addMessage(value, 'user');
    els.input.value = '';
    respond(value);
  }

  function quick(text) {
    if (!text) return;
    addMessage(text, 'user');
    respond(text);
  }

  function init() {
    cache();
    if (!els.window || !els.fab) {
      console.warn('[ZARA] Elementos do chat não encontrados.');
      return false;
    }
    if (bound) return true;
    bound = true;

    // Inicialização explícita — não depende de :has(), módulos ou APIs externas.
    opened = false;
    sync();

    els.fab.addEventListener('click', toggleChat);
    els.close?.addEventListener('click', closeChat);
    els.open?.addEventListener('click', openChat);
    els.backdrop?.addEventListener('click', closeChat);
    els.form?.addEventListener('submit', submit);

    els.quick?.addEventListener('click', event => {
      const button = event.target.closest('[data-quick]');
      if (button) quick(button.dataset.quick);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && opened) closeChat(event);
    });

    return true;
  }

  window.initZaraAI = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
