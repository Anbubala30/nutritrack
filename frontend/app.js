const state = {
  authMode: 'login',
  theme: localStorage.getItem('nutritrack_theme') || 'light',
  dashboard: null,
  mealSuggestions: [],
  customFoods: [],
  mealPhotoPreviewUrl: null,
  coach: null,
  coachRequest: 0,
  coachCheckIn: null,
  coachEquation: localStorage.getItem('nutritrack_coach_equation') || 'show_range',
  profile: null,
  weightHistory: null,
  weightRequest: 0,
  activityHistory: null,
  activityRequest: 0,
  analytics: null,
  selectedDate: new Date().toISOString().slice(0, 10),
  token: localStorage.getItem('nutritrack_token'),
  user: null,
};

const QUICK_FOODS = [
  { id: 'egg', name: 'egg', unit: 'egg', pluralUnit: 'eggs', calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { id: 'egg-white', name: 'egg white', unit: 'white', pluralUnit: 'whites', calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1 },
  { id: 'rice', name: 'cooked rice', unit: 'cup', pluralUnit: 'cups', calories: 205, protein: 4.3, carbs: 44.5, fat: 0.4 },
  { id: 'roti', name: 'roti', unit: 'roti', pluralUnit: 'rotis', calories: 120, protein: 3, carbs: 18, fat: 3 },
  { id: 'chicken', name: 'chicken breast', unit: 'portion', pluralUnit: 'portions', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'dal', name: 'cooked dal', unit: 'cup', pluralUnit: 'cups', calories: 230, protein: 18, carbs: 40, fat: 1 },
  { id: 'paneer', name: 'paneer', unit: 'portion', pluralUnit: 'portions', calories: 265, protein: 18, carbs: 1.2, fat: 20 },
  { id: 'oats', name: 'oats', unit: 'serving', pluralUnit: 'servings', calories: 150, protein: 5, carbs: 27, fat: 3 },
  { id: 'milk', name: 'whole milk', unit: 'cup', pluralUnit: 'cups', calories: 149, protein: 8, carbs: 12, fat: 8 },
  { id: 'banana', name: 'banana', unit: 'banana', pluralUnit: 'bananas', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: 'apple', name: 'apple', unit: 'apple', pluralUnit: 'apples', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: 'greek-yogurt', name: 'Greek yogurt', unit: 'serving', pluralUnit: 'servings', calories: 130, protein: 17, carbs: 6, fat: 0.5 },
];

const elements = {
  appShell: document.getElementById('app-shell'),
  authScreen: document.getElementById('auth-screen'),
  authForm: document.getElementById('auth-form'),
  authError: document.getElementById('auth-error'),
  authTitle: document.getElementById('auth-form-title'),
  authCopy: document.getElementById('auth-form-copy'),
  authSubmit: document.getElementById('auth-submit'),
  authPassword: document.getElementById('auth-password'),
  fullNameField: document.getElementById('full-name-field'),
  selectedDate: document.getElementById('selected-date'),
  themeToggle: document.getElementById('theme-toggle'),
  pageTitle: document.getElementById('page-title'),
  sidebarUser: document.getElementById('sidebar-user'),
  profilePrompt: document.getElementById('profile-prompt'),
  onboardingChecklist: document.getElementById('onboarding-checklist'),
  mealDialog: document.getElementById('meal-dialog'),
  mealForm: document.getElementById('meal-form'),
  mealError: document.getElementById('meal-error'),
  mealSuggestions: document.getElementById('meal-suggestions'),
  mealSuggestionList: document.getElementById('meal-suggestion-list'),
  quickFood: document.getElementById('quick-food'),
  foodSearch: document.getElementById('food-search'),
  quickFoodQuantity: document.getElementById('quick-food-quantity'),
  quickFoodQuantityLabel: document.getElementById('quick-food-quantity-label'),
  quickFoodStatus: document.getElementById('quick-food-status'),
  customFood: document.getElementById('custom-food'),
  customFoodStatus: document.getElementById('custom-food-status'),
  saveCustomFood: document.getElementById('save-custom-food'),
  deleteCustomFood: document.getElementById('delete-custom-food'),
  mealPhoto: document.getElementById('meal-photo'),
  analyzeMealPhoto: document.getElementById('analyze-meal-photo'),
  mealPhotoPreviewWrap: document.getElementById('meal-photo-preview-wrap'),
  mealPhotoPreview: document.getElementById('meal-photo-preview'),
  mealPhotoStatus: document.getElementById('meal-photo-status'),
  profileForm: document.getElementById('profile-form'),
  profileError: document.getElementById('profile-error'),
  profileStatus: document.getElementById('profile-status'),
  coachContent: document.getElementById('coach-content'),
  coachEquation: document.getElementById('coach-equation'),
  weightForm: document.getElementById('weight-form'),
  weightError: document.getElementById('weight-error'),
  activityForm: document.getElementById('activity-form'),
  activityError: document.getElementById('activity-error'),
};

function refreshIcons() {
  window.lucide?.createIcons({ attrs: { width: 18, height: 18 } });
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('nutritrack_theme', theme);
  const isDark = theme === 'dark';
  elements.themeToggle.setAttribute('aria-label', isDark ? 'Use light theme' : 'Use dark theme');
  elements.themeToggle.setAttribute('title', isDark ? 'Use light theme' : 'Use dark theme');
  elements.themeToggle.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
  refreshIcons();
}

function toggleTheme() {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  }[character]));
}

function round(value) {
  return Math.round(value * 10) / 10;
}

function percent(value, goal) {
  if (!goal) return 0;
  return Math.min(100, Math.max(0, (value / goal) * 100));
}

function setProgress(id, value, goal) {
  document.getElementById(id).style.width = `${percent(value, goal)}%`;
}

function setMessage(element, message = '') {
  element.textContent = message;
  element.hidden = !message;
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';

  const response = await fetch(path, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401 && state.token) logout();
    const detail = body?.detail;
    throw new Error(Array.isArray(detail) ? detail[0]?.msg : detail || 'Something went wrong. Please try again.');
  }
  return body;
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

function showAuth() {
  elements.appShell.hidden = true;
  elements.authScreen.hidden = false;
  refreshIcons();
}

