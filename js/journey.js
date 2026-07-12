(function () {
  'use strict';

  var html = document.documentElement;
  var navLinks = document.getElementById('nav-links');
  var hamburger = document.getElementById('hamburger');
  var themeToggle = document.getElementById('theme-toggle');
  var backToTop = document.getElementById('back-to-top');

  var welcomeScreen = document.getElementById('welcome-screen');
  var loadingScreen = document.getElementById('loading-screen');
  var dashboard = document.getElementById('dashboard');

  var progressFill = document.getElementById('progress-fill');
  var progressLabel = document.getElementById('progress-label');
  var progressPercent = document.getElementById('progress-percent');
  var progressWrapper = document.querySelector('.progress-wrapper');

  var btnGenerate = document.getElementById('btn-generate');
  var loadingBarFill = document.getElementById('loading-bar-fill');
  var loadingPercent = document.getElementById('loading-percent');
  var loadingTitle = document.querySelector('.loading-title');
  var loadingSubtitle = document.querySelector('.loading-subtitle');

  var formSteps = document.querySelectorAll('.form-step');
  var totalSteps = 6;

  var roadmapContainer = document.getElementById('roadmap-months');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    FervorStorage.setTheme(theme);
    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  themeToggle.addEventListener('click', function () {
    var current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  applyTheme(FervorStorage.getTheme());

  function toggleMobileNav() {
    var isOpen = navLinks.classList.contains('active');
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
  }

  function closeMobileNav() {
    navLinks.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMobileNav);
  navLinks.querySelectorAll('.nav-link').forEach(function (l) { l.addEventListener('click', closeMobileNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMobileNav(); });

  function getGreeting() {
    var h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  function applyGreeting() {
    var g = getGreeting();
    var wave = ' <span aria-hidden="true">&#x1F44B;</span>';
    var el = document.getElementById('welcome-heading');
    if (el) el.innerHTML = g + wave;
    var dEl = document.getElementById('dash-greeting');
    if (dEl) dEl.innerHTML = g + wave;
  }

  applyGreeting();

  var currentStep = 1;
  var formData = { name: '', passion: '', motivation: '', goal: '', experience: '', hours: 10 };

  function showStep(step) {
    formSteps.forEach(function (el) { el.classList.remove('active'); });
    var target = document.querySelector('[data-step="' + step + '"]');
    if (target) target.classList.add('active');

    if (step === 'summary') {
      updateSummary();
      progressWrapper.style.display = 'none';
    } else {
      progressWrapper.style.display = '';
    }

    currentStep = step;
    updateProgress();
    FervorStorage.setStep(currentStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProgress() {
    if (currentStep === 'summary') return;
    var pct = Math.round(((currentStep - 1) / totalSteps) * 100);
    progressFill.style.width = pct + '%';
    progressPercent.textContent = pct + '%';
    progressLabel.textContent = 'Step ' + currentStep + ' of ' + totalSteps;
    progressWrapper.setAttribute('aria-valuenow', pct);
  }

  function clearError(id) {
    var el = document.getElementById(id);
    if (el) el.textContent = '';
  }

  function showError(id, msg) {
    var el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  function validateStep(step) {
    switch (step) {
      case 1:
        var name = document.getElementById('input-name').value.trim();
        if (!name) { showError('error-name', 'Please enter your name.'); return false; }
        formData.name = name; clearError('error-name'); return true;
      case 2:
        var passion = document.getElementById('input-passion').value.trim();
        if (!passion) { showError('error-passion', 'Please enter or select your passion.'); return false; }
        formData.passion = passion; clearError('error-passion'); return true;
      case 3:
        var mot = document.querySelector('input[name="motivation"]:checked');
        if (!mot) { showError('error-motivation', 'Please select a motivation.'); return false; }
        formData.motivation = mot.value; clearError('error-motivation'); return true;
      case 4:
        var goal = document.getElementById('input-goal').value.trim();
        if (!goal) { showError('error-goal', 'Please describe your goal.'); return false; }
        formData.goal = goal; clearError('error-goal'); return true;
      case 5:
        var exp = document.querySelector('input[name="experience"]:checked');
        if (!exp) { showError('error-experience', 'Please select your experience level.'); return false; }
        formData.experience = exp.value; clearError('error-experience'); return true;
      default:
        return true;
    }
  }

  document.querySelectorAll('.btn-next').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!validateStep(currentStep)) return;
      collectFormData();
      var next = btn.getAttribute('data-next');
      showStep(next === 'summary' ? 'summary' : parseInt(next, 10));
    });
  });

  document.querySelectorAll('.btn-prev').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showStep(parseInt(btn.getAttribute('data-prev'), 10));
    });
  });

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.getElementById('input-passion').value = chip.getAttribute('data-value');
      document.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('selected'); });
      chip.classList.add('selected');
      clearError('error-passion');
    });
  });

  document.querySelectorAll('.radio-card').forEach(function (card) {
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var input = card.querySelector('input[type="radio"]');
        if (input) { input.checked = true; input.dispatchEvent(new Event('change')); }
      }
    });
    card.addEventListener('click', function () {
      var input = card.querySelector('input[type="radio"]');
      if (input) {
        document.querySelectorAll('input[name="' + input.getAttribute('name') + '"]').forEach(function (r) {
          r.closest('.radio-card').classList.remove('selected');
        });
        card.classList.add('selected');
        clearError('error-' + input.getAttribute('name'));
      }
    });
  });

  var sliderInput = document.getElementById('input-hours');
  var hoursDisplay = document.getElementById('hours-display');
  if (sliderInput) {
    sliderInput.addEventListener('input', function () {
      hoursDisplay.textContent = sliderInput.value;
      formData.hours = parseInt(sliderInput.value, 10);
    });
  }

  function collectFormData() {
    formData.name = document.getElementById('input-name').value.trim();
    formData.passion = document.getElementById('input-passion').value.trim();
    var mot = document.querySelector('input[name="motivation"]:checked');
    formData.motivation = mot ? mot.value : '';
    formData.goal = document.getElementById('input-goal').value.trim();
    var exp = document.querySelector('input[name="experience"]:checked');
    formData.experience = exp ? exp.value : '';
    formData.hours = parseInt(sliderInput.value, 10);
    FervorStorage.setProfile(formData);
  }

  function restoreFormData() {
    var data = FervorStorage.getProfile();
    if (!data || !data.name) return;
    document.getElementById('input-name').value = data.name || '';
    document.getElementById('input-passion').value = data.passion || '';
    if (data.motivation) {
      var mi = document.querySelector('input[name="motivation"][value="' + data.motivation + '"]');
      if (mi) { mi.checked = true; mi.closest('.radio-card').classList.add('selected'); }
    }
    document.getElementById('input-goal').value = data.goal || '';
    if (data.experience) {
      var ei = document.querySelector('input[name="experience"][value="' + data.experience + '"]');
      if (ei) { ei.checked = true; ei.closest('.radio-card').classList.add('selected'); }
    }
    if (data.hours && sliderInput) {
      sliderInput.value = data.hours;
      hoursDisplay.textContent = data.hours;
    }
    formData = data;
  }

  function updateSummary() {
    document.getElementById('summary-name').textContent = formData.name || '—';
    document.getElementById('summary-passion').textContent = formData.passion || '—';
    document.getElementById('summary-motivation').textContent = formData.motivation || '—';
    document.getElementById('summary-goal').textContent = formData.goal || '—';
    document.getElementById('summary-experience').textContent = formData.experience || '—';
    document.getElementById('summary-hours').textContent = (formData.hours || 10) + ' hrs';
  }

  var loadingMessages = [
    { title: 'Preparing your roadmap...',      sub: 'Fervor Coach is analyzing your profile.' },
    { title: 'Understanding your passion...',  sub: 'Designing a personalized learning path.' },
    { title: 'Designing your learning journey...', sub: 'Creating milestones and tasks.' },
    { title: 'Finalizing your roadmap...',     sub: 'Almost there — hang tight.' }
  ];

  var loadingMsgIndex = 0;
  var loadingMsgTimer = null;
  var loadingBarTimer = null;

  function showLoadingScreen() {
    welcomeScreen.style.display = 'none';
    loadingScreen.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    loadingMsgIndex = 0;
    if (loadingBarFill) loadingBarFill.style.width = '0%';
    if (loadingPercent) loadingPercent.textContent = '0%';
    updateLoadingMessage();

    loadingMsgTimer = setInterval(function () {
      loadingMsgIndex++;
      if (loadingMsgIndex >= loadingMessages.length) loadingMsgIndex = loadingMessages.length - 1;
      updateLoadingMessage();
    }, 1500);

    var barProgress = 0;
    loadingBarTimer = setInterval(function () {
      // Slow down as it approaches 90% — never reaches 100% until the API responds
      var increment = Math.max(0.5, (90 - barProgress) * 0.04);
      barProgress = Math.min(barProgress + increment, 90);
      if (loadingBarFill) loadingBarFill.style.width = barProgress + '%';
      if (loadingPercent) loadingPercent.textContent = Math.round(barProgress) + '%';
    }, 200);
  }

  function updateLoadingMessage() {
    var msg = loadingMessages[loadingMsgIndex];
    if (loadingTitle) loadingTitle.textContent = msg.title;
    if (loadingSubtitle) loadingSubtitle.textContent = msg.sub;
  }

  function completeLoadingBar(callback) {
    if (loadingBarTimer) {
      clearInterval(loadingBarTimer);
      loadingBarTimer = null;
    }

    var current = parseFloat(loadingBarFill ? loadingBarFill.style.width : '0') || 0;
    var step = setInterval(function () {
      current += 3;
      if (current >= 100) {
        current = 100;
        clearInterval(step);
        if (loadingBarFill) loadingBarFill.style.width = '100%';
        if (loadingPercent) loadingPercent.textContent = '100%';
        setTimeout(callback, 300);
      }
      if (loadingBarFill) loadingBarFill.style.width = current + '%';
      if (loadingPercent) loadingPercent.textContent = Math.round(current) + '%';
    }, 20);
  }

  function hideLoadingScreen(callback) {
    if (loadingMsgTimer) { clearInterval(loadingMsgTimer); loadingMsgTimer = null; }
    if (loadingBarTimer) { clearInterval(loadingBarTimer); loadingBarTimer = null; }
    loadingScreen.classList.add('fade-out');
    setTimeout(function () {
      loadingScreen.setAttribute('hidden', '');
      loadingScreen.classList.remove('fade-out');
      document.body.style.overflow = '';
      if (callback) callback();
    }, 500);
  }

  var errorState = document.getElementById('error-state');
  var errorMsg = document.getElementById('error-message');
  var btnRetry = document.getElementById('btn-retry');

  function showErrorState(message) {
    hideLoadingScreen(function () {
      welcomeScreen.style.display = '';
      if (errorState) errorState.removeAttribute('hidden');
      if (errorMsg) errorMsg.textContent = message;
      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }

  function hideErrorState() {
    if (errorState) errorState.setAttribute('hidden', '');
  }

  function showDemoNotice() {
    var existing = document.getElementById('demo-notice');
    if (existing) return;

    var notice = document.createElement('div');
    notice.id = 'demo-notice';
    notice.style.cssText = 'background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.3);border-radius:12px;padding:14px 20px;margin:16px 20px 0;color:#c4b5fd;font-size:0.88rem;line-height:1.5;display:flex;align-items:flex-start;gap:10px;';
    notice.innerHTML = '<i data-lucide="info" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;color:#a855f7;"></i><span><strong>Demo Mode</strong> — This demonstration uses a pre-generated roadmap to showcase the Fervor experience. Full AI-powered personalized roadmap generation is planned for the next release.</span>';

    var dashboardEl = document.getElementById('dashboard');
    if (dashboardEl) {
      dashboardEl.insertBefore(notice, dashboardEl.firstChild.nextSibling);
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  if (btnRetry) {
    btnRetry.addEventListener('click', function () {
      hideErrorState();
      handleGenerate();
    });
  }

  btnGenerate.addEventListener('click', function () {
    collectFormData();
    handleGenerate();
  });

  function handleGenerate() {
    if (!FervorAI.isConfigured()) {
      console.error('[Fervor] Gemini API key is not configured. Add your key in js/ai.js.');
      showErrorState(
        'Fervor Coach is not configured yet. Please add your Gemini API key in js/ai.js to enable AI-powered roadmaps.'
      );
      return;
    }

    showLoadingScreen();

    FervorAI.generateRoadmap(formData)
      .then(function (roadmap) {
        FervorStorage.setRoadmap(roadmap);
        FervorStorage.setGenerated(true);

        completeLoadingBar(function () {
          hideLoadingScreen(function () {
            showDashboard();

            if (roadmap._fallback) {
              showDemoNotice();
            }
          });
        });
      })
      .catch(function (err) {
        console.error('[Fervor] Roadmap generation failed:', err);
        showErrorState(
          err.message || 'Something went wrong while generating your roadmap. Please try again.'
        );
      });
  }

  function showDashboard() {
    dashboard.removeAttribute('hidden');
    populateDashboard();
    renderRoadmap();
    updateTaskProgress();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function populateDashboard() {
    var nameEl = document.getElementById('dash-name');
    if (nameEl) nameEl.textContent = formData.name || 'Explorer';

    var goalEl = document.getElementById('mobile-goal');
    if (goalEl) {
      var roadmap = FervorStorage.getRoadmap();
      var goalText = (roadmap && roadmap.goal) ? roadmap.goal : (formData.goal || '—');
      goalEl.textContent = goalText.length > 22 ? goalText.substring(0, 22) + '...' : goalText;
    }

    var hoursEl = document.getElementById('stat-hours');
    if (hoursEl) hoursEl.textContent = (formData.hours || 10) + ' hrs';

    var levelEl = document.getElementById('stat-level');
    if (levelEl) levelEl.textContent = formData.experience || 'Beginner';

    var motEl = document.getElementById('stat-motivation');
    if (motEl) motEl.textContent = getMotivationScore();

    var quoteEl = document.querySelector('.motivation-quote');
    if (quoteEl) {
      var roadmapData = FervorStorage.getRoadmap();
      if (roadmapData && roadmapData.dailyAdvice) {
        quoteEl.textContent = '"' + roadmapData.dailyAdvice + '"';
      }
    }
  }

  function getMotivationScore() {
    var scores = {
      'Career Growth': '8/10', 'Financial Freedom': '9/10',
      'Support My Family': '10/10', 'Build My Business': '9/10',
      'Personal Fulfillment': '7/10', 'Other': '7/10'
    };
    return scores[formData.motivation] || '7/10';
  }

  function renderRoadmap() {
    var roadmap = FervorStorage.getRoadmap();
    if (!roadmap || !roadmap.levels || !roadmapContainer) return;

    roadmapContainer.innerHTML = '';

    roadmap.levels.forEach(function (level, levelIndex) {
      var levelEl = document.createElement('div');
      levelEl.className = 'roadmap-month';
      levelEl.setAttribute('data-level', levelIndex);

      var header = document.createElement('div');
      header.className = 'month-header';
      header.innerHTML =
        '<div class="month-badge">Level ' + (levelIndex + 1) + '</div>' +
        '<span class="month-title">' + escapeHTML(level.title) + '</span>';

      var tasksEl = document.createElement('div');
      tasksEl.className = 'month-tasks';

      level.tasks.forEach(function (task, taskIndex) {
        var taskId = 'lvl' + levelIndex + 't' + taskIndex;
        var tagClass = getTagClass(task.tag);

        var label = document.createElement('label');
        label.className = 'roadmap-task';
        label.setAttribute('tabindex', '0');
        label.innerHTML =
          '<input type="checkbox" class="sr-only task-checkbox" data-task="' + taskId + '">' +
          '<div class="task-check" aria-hidden="true"><i data-lucide="check" aria-hidden="true"></i></div>' +
          '<div class="task-info">' +
            '<span class="task-name">' + escapeHTML(task.name) + '</span>' +
            '<span class="task-tag ' + tagClass + '">' + escapeHTML(task.tag || 'core') + '</span>' +
          '</div>';

        tasksEl.appendChild(label);
      });

      levelEl.appendChild(header);
      levelEl.appendChild(tasksEl);
      roadmapContainer.appendChild(levelEl);
    });

    initRoadmapTasks();
  }

  function getTagClass(tag) {
    switch ((tag || '').toLowerCase()) {
      case 'skill': return 'tag-skill';
      case 'project': return 'tag-project';
      default: return 'tag-core';
    }
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str || ''));
    return div.innerHTML;
  }

  var allTasks = [];

  function initRoadmapTasks() {
    allTasks = Array.from(document.querySelectorAll('.task-checkbox'));

    var savedStates = FervorStorage.getTaskStates();
    allTasks.forEach(function (cb) {
      var key = cb.getAttribute('data-task');
      if (savedStates[key]) cb.checked = true;
    });

    updateTaskProgress();

    allTasks.forEach(function (cb) {
      cb.addEventListener('change', function () {
        FervorStorage.setTaskState(cb.getAttribute('data-task'), cb.checked);
        updateTaskProgress();
      });
    });

    document.querySelectorAll('.roadmap-task').forEach(function (label) {
      label.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          var cb = label.querySelector('.task-checkbox');
          if (cb) {
            cb.checked = !cb.checked;
            cb.dispatchEvent(new Event('change'));
          }
        }
      });
    });
  }

  function updateTaskProgress() {
    var total = allTasks.length;
    var completed = allTasks.filter(function (cb) { return cb.checked; }).length;
    var pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    var statBar = document.getElementById('stat-bar');
    var statCompletion = document.getElementById('stat-completion');
    if (statBar) statBar.style.width = pct + '%';
    if (statCompletion) statCompletion.textContent = pct + '%';

    var mobileProgress = document.getElementById('mobile-progress');
    var mobileCompleted = document.getElementById('mobile-completed');
    if (mobileProgress) mobileProgress.textContent = pct + '%';
    if (mobileCompleted) mobileCompleted.textContent = completed;

    var badge = document.getElementById('roadmap-badge');
    if (badge) badge.textContent = pct + '% Complete';

    var streakEl = document.getElementById('mobile-streak');
    if (streakEl) streakEl.textContent = completed > 0 ? Math.max(1, Math.floor(completed / 3)) : 0;
  }

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    window.requestAnimationFrame(function () {
      if (window.scrollY > 400) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    });
  });

  // --- Modal system ---

  var modalOverlay = document.getElementById('modal-overlay');
  var modalTitle = document.getElementById('modal-title');
  var modalMessage = document.getElementById('modal-message');
  var modalIconWrap = document.getElementById('modal-icon-wrap');
  var modalConfirm = document.getElementById('modal-confirm');
  var modalCancel = document.getElementById('modal-cancel');
  var modalConfirmCallback = null;

  function showModal(config) {
    modalTitle.textContent = config.title;
    modalMessage.textContent = config.message;
    modalConfirm.textContent = config.confirmText || 'Confirm';
    modalConfirm.className = 'btn ' + (config.confirmClass || 'btn-accent');
    modalIconWrap.className = 'modal-icon' + (config.iconClass ? ' ' + config.iconClass : '');

    modalConfirmCallback = config.onConfirm;

    modalOverlay.removeAttribute('hidden');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {
      modalOverlay.classList.add('visible');
      modalCancel.focus();
    });
  }

  function hideModal() {
    modalOverlay.classList.remove('visible');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () {
      modalOverlay.setAttribute('hidden', '');
    }, 250);
    modalConfirmCallback = null;
  }

  modalCancel.addEventListener('click', hideModal);

  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) hideModal();
  });

  modalConfirm.addEventListener('click', function () {
    if (modalConfirmCallback) modalConfirmCallback();
    hideModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalOverlay.hasAttribute('hidden')) {
      hideModal();
    }
  });

  // --- Reset Progress ---

  var btnResetProgress = document.getElementById('btn-reset-progress');

  if (btnResetProgress) {
    btnResetProgress.addEventListener('click', function () {
      showModal({
        title: 'Reset All Progress?',
        message: 'This will uncheck every completed task and reset your progress to 0%. Your roadmap will stay the same.',
        confirmText: 'Reset Progress',
        confirmClass: 'btn-danger',
        iconClass: 'danger',
        onConfirm: function () {
          FervorStorage.setTaskStates({});
          allTasks.forEach(function (cb) { cb.checked = false; });
          updateTaskProgress();
        }
      });
    });
  }

  // --- New Journey ---

  var btnNewJourney = document.getElementById('btn-new-journey');

  if (btnNewJourney) {
    btnNewJourney.addEventListener('click', function () {
      showModal({
        title: 'Start a New Journey?',
        message: 'This will replace your current roadmap and remove all progress. You\'ll go back to the onboarding form to create a brand new roadmap.',
        confirmText: 'Start New Journey',
        confirmClass: 'btn-danger',
        iconClass: 'danger',
        onConfirm: function () {
          FervorStorage.clearRoadmap();
          FervorStorage.setProfile({ name: '', passion: '', motivation: '', goal: '', experience: '', hours: 10 });
          FervorStorage.setStep(1);

          formData = { name: '', passion: '', motivation: '', goal: '', experience: '', hours: 10 };

          dashboard.setAttribute('hidden', '');
          hideErrorState();
          welcomeScreen.style.display = '';

          document.querySelectorAll('.task-checkbox').forEach(function (cb) { cb.checked = false; });
          allTasks = [];

          var demoNotice = document.getElementById('demo-notice');
          if (demoNotice) demoNotice.remove();

          var form = document.getElementById('journey-form');
          if (form) form.reset();

          document.querySelectorAll('.chip.selected').forEach(function (c) { c.classList.remove('selected'); });
          document.querySelectorAll('.radio-card.selected').forEach(function (c) { c.classList.remove('selected'); });

          if (sliderInput) {
            sliderInput.value = 10;
            hoursDisplay.textContent = '10';
          }

          document.querySelectorAll('.input-error').forEach(function (el) { el.textContent = ''; });

          currentStep = 1;
          showStep(1);
        }
      });
    });
  }

  function init() {
    var wasGenerated = FervorStorage.isGenerated();
    var savedRoadmap = FervorStorage.getRoadmap();

    if (wasGenerated && savedRoadmap) {
      welcomeScreen.style.display = 'none';
      dashboard.removeAttribute('hidden');
      restoreFormData();
      populateDashboard();
      renderRoadmap();
    } else {
      restoreFormData();
      showStep(FervorStorage.getStep());
    }
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();

  init();
})();
