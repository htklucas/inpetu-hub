/* Aplica o tema escolhido antes da primeira pintura (evita "piscar"). Arquivo externo para a CSP não precisar de 'unsafe-inline' em scripts. */
(function () {
  try {
    var t = localStorage.getItem('inpetu-tema');
    if (t === 'claro' || t === 'escuro') document.documentElement.setAttribute('data-theme', t === 'claro' ? 'light' : 'dark');
  } catch (e) {}
})();
