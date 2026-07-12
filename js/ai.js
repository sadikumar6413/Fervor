var FervorAI = (function () {
  'use strict';

  var API_KEY = 'AQ.Ab8RN6IbXedat80cqsLLj9qMN8Y-AoQZYylNOWimWA4Gy0LNrw';
  var API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + API_KEY;
  var TIMEOUT_MS = 30000;

  function buildPrompt(profile) {
    var systemInstruction = [
      'You are Fervor Coach, an expert personal learning advisor.',
      'Your task is to create a detailed, personalized learning roadmap.',
      '',
      'RULES:',
      '- Return ONLY valid JSON. No markdown. No HTML. No explanatory text.',
      '- Do not wrap the JSON in code fences or backticks.',
      '- Every level must have exactly 4 tasks.',
      '- Tasks should be specific, actionable, and progressive.',
      '- The goal text you return should be a clean, concise version of what the user described.',
      '- dailyAdvice should be a single motivational sentence relevant to their journey.',
      '- estimatedDuration should reflect their weekly hours realistically.',
      '',
      'JSON SCHEMA:',
      '{',
      '  "goal": "string — concise goal title",',
      '  "estimatedDuration": "string — e.g. 3 months, 6 months",',
      '  "motivation": "string — echo their motivation back as encouragement",',
      '  "dailyAdvice": "string — one motivational advice sentence",',
      '  "levels": [',
      '    {',
      '      "title": "string — e.g. Level 1: Foundations",',
      '      "tasks": [',
      '        {',
      '          "name": "string — specific task name",',
      '          "tag": "core | skill | project"',
      '        }',
      '      ]',
      '    }',
      '  ]',
      '}',
      '',
      'Return 3 levels. Each level must have exactly 4 tasks.'
    ].join('\n');

    var userMessage = [
      'Create a personalized learning roadmap with these details:',
      '',
      'Name: ' + profile.name,
      'Passion: ' + profile.passion,
      'Motivation: ' + profile.motivation,
      'Goal: ' + profile.goal,
      'Experience Level: ' + profile.experience,
      'Available Hours Per Week: ' + profile.hours,
      '',
      'Remember: return ONLY valid JSON matching the schema. No extra text.'
    ].join('\n');

    return {
      systemInstruction: systemInstruction,
      userMessage: userMessage
    };
  }

  function generateRoadmap(profile) {
    var prompt = buildPrompt(profile);

    var requestBody = {
      system_instruction: {
        parts: [{ text: prompt.systemInstruction }]
      },
      contents: [{
        parts: [{ text: prompt.userMessage }]
      }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2048
      }
    };

    return new Promise(function (resolve, reject) {
      var controller = null;
      var timeoutId = null;

      if (typeof AbortController !== 'undefined') {
        controller = new AbortController();
        timeoutId = setTimeout(function () {
          controller.abort();
        }, TIMEOUT_MS);
      }

      var fetchOptions = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      };

      if (controller) {
        fetchOptions.signal = controller.signal;
      }

      fetch(API_URL, fetchOptions)
        .then(function (response) {
          if (timeoutId) clearTimeout(timeoutId);

          if (!response.ok) {
            return response.json().then(function (errBody) {
              var msg = 'API request failed with status ' + response.status;
              if (errBody && errBody.error && errBody.error.message) {
                msg = errBody.error.message;
              }
              throw new Error(msg);
            }).catch(function (parseErr) {
              if (parseErr.message.indexOf('API request failed') === 0) {
                throw parseErr;
              }
              throw new Error('API request failed with status ' + response.status);
            });
          }

          return response.json();
        })
        .then(function (data) {
          var text = extractResponseText(data);
          if (!text) {
            throw new Error('No content received from Fervor Coach.');
          }

          var roadmap = parseRoadmapJSON(text);
          resolve(roadmap);
        })
        .catch(function (err) {
          if (timeoutId) clearTimeout(timeoutId);

          console.warn('[Fervor] API call failed, using demo roadmap:', err.message);
          resolve(generateFallbackRoadmap(profile));
        });
    });
  }

  function extractResponseText(data) {
    try {
      if (data.candidates && data.candidates[0]) {
        var candidate = data.candidates[0];
        if (candidate.content && candidate.content.parts) {
          return candidate.content.parts[0].text || '';
        }
      }
      return '';
    } catch (e) {
      return '';
    }
  }

  function parseRoadmapJSON(rawText) {
    var cleaned = rawText.trim();

    // Gemini sometimes wraps JSON in markdown code fences — strip them before parsing
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '');
    cleaned = cleaned.trim();

    var parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      throw new Error('Fervor Coach returned an invalid response. Please try again.');
    }

    var validation = validateRoadmap(parsed);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    return parsed;
  }

  function validateRoadmap(data) {
    if (!data || typeof data !== 'object') {
      return { valid: false, message: 'Response is not a valid object.' };
    }

    if (!data.goal || typeof data.goal !== 'string') {
      return { valid: false, message: 'Roadmap is missing a goal.' };
    }

    if (!Array.isArray(data.levels) || data.levels.length === 0) {
      return { valid: false, message: 'Roadmap has no levels.' };
    }

    for (var i = 0; i < data.levels.length; i++) {
      var level = data.levels[i];
      if (!level.title || typeof level.title !== 'string') {
        return { valid: false, message: 'Level ' + (i + 1) + ' is missing a title.' };
      }
      if (!Array.isArray(level.tasks) || level.tasks.length === 0) {
        return { valid: false, message: 'Level ' + (i + 1) + ' has no tasks.' };
      }

      for (var j = 0; j < level.tasks.length; j++) {
        var task = level.tasks[j];
        if (!task.name || typeof task.name !== 'string') {
          return { valid: false, message: 'Task ' + (j + 1) + ' in Level ' + (i + 1) + ' is missing a name.' };
        }
      }
    }

    return { valid: true };
  }

  var DEMO_TASKS = {
    'Web Development': [
      {
        title: 'Level 1: HTML & CSS Foundations',
        tasks: [
          { name: 'Learn HTML5 semantic elements and page structure', tag: 'core' },
          { name: 'Master CSS Flexbox and Grid layouts', tag: 'skill' },
          { name: 'Build a responsive portfolio page from scratch', tag: 'project' },
          { name: 'Study CSS animations and transitions', tag: 'skill' }
        ]
      },
      {
        title: 'Level 2: JavaScript Essentials',
        tasks: [
          { name: 'Master JavaScript fundamentals and ES6+ syntax', tag: 'core' },
          { name: 'Learn DOM manipulation and event handling', tag: 'skill' },
          { name: 'Build an interactive to-do app with vanilla JS', tag: 'project' },
          { name: 'Understand async programming: Promises and fetch API', tag: 'skill' }
        ]
      },
      {
        title: 'Level 3: Modern Frameworks & Deployment',
        tasks: [
          { name: 'Learn React or Vue.js fundamentals', tag: 'core' },
          { name: 'Understand state management and component architecture', tag: 'skill' },
          { name: 'Build and deploy a full-stack project to production', tag: 'project' },
          { name: 'Set up CI/CD pipeline and hosting on Vercel or Netlify', tag: 'project' }
        ]
      }
    ],
    'Data Science': [
      {
        title: 'Level 1: Python & Data Fundamentals',
        tasks: [
          { name: 'Learn Python basics: variables, loops, functions', tag: 'core' },
          { name: 'Master NumPy and Pandas for data manipulation', tag: 'skill' },
          { name: 'Clean and analyze a real-world dataset end-to-end', tag: 'project' },
          { name: 'Study data types, structures, and file I/O', tag: 'skill' }
        ]
      },
      {
        title: 'Level 2: Statistics & Visualization',
        tasks: [
          { name: 'Study descriptive and inferential statistics', tag: 'core' },
          { name: 'Master Matplotlib and Seaborn for data visualization', tag: 'skill' },
          { name: 'Create a comprehensive EDA report on a Kaggle dataset', tag: 'project' },
          { name: 'Learn hypothesis testing and probability distributions', tag: 'skill' }
        ]
      },
      {
        title: 'Level 3: Machine Learning Basics',
        tasks: [
          { name: 'Learn supervised learning: regression and classification', tag: 'core' },
          { name: 'Master Scikit-learn for model building and evaluation', tag: 'skill' },
          { name: 'Build and deploy a prediction model with real data', tag: 'project' },
          { name: 'Study cross-validation, hyperparameter tuning, and pipelines', tag: 'skill' }
        ]
      }
    ],
    'Graphic Design': [
      {
        title: 'Level 1: Design Fundamentals',
        tasks: [
          { name: 'Learn color theory, typography, and composition rules', tag: 'core' },
          { name: 'Master Adobe Photoshop or Figma for image editing', tag: 'skill' },
          { name: 'Redesign an existing brand logo and identity', tag: 'project' },
          { name: 'Study visual hierarchy and layout principles', tag: 'skill' }
        ]
      },
      {
        title: 'Level 2: UI/UX & Digital Design',
        tasks: [
          { name: 'Learn UI/UX principles and user-centered design', tag: 'core' },
          { name: 'Create wireframes and prototypes in Figma', tag: 'skill' },
          { name: 'Design a complete mobile app UI from concept to prototype', tag: 'project' },
          { name: 'Study interaction design and micro-animations', tag: 'skill' }
        ]
      },
      {
        title: 'Level 3: Professional Portfolio',
        tasks: [
          { name: 'Learn print design: brochures, posters, and packaging', tag: 'core' },
          { name: 'Master Adobe Illustrator for vector graphics and icons', tag: 'skill' },
          { name: 'Build a professional portfolio website showcasing 8+ projects', tag: 'project' },
          { name: 'Develop a personal brand identity and style guide', tag: 'project' }
        ]
      }
    ],
    'Business & Marketing': [
      {
        title: 'Level 1: Business Foundations',
        tasks: [
          { name: 'Study business model canvas and value propositions', tag: 'core' },
          { name: 'Learn market research and competitor analysis methods', tag: 'skill' },
          { name: 'Write a complete business plan for a real idea', tag: 'project' },
          { name: 'Understand financial basics: revenue, costs, and margins', tag: 'skill' }
        ]
      },
      {
        title: 'Level 2: Digital Marketing Mastery',
        tasks: [
          { name: 'Master SEO, content marketing, and social media strategy', tag: 'core' },
          { name: 'Learn Google Ads and Facebook Ads campaign setup', tag: 'skill' },
          { name: 'Launch and optimize a real marketing campaign with metrics', tag: 'project' },
          { name: 'Study email marketing funnels and conversion optimization', tag: 'skill' }
        ]
      },
      {
        title: 'Level 3: Growth & Leadership',
        tasks: [
          { name: 'Learn growth hacking strategies and A/B testing', tag: 'core' },
          { name: 'Master data analytics tools: GA4, Mixpanel, or Hotjar', tag: 'skill' },
          { name: 'Scale a project from 0 to 1000 users or customers', tag: 'project' },
          { name: 'Study leadership, team building, and pitch presentation', tag: 'skill' }
        ]
      }
    ],
    'default': [
      {
        title: 'Level 1: Building Strong Foundations',
        tasks: [
          { name: 'Study core concepts and fundamental principles', tag: 'core' },
          { name: 'Practice essential skills through daily exercises', tag: 'skill' },
          { name: 'Complete a small hands-on project to solidify learning', tag: 'project' },
          { name: 'Join online communities and find a mentor or accountability partner', tag: 'skill' }
        ]
      },
      {
        title: 'Level 2: Intermediate Application',
        tasks: [
          { name: 'Deep dive into advanced topics and real-world use cases', tag: 'core' },
          { name: 'Build intermediate projects that solve actual problems', tag: 'project' },
          { name: 'Learn industry tools and workflows used by professionals', tag: 'skill' },
          { name: 'Seek feedback from peers and iterate on your work', tag: 'skill' }
        ]
      },
      {
        title: 'Level 3: Mastery & Portfolio',
        tasks: [
          { name: 'Tackle a complex capstone project from start to finish', tag: 'project' },
          { name: 'Document your journey and build a compelling portfolio', tag: 'project' },
          { name: 'Present your work publicly and gather professional feedback', tag: 'skill' },
          { name: 'Set long-term goals and create a continuous learning plan', tag: 'core' }
        ]
      }
    ]
  };

  function getDemoTaskSet(passion) {
    var key = passion.trim();
    if (DEMO_TASKS[key]) return DEMO_TASKS[key];

    // Fuzzy match: check if the passion contains any known key
    var lower = key.toLowerCase();
    var keys = Object.keys(DEMO_TASKS);
    for (var i = 0; i < keys.length; i++) {
      if (lower.indexOf(keys[i].toLowerCase()) !== -1 || keys[i].toLowerCase().indexOf(lower) !== -1) {
        return DEMO_TASKS[keys[i]];
      }
    }

    return DEMO_TASKS['default'];
  }

  function getEstimatedDuration(hours) {
    if (hours >= 30) return '2 months';
    if (hours >= 20) return '3 months';
    if (hours >= 10) return '4 months';
    if (hours >= 5)  return '6 months';
    return '8 months';
  }

  function generateFallbackRoadmap(profile) {
    var levels = getDemoTaskSet(profile.passion);

    return {
      goal: profile.goal || 'Master ' + profile.passion,
      estimatedDuration: getEstimatedDuration(profile.hours || 10),
      motivation: profile.motivation || 'Personal Fulfillment',
      dailyAdvice: 'Every expert was once a beginner — stay consistent and trust the process.',
      levels: levels,
      _fallback: true
    };
  }

  return {
    generateRoadmap: generateRoadmap,
    isConfigured: function () {
      return API_KEY && API_KEY !== 'YOUR_GEMINI_API_KEY_HERE' && API_KEY.length > 10;
    }
  };

})();
