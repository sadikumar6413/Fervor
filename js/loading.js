(function () {
  'use strict';

  var statusMessage = document.getElementById('status-message');
  var loadBarFill = document.getElementById('load-bar-fill');
  var loadBarPercent = document.getElementById('load-bar-percent');
  var loadBarWrap = document.getElementById('load-bar-wrap');

  var TOTAL_DURATION = 2500;
  var MESSAGE_INTERVAL = 800;
  var REDIRECT_URL = 'journey.html';

  var messages = [
    'Preparing your journey...',
    'Understanding your goals...',
    'Getting everything ready...',
    'Welcome to Fervor...'
  ];

  var messageIndex = 0;
  var startTime = Date.now();

  function cycleMessages() {
    var elapsed = Date.now() - startTime;

    if (elapsed >= TOTAL_DURATION) return;

    messageIndex++;
    if (messageIndex >= messages.length) messageIndex = messages.length - 1;

    statusMessage.classList.add('fade-out');

    setTimeout(function () {
      statusMessage.textContent = messages[messageIndex];
      statusMessage.classList.remove('fade-out');
    }, 300);
  }

  var messageTimer = setInterval(function () {
    var elapsed = Date.now() - startTime;
    if (elapsed >= TOTAL_DURATION) {
      clearInterval(messageTimer);
      return;
    }
    cycleMessages();
  }, MESSAGE_INTERVAL);

  var progressTimer = setInterval(function () {
    var elapsed = Date.now() - startTime;
    var pct = Math.min((elapsed / TOTAL_DURATION) * 100, 100);

    loadBarFill.style.width = pct + '%';
    loadBarPercent.textContent = Math.round(pct) + '%';
    loadBarWrap.setAttribute('aria-valuenow', Math.round(pct));

    if (pct >= 100) {
      clearInterval(progressTimer);
      setTimeout(redirect, 350);
    }
  }, 30);

  function redirect() {
    window.location.href = REDIRECT_URL;
  }

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    TOTAL_DURATION = 1200;
    MESSAGE_INTERVAL = 400;
  }
})();