function showApp() {
  elements.authScreen.hidden = true;
  elements.appShell.hidden = false;
  refreshIcons();
}

function setAuthMode(mode) {
  state.authMode = mode;
  const signingUp = mode === 'signup';
  document.getElementById('login-mode').classList.toggle('is-active', !signingUp);
  document.getElementById('signup-mode').classList.toggle('is-active', signingUp);
  document.getElementById('login-mode').setAttribute('aria-selected', String(!signingUp));
  document.getElementById('signup-mode').setAttribute('aria-selected', String(signingUp));
  elements.fullNameField.hidden = !signingUp;
  document.getElementById('full-name').required = signingUp;
  elements.authTitle.textContent = signingUp ? 'Create your account' : 'Welcome back';
  elements.authCopy.textContent = signingUp ? 'Start with a simple daily nutrition log.' : 'Use your NutriTrack account to continue.';
  elements.authSubmit.innerHTML = `${signingUp ? 'Create account' : 'Sign in'} <i data-lucide="arrow-right" aria-hidden="true"></i>`;
  elements.authPassword.autocomplete = signingUp ? 'new-password' : 'current-password';
  setMessage(elements.authError);
  refreshIcons();
}

async function submitAuth(event) {
  event.preventDefault();
  setMessage(elements.authError);
  const email = document.getElementById('auth-email').value.trim();
  const password = elements.authPassword.value;
  const submit = elements.authSubmit;
  submit.disabled = true;

  try {
    if (state.authMode === 'signup') {
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, full_name: document.getElementById('full-name').value.trim() || null }),
      });
    }
    const token = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    state.token = token.access_token;
    localStorage.setItem('nutritrack_token', state.token);
    await loadApp();
  } catch (error) {
    setMessage(elements.authError, error.message);
  } finally {
    submit.disabled = false;
  }
}

function setViewBusy(viewName, isBusy) {
  const section = document.getElementById(`${viewName}-view`);
  if (section) section.setAttribute('aria-busy', String(isBusy));
}

function setView(viewName) {
  const titles = { dashboard: "Today's overview", meals: 'Meals', coach: 'AI Coach', activity: 'Activity tracker', weight: 'Weight tracker', planner: 'Meal planner', progress: 'Progress', profile: 'My plan' };
  document.querySelectorAll('.view-section').forEach((section) => { section.hidden = section.id !== `${viewName}-view`; });
  document.querySelectorAll('[data-view]').forEach((button) => {
    const active = button.dataset.view === viewName;
    button.classList.toggle('is-active', active);
    button.toggleAttribute('aria-current', active);
  });
  const activeNavigation = document.querySelector(`.main-nav [data-view="${viewName}"]`);
  if (activeNavigation && window.matchMedia('(max-width: 680px)').matches) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    activeNavigation.scrollIntoView({ behavior: motion, block: 'nearest', inline: 'center' });
  }
  elements.pageTitle.textContent = titles[viewName];
  if (viewName === 'coach') void loadCoach();
  if (viewName === 'activity') void loadActivityHistory();
  if (viewName === 'weight') void loadWeightHistory();
  if (viewName === 'planner') document.dispatchEvent(new Event('nutritrack:planner-open'));
  if (viewName === 'progress') document.dispatchEvent(new CustomEvent('nutritrack:progress-open', { detail: { date: state.selectedDate } }));
}

function defaultProfile() {
  return {
    age: null, height_cm: null, weight_kg: null, gender: null, goal_weight_kg: null, dietary_preference: 'no_preference', allergies: null, activity_level: 'moderately_active', goal: 'maintain', calorie_goal: 2000, protein_goal_g: 120, water_goal_ml: 2500,
  };
}

function fillProfileForm(profile) {
  const values = profile || defaultProfile();
  document.getElementById('profile-age').value = values.age ?? '';
  document.getElementById('profile-height').value = values.height_cm ?? '';
  document.getElementById('profile-weight').value = values.weight_kg ?? '';
  document.getElementById('profile-gender').value = values.gender ?? '';
  document.getElementById('profile-goal-weight').value = values.goal_weight_kg ?? '';
  document.getElementById('profile-diet').value = values.dietary_preference ?? 'no_preference';
  document.getElementById('profile-allergies').value = values.allergies ?? '';
  document.getElementById('profile-activity').value = values.activity_level;
  document.getElementById('profile-goal').value = values.goal;
  document.getElementById('profile-calories').value = values.calorie_goal;
  document.getElementById('profile-protein').value = values.protein_goal_g;
  document.getElementById('profile-water').value = values.water_goal_ml;
}

function mealIcon(mealType) {
  return mealType === 'snack' ? 'apple' : mealType === 'dinner' ? 'moon-star' : 'utensils';
}

function mealListMarkup(meals) {
  if (!meals.length) {
    return '<div class="empty-state"><span><i data-lucide="utensils" aria-hidden="true"></i>Nothing logged for this day.</span></div>';
  }
  return meals.map((meal) => `
    <article class="meal-row">
      <span class="meal-type-icon" data-type="${escapeHtml(meal.meal_type)}"><i data-lucide="${mealIcon(meal.meal_type)}" aria-hidden="true"></i></span>
      <div><p class="meal-name">${escapeHtml(meal.name)}</p><p class="meal-meta">${escapeHtml(meal.meal_type)} · ${formatTime(meal.logged_at)}</p></div>
      <p class="meal-calories">${meal.calories} kcal</p>
      <p class="meal-protein">${round(meal.protein_g)} g protein</p>
      <button class="icon-button repeat-meal" type="button" data-meal-id="${meal.id}" aria-label="Repeat ${escapeHtml(meal.name)}" title="Repeat meal"><i data-lucide="copy" aria-hidden="true"></i></button>
      <button class="icon-button delete-meal" type="button" data-meal-id="${meal.id}" aria-label="Delete ${escapeHtml(meal.name)}"><i data-lucide="trash-2" aria-hidden="true"></i></button>
    </article>
  `).join('');
}

