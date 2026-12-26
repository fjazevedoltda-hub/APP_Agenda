/* V33.0.5 do Painel e V1.9.9 do app do iPhone (pedido de 26/12/2026): o que é digitado vai em MAIÚSCULAS,
   mesmo digitado ou colado em minúsculas. Mesmo arquivo nos dois apps (assets/maiusculas.js e maiusculas.js).
   Ficam como a pessoa digitou:
   - pelo tipo do campo: e-mail, senha, busca, link, número, data;
   - os campos marcados com data-livre (ou dentro de um bloco data-livre): códigos, pastas, links e nomes de
     arquivo, buscas e filtros, nomes das pessoas e o assunto e o texto dos e-mails.
   O Painel também grava em MAIÚSCULAS do lado do servidor: este arquivo só faz a tela mostrar o que será gravado. */
(function () {
  'use strict';
  if (window.maiusculas) return;
  var TIPOS = { '': 1, text: 1 };

  function alvo(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName;
    if (tag !== 'TEXTAREA' && !(tag === 'INPUT' && TIPOS[(el.getAttribute('type') || '').toLowerCase()])) return false;
    if (el.readOnly || el.disabled) return false;
    return !(el.closest && el.closest('[data-livre]'));
  }

  function converter(el) {
    var v = el.value, u = v.toLocaleUpperCase('pt-BR');
    if (u === v) return false;
    var a = el.selectionStart, b = el.selectionEnd;
    el.value = u;
    if (u.length === v.length && a != null) { try { el.setSelectionRange(a, b); } catch (e) { /* campo sem seleção */ } }
    return true;
  }

  // iPhone: teclado já em maiúsculas (o atributo precisa estar no campo antes de ele receber o foco)
  function teclado(e) {
    var el = e.target;
    if (alvo(el) && !el.hasAttribute('autocapitalize')) el.setAttribute('autocapitalize', 'characters');
  }

  // Fase de captura: converte o campo inteiro (texto antigo também) antes de a página ler o campo (oninput, Enter, Salvar)
  document.addEventListener('input', function (e) { if (!e.isComposing && alvo(e.target)) converter(e.target); }, true);
  document.addEventListener('compositionend', function (e) { if (alvo(e.target)) converter(e.target); }, true);
  document.addEventListener('touchstart', teclado, { capture: true, passive: true });
  document.addEventListener('mousedown', teclado, true);
  document.addEventListener('focusin', teclado, true);

  window.maiusculas = { alvo: alvo, converter: converter, texto: function (v) { return String(v == null ? '' : v).toLocaleUpperCase('pt-BR'); } };
})();
