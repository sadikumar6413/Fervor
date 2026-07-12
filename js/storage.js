var FervorStorage = (function () {
  'use strict';

  var KEYS = {
    theme:    'fervor-theme',
    profile:  'fervor-journey-data',
    roadmap:  'fervor-roadmap-data',
    tasks:    'fervor-roadmap-tasks',
    step:     'fervor-journey-step',
    generated:'fervor-roadmap-generated'
  };

  function getJSON(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Storage full or unavailable — fail silently
    }
  }

  function getString(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function setString(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // fail silently
    }
  }

  function getTheme() {
    return getString(KEYS.theme) || 'dark';
  }

  function setTheme(theme) {
    setString(KEYS.theme, theme);
  }

  function getProfile() {
    return getJSON(KEYS.profile) || {
      name: '',
      passion: '',
      motivation: '',
      goal: '',
      experience: '',
      hours: 10
    };
  }

  function setProfile(data) {
    setJSON(KEYS.profile, data);
  }

  function getRoadmap() {
    return getJSON(KEYS.roadmap);
  }

  function setRoadmap(data) {
    setJSON(KEYS.roadmap, data);
  }

  function clearRoadmap() {
    try {
      localStorage.removeItem(KEYS.roadmap);
      localStorage.removeItem(KEYS.tasks);
      localStorage.removeItem(KEYS.generated);
    } catch (e) { /* ignore */ }
  }

  function getTaskStates() {
    return getJSON(KEYS.tasks) || {};
  }

  function setTaskStates(states) {
    setJSON(KEYS.tasks, states);
  }

  function setTaskState(taskId, completed) {
    var states = getTaskStates();
    states[taskId] = completed;
    setTaskStates(states);
  }

  function getStep() {
    var val = parseInt(getString(KEYS.step), 10);
    return (val && val >= 1 && val <= 6) ? val : 1;
  }

  function setStep(step) {
    setString(KEYS.step, step);
  }

  function isGenerated() {
    return getString(KEYS.generated) === 'true';
  }

  function setGenerated(flag) {
    setString(KEYS.generated, flag ? 'true' : 'false');
  }

  return {
    getTheme:       getTheme,
    setTheme:       setTheme,
    getProfile:     getProfile,
    setProfile:     setProfile,
    getRoadmap:     getRoadmap,
    setRoadmap:     setRoadmap,
    clearRoadmap:   clearRoadmap,
    getTaskStates:  getTaskStates,
    setTaskStates:  setTaskStates,
    setTaskState:   setTaskState,
    getStep:        getStep,
    setStep:        setStep,
    isGenerated:    isGenerated,
    setGenerated:   setGenerated
  };

})();