function renderOnboarding() {
  const { dashboard } = state;
  if (!dashboard || !elements.onboardingChecklist) return;
  const completed = {
    plan: dashboard.profile_complete,
    meal: dashboard.meals.length > 0,
    water: dashboard.water.amount_ml > 0,
  };
  const completedCount = Object.values(completed).filter(Boolean).length;
  elements.onboardingChecklist.hidden = completedCount === 3;
  document.getElementById('onboarding-summary').textContent = `${completedCount} of 3 complete`;
  Object.entries(completed).forEach(([step, isComplete]) => {
    const item = document.querySelector(`[data-onboarding-step="${step}"]`);
    if (!item) return;
    item.classList.toggle('is-complete', isComplete);
    item.querySelector('.onboarding-status').innerHTML = isComplete
      ? '<i data-lucide="check"></i>'
      : '<i data-lucide="circle"></i>';
  });
}

function renderDashboard() {
  const { dashboard } = state;
  if (!dashboard) return;
  const { goals, totals, water, meals } = dashboard;
  const remaining = goals.calorie_goal - totals.calories;
  elements.profilePrompt.hidden = true;
  renderOnboarding();
  document.getElementById('calories-total').textContent = totals.calories.toLocaleString();
  document.getElementById('calories-remaining').textContent = remaining >= 0 ? `${remaining.toLocaleString()} kcal remaining` : `${Math.abs(remaining).toLocaleString()} kcal over goal`;
  document.getElementById('protein-total').textContent = round(totals.protein_g);
  document.getElementById('protein-goal').textContent = `of ${round(goals.protein_goal_g)} g goal`;
  document.getElementById('water-total').textContent = water.amount_ml.toLocaleString();
  document.getElementById('water-goal').textContent = `of ${water.goal_ml.toLocaleString()} ml goal`;
  document.getElementById('macro-protein').textContent = `${round(totals.protein_g)} g`;
  document.getElementById('macro-carbs').textContent = `${round(totals.carbs_g)} g`;
  document.getElementById('macro-fat').textContent = `${round(totals.fat_g)} g`;
  document.getElementById('water-summary').textContent = `${water.amount_ml.toLocaleString()} of ${water.goal_ml.toLocaleString()} ml`;
  setProgress('calorie-progress', totals.calories, goals.calorie_goal);
  setProgress('protein-progress', totals.protein_g, goals.protein_goal_g);
  setProgress('water-progress', water.amount_ml, water.goal_ml);
  setProgress('macro-protein-progress', totals.protein_g, goals.protein_goal_g);
  setProgress('macro-carbs-progress', totals.carbs_g, 300);
  setProgress('macro-fat-progress', totals.fat_g, 80);
  const markup = mealListMarkup(meals);
  document.getElementById('recent-meals').innerHTML = markup;
  document.getElementById('all-meals').innerHTML = markup;
  refreshIcons();
}

function renderAnalytics() {
  const analytics = state.analytics;
  if (!analytics) return;
  document.getElementById('weekly-calorie-average').textContent = `${analytics.average_calories.toLocaleString()} kcal`;
  document.getElementById('weekly-water-average').textContent = `${analytics.average_water_ml.toLocaleString()} ml`;
  document.getElementById('weekly-activity-total').textContent = `${analytics.total_activity_minutes.toLocaleString()} min`;
  document.getElementById('weekly-burn-total').textContent = `${analytics.total_calories_burned.toLocaleString()} kcal estimated burn`;
  document.getElementById('weekly-days').innerHTML = analytics.days.map((day) => `
    <article class="weekly-day">
      <strong class="weekly-day-name">${formatDate(day.logged_on)}</strong>
      <span class="weekly-day-metric">${day.calories.toLocaleString()} kcal</span>
      <span class="weekly-day-metric">${round(day.protein_g)} g protein</span>
      <span class="weekly-day-metric">${day.water_ml.toLocaleString()} ml water · ${day.activity_minutes} min</span>
    </article>
  `).join('');
}

async function loadAnalytics() {
  try {
    state.analytics = await api(`/api/analytics/week?end_date=${encodeURIComponent(state.selectedDate)}`);
    renderAnalytics();
  } catch {
    state.analytics = null;
  }
}

async function loadDashboard() {
  state.dashboard = await api(`/api/dashboard?logged_on=${encodeURIComponent(state.selectedDate)}`);
  renderDashboard();
  await loadAnalytics();
  document.dispatchEvent(new CustomEvent('nutritrack:dashboard-loaded', { detail: { date: state.selectedDate } }));
}

function formatRange(range) {
  if (range.low === range.high) return range.low.toLocaleString();
  return `${range.low.toLocaleString()}-${range.high.toLocaleString()}`;
}

function renderCoach() {
  const coach = state.coach;
  if (!coach) {
    elements.coachContent.innerHTML = '<div class="coach-empty"><i data-lucide="sparkles" aria-hidden="true"></i><p>Preparing your personal estimate.</p></div>';
    refreshIcons();
    return;
  }

  if (!coach.ready) {
    elements.coachContent.innerHTML = `
      <div class="coach-empty">
        <i data-lucide="clipboard-pen-line" aria-hidden="true"></i>
        <h3>Complete your plan for a personal estimate.</h3>
        ${coach.messages.map((message) => `<p>${escapeHtml(message)}</p>`).join('')}
        <p class="coach-disclaimer">${escapeHtml(coach.disclaimer)}</p>
      </div>`;
    refreshIcons();
    return;
  }

  const macros = coach.macro_guidance;
  elements.coachContent.innerHTML = `
    <section class="coach-estimate-grid" aria-label="Calorie estimates">
      <article class="coach-estimate"><p class="section-kicker">Resting estimate</p><p class="coach-estimate-value">${formatRange(coach.bmr_calories)} <span class="coach-estimate-unit">kcal</span></p><p class="coach-estimate-note">Estimated energy used at rest.</p></article>
      <article class="coach-estimate"><p class="section-kicker">Maintenance range</p><p class="coach-estimate-value">${formatRange(coach.maintenance_calories)} <span class="coach-estimate-unit">kcal</span></p><p class="coach-estimate-note">Estimated daily energy with your activity setting.</p></article>
      <article class="coach-estimate"><p class="section-kicker">Goal range</p><p class="coach-estimate-value">${formatRange(coach.goal_calories)} <span class="coach-estimate-unit">kcal</span></p><p class="coach-estimate-note">Starting range for your selected plan.</p><button id="apply-coach-target" class="text-button coach-apply-target" type="button">Use midpoint <i data-lucide="arrow-right" aria-hidden="true"></i></button></article>
    </section>
    <section class="coach-section" aria-labelledby="macro-guide-title">
      <h3 id="macro-guide-title">Macro guide</h3>
      <div class="macro-guide-grid">
        <article class="macro-guide"><p>Protein</p><strong>${round(macros.protein_goal_g)} g</strong><span>${round(macros.protein_logged_g)} g logged today against your saved goal.</span></article>
        <article class="macro-guide"><p>Carbohydrates</p><strong>${formatRange(macros.carbohydrate_range_g)} g</strong><span>General daily range based on 45-65% of the goal-calorie midpoint.</span></article>
        <article class="macro-guide"><p>Fat</p><strong>${formatRange(macros.fat_range_g)} g</strong><span>General daily range based on 20-35% of the goal-calorie midpoint.</span></article>
      </div>
    </section>
    <section class="coach-section" aria-labelledby="coach-guidance-title">
      <h3 id="coach-guidance-title">Coach guidance</h3>
      <div class="coach-guidance">${coach.messages.map((message) => `<div class="coach-guidance-item"><i data-lucide="circle-check" aria-hidden="true"></i><p>${escapeHtml(message)}</p></div>`).join('')}</div>
    </section>
    <section class="coach-section coach-check-in" aria-labelledby="coach-check-in-title">
      <h3 id="coach-check-in-title">Quick check-in</h3>
      <div class="coach-prompt-row">
        <button class="coach-prompt" type="button" data-coach-focus="summary">Today</button>
        <button class="coach-prompt" type="button" data-coach-focus="protein">Protein</button>
        <button class="coach-prompt" type="button" data-coach-focus="hydration">Water</button>
        <button class="coach-prompt" type="button" data-coach-focus="activity">Activity</button>
        <button class="coach-prompt" type="button" data-coach-focus="energy">Energy</button>
      </div>
      <p id="coach-check-in-answer" class="coach-check-in-answer" aria-live="polite">Choose a topic for a personal check-in.</p>
    </section>
    <p class="coach-method">${escapeHtml(coach.method)}</p>
    <p class="coach-disclaimer">${escapeHtml(coach.disclaimer)}</p>`;
  refreshIcons();
}

async function loadCoach() {
  const requestId = ++state.coachRequest;
  elements.coachEquation.value = state.coachEquation;
  setViewBusy('coach', true);
  state.coach = null;
  renderCoach();
  try {
    const coach = await api(`/api/coach?logged_on=${encodeURIComponent(state.selectedDate)}&sex_for_equation=${encodeURIComponent(state.coachEquation)}`);
    if (requestId !== state.coachRequest) return;
    state.coach = coach;
    renderCoach();
  } catch (error) {
    if (requestId !== state.coachRequest) return;
    elements.coachContent.innerHTML = `<div class="coach-empty"><i data-lucide="triangle-alert" aria-hidden="true"></i><p>${escapeHtml(error.message)}</p></div>`;
    refreshIcons();
  } finally {
    if (requestId === state.coachRequest) setViewBusy('coach', false);
  }
}

function coachTargetMidpoint() {
  if (!state.coach?.goal_calories) return null;
  const range = state.coach.goal_calories;
  return Math.round(((range.low + range.high) / 2) / 50) * 50;
}

async function applyCoachTarget() {
  const calorieGoal = coachTargetMidpoint();
  const button = document.getElementById('apply-coach-target');
  if (!calorieGoal || !state.profile || !button) return;
  button.disabled = true;
  const previousMarkup = button.innerHTML;
  button.textContent = 'Saving...';
  try {
    const profile = state.profile;
    state.profile = await api('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({
        age: profile.age,
        height_cm: profile.height_cm,
        weight_kg: profile.weight_kg,
        gender: profile.gender,
        goal_weight_kg: profile.goal_weight_kg,
        dietary_preference: profile.dietary_preference,
        allergies: profile.allergies,
        activity_level: profile.activity_level,
        goal: profile.goal,
        calorie_goal: calorieGoal,
        protein_goal_g: profile.protein_goal_g,
        water_goal_ml: profile.water_goal_ml,
      }),
    });
    fillProfileForm(state.profile);
    await loadDashboard();
    await loadCoach();
  } catch (error) {
    button.textContent = error.message;
  } finally {
    if (document.getElementById('apply-coach-target')) {
      document.getElementById('apply-coach-target').innerHTML = previousMarkup;
      document.getElementById('apply-coach-target').disabled = false;
      refreshIcons();
    }
  }
}

async function loadCoachCheckIn(focus) {
  const answer = document.getElementById('coach-check-in-answer');
  if (!answer) return;
  const buttons = document.querySelectorAll('[data-coach-focus]');
  buttons.forEach((button) => { button.disabled = true; });
  answer.textContent = 'Preparing your check-in...';
  try {
    const checkIn = await api(`/api/coach/check-in?focus=${encodeURIComponent(focus)}&logged_on=${encodeURIComponent(state.selectedDate)}&sex_for_equation=${encodeURIComponent(state.coachEquation)}`);
    state.coachCheckIn = checkIn;
    answer.textContent = checkIn.answer;
  } catch (error) {
    answer.textContent = error.message;
  } finally {
    buttons.forEach((button) => { button.disabled = false; });
  }
}

function renderWeightHistory() {
  const history = state.weightHistory;
  if (!history) return;
  const latest = history.entries[0];
  document.getElementById('latest-weight').textContent = latest ? `${round(latest.weight_kg)} kg` : 'No entry';
  const change = latest && history.entries[1] ? round(latest.weight_kg - history.entries[1].weight_kg) : null;
  document.getElementById('weight-change').textContent = change === null ? 'Log your first measurement.' : `${change > 0 ? '+' : ''}${change} kg from previous entry`;
  document.getElementById('bmi-value').textContent = history.bmi ?? '--';
  document.getElementById('bmi-note').textContent = history.bmi_note;
  const goalWeight = state.profile?.goal_weight_kg;
  const goalDistance = document.getElementById('weight-goal-distance');
  const goalNote = document.getElementById('weight-goal-note');
  if (latest && goalWeight) {
    const difference = round(goalWeight - latest.weight_kg);
    if (difference === 0) {
      goalDistance.textContent = 'Reached';
      goalNote.textContent = 'Your latest entry matches your saved goal.';
    } else {
      const direction = difference < 0 ? 'to lose' : 'to gain';
      goalDistance.textContent = `${Math.abs(difference)} kg`;
      goalNote.textContent = `${Math.abs(difference)} kg ${direction} to reach ${round(goalWeight)} kg.`;
    }
  } else if (goalWeight) {
    goalDistance.textContent = `${round(goalWeight)} kg`;
    goalNote.textContent = 'Log a weight to see your goal distance.';
  } else {
    goalDistance.textContent = '--';
    goalNote.textContent = 'Set a goal weight in My plan.';
  }
  document.getElementById('weight-list').innerHTML = history.entries.length ? history.entries.map((entry) => `<article class="weight-row"><div><strong>${round(entry.weight_kg)} kg</strong><p>${formatDate(entry.logged_on)}${entry.note ? ` · ${escapeHtml(entry.note)}` : ''}</p></div><button class="icon-button delete-weight" type="button" data-weight-id="${entry.id}" aria-label="Delete weight entry"><i data-lucide="trash-2" aria-hidden="true"></i></button></article>`).join('') : '<div class="empty-state"><span><i data-lucide="scale" aria-hidden="true"></i>No weight entries yet.</span></div>';
  refreshIcons();
}
function showWeightLoading() {
  setViewBusy('weight', true);
  document.getElementById('weight-list').innerHTML = '<div class="empty-state loading-state"><span>Loading your weight history...</span></div>';
}

async function loadWeightHistory() {
  const requestId = ++state.weightRequest;
  showWeightLoading();
  try {
    const history = await api('/api/weights?days=90');
    if (requestId !== state.weightRequest) return;
    state.weightHistory = history;
    renderWeightHistory();
  } catch (error) {
    if (requestId !== state.weightRequest) return;
    setMessage(elements.weightError, error.message);
  } finally {
    if (requestId === state.weightRequest) setViewBusy('weight', false);
  }
}
async function saveWeight(event) {
  event.preventDefault(); setMessage(elements.weightError);
  const submit = document.getElementById('weight-save'); submit.disabled = true;
  try {
    await api('/api/weights', { method: 'PUT', body: JSON.stringify({ weight_kg: Number(document.getElementById('weight-value-input').value), logged_on: document.getElementById('weight-date').value, note: document.getElementById('weight-note').value.trim() || null }) });
    elements.weightForm.reset(); document.getElementById('weight-date').value = state.selectedDate; await loadWeightHistory();
  } catch (error) { setMessage(elements.weightError, error.message); }
  finally { submit.disabled = false; }
}
async function deleteWeight(entryId) {
  try { await api(`/api/weights/${entryId}`, { method: 'DELETE' }); await loadWeightHistory(); }
  catch (error) { window.alert(error.message); }
}

function renderActivityHistory() {
  const history = state.activityHistory;
  if (!history) return;
  document.getElementById('activity-minutes-total').textContent = `${history.total_minutes.toLocaleString()} min`;
  document.getElementById('activity-calories-total').textContent = `${history.total_calories_burned.toLocaleString()} kcal`;
  document.getElementById('activity-list').innerHTML = history.entries.length
    ? history.entries.map((entry) => `<article class="activity-row"><div><strong>${escapeHtml(entry.activity_type)}</strong><p>${entry.minutes} min · ${entry.calories_burned} kcal${entry.note ? ` · ${escapeHtml(entry.note)}` : ''}</p></div><button class="icon-button delete-activity" type="button" data-activity-id="${entry.id}" aria-label="Delete activity entry"><i data-lucide="trash-2" aria-hidden="true"></i></button></article>`).join('')
    : '<div class="empty-state"><span><i data-lucide="person-standing" aria-hidden="true"></i>No activity logged for this day.</span></div>';
  refreshIcons();
}

function showActivityLoading() {
  setViewBusy('activity', true);
  document.getElementById('activity-list').innerHTML = '<div class="empty-state loading-state"><span>Loading your activity...</span></div>';
}

async function loadActivityHistory() {
  const requestId = ++state.activityRequest;
  showActivityLoading();
  try {
    const history = await api(`/api/activities?logged_on=${encodeURIComponent(state.selectedDate)}`);
    if (requestId !== state.activityRequest) return;
    state.activityHistory = history;
    renderActivityHistory();
  } catch (error) {
    if (requestId !== state.activityRequest) return;
    setMessage(elements.activityError, error.message);
  } finally {
    if (requestId === state.activityRequest) setViewBusy('activity', false);
  }
}

async function saveActivity(event) {
  event.preventDefault();
  setMessage(elements.activityError);
  const submit = document.getElementById('activity-save');
  submit.disabled = true;
  try {
    await api('/api/activities', {
      method: 'POST',
      body: JSON.stringify({
        activity_type: document.getElementById('activity-type').value.trim(),
        minutes: Number(document.getElementById('activity-minutes').value),
        calories_burned: Number(document.getElementById('activity-calories').value),
        logged_on: state.selectedDate,
        note: document.getElementById('activity-note').value.trim() || null,
      }),
    });
    elements.activityForm.reset();
    document.getElementById('activity-calories').value = '0';
    await loadActivityHistory();
  } catch (error) {
    setMessage(elements.activityError, error.message);
  } finally {
    submit.disabled = false;
  }
}

async function deleteActivity(entryId) {
  try {
    await api(`/api/activities/${entryId}`, { method: 'DELETE' });
    await loadActivityHistory();
  } catch (error) {
    window.alert(error.message);
  }
}

async function loadApp() {
  try {
    const [user, profile] = await Promise.all([api('/auth/me'), api('/api/profile')]);
    state.user = user;
    state.profile = profile;
    elements.sidebarUser.textContent = user.email;
    fillProfileForm(profile);
    elements.selectedDate.value = state.selectedDate;
    elements.coachEquation.value = state.coachEquation;
    showApp();
    await loadDashboard();
  } catch (error) {
    logout();
    setMessage(elements.authError, 'Your session has ended. Please sign in again.');
  }
}

function logout() {
  state.token = null;
  state.user = null;
  state.dashboard = null;
  localStorage.removeItem('nutritrack_token');
  showAuth();
}

function clearMealPhoto() {
  if (state.mealPhotoPreviewUrl) URL.revokeObjectURL(state.mealPhotoPreviewUrl);
  state.mealPhotoPreviewUrl = null;
  elements.mealPhoto.value = '';
  elements.mealPhotoPreview.removeAttribute('src');
  elements.mealPhotoPreviewWrap.hidden = true;
  elements.analyzeMealPhoto.disabled = true;
  setMessage(elements.mealPhotoStatus);
}

function handleMealPhotoChange() {
  const file = elements.mealPhoto.files?.[0];
  setMessage(elements.mealPhotoStatus);
  if (state.mealPhotoPreviewUrl) URL.revokeObjectURL(state.mealPhotoPreviewUrl);
  state.mealPhotoPreviewUrl = null;
  elements.mealPhotoPreviewWrap.hidden = true;
  elements.analyzeMealPhoto.disabled = true;
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    setMessage(elements.mealPhotoStatus, 'Choose a JPG, PNG, or WEBP food photo.');
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    setMessage(elements.mealPhotoStatus, 'Choose a photo smaller than 8 MB.');
    return;
  }
  state.mealPhotoPreviewUrl = URL.createObjectURL(file);
  elements.mealPhotoPreview.src = state.mealPhotoPreviewUrl;
  elements.mealPhotoPreviewWrap.hidden = false;
  elements.analyzeMealPhoto.disabled = false;
}

async function analyzeMealPhoto() {
  const file = elements.mealPhoto.files?.[0];
  if (!file) return;
  elements.analyzeMealPhoto.disabled = true;
  setMessage(elements.mealPhotoStatus, 'Analyzing your food photo...');
  try {
    const formData = new FormData();
    formData.append('image', file);
    const estimate = await api('/api/meals/analyze-photo', { method: 'POST', body: formData });
    document.getElementById('meal-name').value = estimate.name;
    document.getElementById('meal-type').value = estimate.meal_type;
    document.getElementById('meal-calories').value = estimate.calories;
    document.getElementById('meal-protein').value = estimate.protein_g;
    document.getElementById('meal-carbs').value = estimate.carbs_g;
    document.getElementById('meal-fat').value = estimate.fat_g;
    setMessage(elements.mealPhotoStatus, `${estimate.confidence} confidence estimate: ${estimate.note} Review the fields before adding.`);
  } catch (error) {
    setMessage(elements.mealPhotoStatus, error.message);
  } finally {
    elements.analyzeMealPhoto.disabled = false;
  }
}

function renderMealSuggestions() {
  const suggestions = state.mealSuggestions;
  elements.mealSuggestions.hidden = !suggestions.length;
  elements.mealSuggestionList.innerHTML = suggestions.map((meal, index) => `
    <button class="meal-suggestion" type="button" data-meal-suggestion="${index}">
      <strong>${escapeHtml(meal.name)}</strong>
      <span>${meal.calories} kcal · ${round(meal.protein_g)} g protein</span>
    </button>
  `).join('');
}

async function loadMealSuggestions() {
  try {
    state.mealSuggestions = await api('/api/meals/suggestions');
    renderMealSuggestions();
  } catch {
    state.mealSuggestions = [];
    renderMealSuggestions();
  }
}

async function loadCustomFoods() {
  try {
    state.customFoods = await api('/api/foods');
  } catch {
    state.customFoods = [];
  }
  renderCustomFoods(elements.foodSearch.value.trim().toLowerCase());
  updateDeleteSavedFoodButton();
}

function updateDeleteSavedFoodButton() {
  elements.deleteCustomFood.disabled = !elements.customFood.value;
}

async function deleteCurrentCustomFood() {
  const food = state.customFoods.find((item) => String(item.id) === elements.customFood.value);
  if (!food || !window.confirm(`Remove "${food.name}" from your saved foods?`)) return;

  elements.deleteCustomFood.disabled = true;
  try {
    await api(`/api/foods/${food.id}`, { method: 'DELETE' });
    await loadCustomFoods();
    elements.customFood.value = '';
    setMessage(elements.customFoodStatus, `${food.name} was removed from your saved foods.`);
  } catch (error) {
    setMessage(elements.customFoodStatus, error.message);
  } finally {
    updateDeleteSavedFoodButton();
  }
}

async function saveCurrentFood() {
  const name = document.getElementById('meal-name').value.trim();
  if (!name) {
    setMessage(elements.customFoodStatus, 'Add a meal name and nutrition values first.');
    return;
  }

  elements.saveCustomFood.disabled = true;
  try {
    const food = await api('/api/foods', {
      method: 'POST',
      body: JSON.stringify({
        name,
        serving_label: 'serving',
        calories: Number(document.getElementById('meal-calories').value),
        protein_g: Number(document.getElementById('meal-protein').value),
        carbs_g: Number(document.getElementById('meal-carbs').value),
        fat_g: Number(document.getElementById('meal-fat').value),
      }),
    });
    await loadCustomFoods();
    elements.customFood.value = String(food.id);
    setMessage(elements.customFoodStatus, `${food.name} saved. Select it anytime and set a quantity.`);
  } catch (error) {
    setMessage(elements.customFoodStatus, error.message);
  } finally {
    elements.saveCustomFood.disabled = false;
  }
}

function applyCustomFood() {
  const food = state.customFoods.find((item) => String(item.id) === elements.customFood.value);
  const quantity = Number(elements.quickFoodQuantity.value);
  setMessage(elements.customFoodStatus);
  if (!food || !Number.isFinite(quantity) || quantity <= 0) return;

  elements.quickFood.value = '';
  elements.quickFoodQuantityLabel.textContent = `Quantity (${food.serving_label})`;
  const displayName = quantity === 1
    ? food.name
    : `${formatFoodQuantity(quantity)} servings ${food.name}`;
  document.getElementById('meal-name').value = displayName;
  document.getElementById('meal-calories').value = String(Math.round(food.calories * quantity));
  document.getElementById('meal-protein').value = String(round(food.protein_g * quantity));
  document.getElementById('meal-carbs').value = String(round(food.carbs_g * quantity));
  document.getElementById('meal-fat').value = String(round(food.fat_g * quantity));
  setMessage(elements.customFoodStatus, `Filled for ${displayName}.`);
}

function formatFoodQuantity(quantity) {
  return Number.isInteger(quantity) ? String(quantity) : String(round(quantity));
}

function getQuickFood() {
  return QUICK_FOODS.find((food) => food.id === elements.quickFood.value);
}

function updateQuickFoodCalculator() {
  const food = getQuickFood();
  const quantity = Number(elements.quickFoodQuantity.value);
  setMessage(elements.quickFoodStatus);

  if (!food) {
    elements.quickFoodQuantityLabel.textContent = 'Quantity';
    return;
  }

  elements.quickFoodQuantityLabel.textContent = `Quantity (${food.unit})`;
  if (!Number.isFinite(quantity) || quantity <= 0) return;

  const displayUnit = quantity === 1 ? food.unit : food.pluralUnit;
  const unitIsFoodName = food.name === food.unit || food.name === food.pluralUnit;
  const displayName = unitIsFoodName
    ? `${formatFoodQuantity(quantity)} ${displayUnit}`
    : `${formatFoodQuantity(quantity)} ${displayUnit} ${food.name}`;
  document.getElementById('meal-name').value = displayName;
  document.getElementById('meal-calories').value = String(Math.round(food.calories * quantity));
  document.getElementById('meal-protein').value = String(round(food.protein * quantity));
  document.getElementById('meal-carbs').value = String(round(food.carbs * quantity));
  document.getElementById('meal-fat').value = String(round(food.fat * quantity));
  setMessage(
    elements.quickFoodStatus,
    `Filled for ${displayName}: ${Math.round(food.calories * quantity)} kcal, ${round(food.protein * quantity)} g protein, ${round(food.carbs * quantity)} g carbs, and ${round(food.fat * quantity)} g fat.`,
  );
}

function foodMatches(food, query) {
  return !query || food.name.toLowerCase().includes(query);
}

function populateQuickFoods(query = '') {
  const selected = elements.quickFood.value;
  const matches = QUICK_FOODS.filter((food) => foodMatches(food, query));
  elements.quickFood.innerHTML = '<option value="">Choose a common food</option>' + matches
    .map((food) => `<option value="${food.id}">${escapeHtml(food.name)} · ${food.calories} kcal per ${food.unit}</option>`)
    .join('');
  if (matches.some((food) => food.id === selected)) elements.quickFood.value = selected;
}

function renderCustomFoods(query = '') {
  const selected = elements.customFood.value;
  const matches = state.customFoods.filter((food) => foodMatches(food, query));
  elements.customFood.innerHTML = '<option value="">Choose a saved food</option>' + matches
    .map((food) => `<option value="${food.id}">${escapeHtml(food.name)} · ${food.calories} kcal per ${escapeHtml(food.serving_label)}</option>`)
    .join('');
  if (matches.some((food) => String(food.id) === selected)) elements.customFood.value = selected;
}

function filterFoodChoices() {
  const query = elements.foodSearch.value.trim().toLowerCase();
  populateQuickFoods(query);
  renderCustomFoods(query);
}

function resetQuickFoodCalculator() {
  elements.foodSearch.value = '';
  populateQuickFoods();
  renderCustomFoods();
  elements.quickFood.value = '';
  elements.customFood.value = '';
  elements.quickFoodQuantity.value = '1';
  elements.quickFoodQuantityLabel.textContent = 'Quantity';
  setMessage(elements.quickFoodStatus);
}

function applyMealSuggestion(index) {
  const meal = state.mealSuggestions[Number(index)];
  if (!meal) return;
  document.getElementById('meal-name').value = meal.name;
  document.getElementById('meal-type').value = meal.meal_type;
  document.getElementById('meal-calories').value = meal.calories;
  document.getElementById('meal-protein').value = meal.protein_g;
  document.getElementById('meal-carbs').value = meal.carbs_g;
  document.getElementById('meal-fat').value = meal.fat_g;
  document.getElementById('meal-name').focus();
}

function openMealDialog() {
  setMessage(elements.mealError);
  elements.mealForm.reset();
  clearMealPhoto();
  resetQuickFoodCalculator();
  document.getElementById('meal-protein').value = '0';
  document.getElementById('meal-carbs').value = '0';
  document.getElementById('meal-fat').value = '0';
  const now = new Date();
  const day = state.selectedDate;
  const localTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  document.getElementById('meal-time').value = `${day}T${localTime}`;
  elements.mealDialog.showModal();
  document.getElementById('meal-name').focus();
  void loadMealSuggestions();
  void loadCustomFoods();
}

async function submitMeal(event) {
  event.preventDefault();
  setMessage(elements.mealError);
  const submit = document.getElementById('meal-submit');
  submit.disabled = true;
  try {
    await api('/api/meals', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('meal-name').value.trim(),
        meal_type: document.getElementById('meal-type').value,
        calories: Number(document.getElementById('meal-calories').value),
        protein_g: Number(document.getElementById('meal-protein').value),
        carbs_g: Number(document.getElementById('meal-carbs').value),
        fat_g: Number(document.getElementById('meal-fat').value),
        logged_at: document.getElementById('meal-time').value || null,
      }),
    });
    elements.mealDialog.close();
    await loadDashboard();
  } catch (error) {
    setMessage(elements.mealError, error.message);
  } finally {
    submit.disabled = false;
  }
}

function repeatMeal(mealId) {
  const meal = state.dashboard?.meals.find((item) => String(item.id) === String(mealId));
  if (!meal) return;

  openMealDialog();
  document.getElementById('meal-name').value = meal.name;
  document.getElementById('meal-type').value = meal.meal_type;
  document.getElementById('meal-calories').value = meal.calories;
  document.getElementById('meal-protein').value = meal.protein_g;
  document.getElementById('meal-carbs').value = meal.carbs_g;
  document.getElementById('meal-fat').value = meal.fat_g;
  setMessage(elements.quickFoodStatus, 'Review the meal and time, then add it to your log.');
  document.getElementById('meal-name').focus();
}

async function deleteMeal(mealId) {
  try {
    await api(`/api/meals/${mealId}`, { method: 'DELETE' });
    await loadDashboard();
  } catch (error) {
    window.alert(error.message);
  }
}

async function changeWater(delta) {
  if (!state.dashboard) return;
  const amount = Math.max(0, state.dashboard.water.amount_ml + delta);
  try {
    await api(`/api/water?logged_on=${encodeURIComponent(state.selectedDate)}`, { method: 'PUT', body: JSON.stringify({ amount_ml: amount }) });
    await loadDashboard();
  } catch (error) {
    window.alert(error.message);
  }
}

async function saveProfile(event) {
  event.preventDefault();
  setMessage(elements.profileError);
  elements.profileStatus.textContent = '';
  const submit = document.getElementById('profile-save');
  submit.disabled = true;
  const optionalNumber = (id) => {
    const value = document.getElementById(id).value;
    return value === '' ? null : Number(value);
  };
  try {
    state.profile = await api('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({
        age: optionalNumber('profile-age'),
        height_cm: optionalNumber('profile-height'),
        weight_kg: optionalNumber('profile-weight'),
        gender: document.getElementById('profile-gender').value || null,
        goal_weight_kg: optionalNumber('profile-goal-weight'),
        dietary_preference: document.getElementById('profile-diet').value,
        allergies: document.getElementById('profile-allergies').value.trim() || null,
        activity_level: document.getElementById('profile-activity').value,
        goal: document.getElementById('profile-goal').value,
        calorie_goal: Number(document.getElementById('profile-calories').value),
        protein_goal_g: Number(document.getElementById('profile-protein').value),
        water_goal_ml: Number(document.getElementById('profile-water').value),
      }),
    });
    elements.profileStatus.textContent = 'Daily plan saved.';
    await loadDashboard();
    if (!document.getElementById('coach-view').hidden) await loadCoach();
  } catch (error) {
    setMessage(elements.profileError, error.message);
  } finally {
    submit.disabled = false;
  }
}

document.getElementById('login-mode').addEventListener('click', () => setAuthMode('login'));
document.getElementById('signup-mode').addEventListener('click', () => setAuthMode('signup'));
elements.authForm.addEventListener('submit', submitAuth);
elements.themeToggle.addEventListener('click', toggleTheme);
document.getElementById('logout-button').addEventListener('click', logout);
elements.selectedDate.addEventListener('change', async (event) => { state.selectedDate = event.target.value; await loadDashboard(); if (!document.getElementById('coach-view').hidden) await loadCoach(); if (!document.getElementById('activity-view').hidden) await loadActivityHistory(); });
document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
elements.coachEquation.addEventListener('change', async (event) => { state.coachEquation = event.target.value; localStorage.setItem('nutritrack_coach_equation', state.coachEquation); await loadCoach(); });
document.getElementById('add-meal-button').addEventListener('click', openMealDialog);
document.querySelectorAll('[data-open-meal]').forEach((button) => button.addEventListener('click', openMealDialog));
document.getElementById('close-meal-dialog').addEventListener('click', () => elements.mealDialog.close());
document.getElementById('cancel-meal').addEventListener('click', () => elements.mealDialog.close());
elements.mealForm.addEventListener('submit', submitMeal);
elements.quickFood.addEventListener('change', () => {
  elements.customFood.value = '';
  updateQuickFoodCalculator();
});
elements.foodSearch.addEventListener('input', filterFoodChoices);
elements.quickFoodQuantity.addEventListener('input', () => {
  if (elements.customFood.value) applyCustomFood();
  else updateQuickFoodCalculator();
});
elements.customFood.addEventListener('change', () => {
  applyCustomFood();
  updateDeleteSavedFoodButton();
});
elements.saveCustomFood.addEventListener('click', saveCurrentFood);
elements.deleteCustomFood.addEventListener('click', deleteCurrentCustomFood);
elements.mealPhoto.addEventListener('change', handleMealPhotoChange);
elements.analyzeMealPhoto.addEventListener('click', analyzeMealPhoto);
elements.profileForm.addEventListener('submit', saveProfile);
elements.weightForm.addEventListener('submit', saveWeight);
elements.activityForm.addEventListener('submit', saveActivity);
document.querySelectorAll('[data-water]').forEach((button) => button.addEventListener('click', () => changeWater(Number(button.dataset.water))));
document.getElementById('water-reset').addEventListener('click', () => changeWater(-state.dashboard?.water.amount_ml || 0));
document.addEventListener('click', (event) => {
  const onboardingAction = event.target.closest('[data-onboarding-action]');
  if (onboardingAction) {
    const action = onboardingAction.dataset.onboardingAction;
    if (action === 'profile') setView('profile');
    if (action === 'meal') openMealDialog();
    if (action === 'water') void changeWater(250);
    return;
  }
  const repeatButton = event.target.closest('.repeat-meal');
  if (repeatButton) {
    repeatMeal(repeatButton.dataset.mealId);
    return;
  }
  const button = event.target.closest('.delete-meal');
  if (button) deleteMeal(button.dataset.mealId);
  const weightButton = event.target.closest('.delete-weight');
  if (weightButton) deleteWeight(weightButton.dataset.weightId);
  const activityButton = event.target.closest('.delete-activity');
  if (activityButton) deleteActivity(activityButton.dataset.activityId);
  const mealSuggestionButton = event.target.closest('[data-meal-suggestion]');
  if (mealSuggestionButton) applyMealSuggestion(mealSuggestionButton.dataset.mealSuggestion);
  const coachButton = event.target.closest('[data-coach-focus]');
  if (coachButton) loadCoachCheckIn(coachButton.dataset.coachFocus);
  const applyCoachTargetButton = event.target.closest('#apply-coach-target');
  if (applyCoachTargetButton) applyCoachTarget();
});

populateQuickFoods();
setTheme(state.theme);
setAuthMode('login');
document.getElementById('weight-date').value = state.selectedDate;
if (state.token) loadApp(); else showAuth();
