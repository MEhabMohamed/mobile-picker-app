// Global State
let currentStep = 1;
let currentLang = 'en';
let locationCoords = null;
let boycottMode = false;
let lastRecommendationData = null;

// Target backend port 8080 if not served by backend directly
const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? (window.location.port === '8080' ? '' : 'http://localhost:8080')
  : (window.location.protocol === 'file:' ? 'http://localhost:8080' : '');


// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const questionnaireScreen = document.getElementById('questionnaire-screen');
const loadingScreen = document.getElementById('loading-screen');
const resultsScreen = document.getElementById('results-screen');

const startBtn = document.getElementById('start-btn');
const backBtn = document.getElementById('back-btn');
const nextBtn = document.getElementById('next-btn');
const resetBtn = document.getElementById('reset-btn');
const langToggle = document.getElementById('lang-toggle');
const themeToggle = document.getElementById('theme-toggle');
const boycottToggle = document.getElementById('boycott-toggle');

const progressBar = document.getElementById('progress-bar');
const questionIndexText = document.getElementById('question-index');
const progressPercentageText = document.getElementById('progress-percentage');
const steps = document.querySelectorAll('.question-step');

// Question specific elements
const useCaseOtherRadio = document.getElementById('usecase-other-radio');
const useCaseCustomContainer = document.getElementById('usecase-custom-container');
const useCaseCustomInput = document.getElementById('usecase-custom-input');

const colorOtherRadio = document.getElementById('color-other-radio');
const colorCustomContainer = document.getElementById('color-custom-container');
const colorCustomInput = document.getElementById('color-custom-input');

const paymentInstallmentRadio = document.getElementById('payment-installment-radio');
const installmentTermContainer = document.getElementById('installment-term-container');
const installmentTermSelect = document.getElementById('installment-term-select');

const budgetInput = document.getElementById('budget-input');
const budgetSlider = document.getElementById('budget-slider');
const budgetError = document.getElementById('budget-error');
const budgetErrorText = document.getElementById('budget-error-text');

// Results elements
const resModelName = document.getElementById('res-model-name');
const resBrandName = document.getElementById('res-brand-name');
const resPriceCash = document.getElementById('res-price-cash');
const resPriceType = document.getElementById('res-price-type');
const resInstallmentDetails = document.getElementById('res-installment-details');
const resInstVal = document.getElementById('res-inst-val');
const resInstTerm = document.getElementById('res-inst-term');
const resInstTotal = document.getElementById('res-inst-total');
const specScreen = document.getElementById('spec-screen');
const specCpu = document.getElementById('spec-cpu');
const specCamera = document.getElementById('spec-camera');
const specBattery = document.getElementById('spec-battery');
const specStorage = document.getElementById('spec-storage');
const resMatchReasons = document.getElementById('res-match-reasons');
const resBrandLogo = document.getElementById('res-brand-logo');

const searchAmazonBtn = document.getElementById('search-amazon');
const searchRayaBtn = document.getElementById('search-raya');
const searchGoogleBtn = document.getElementById('search-google');

const getLocationBtn = document.getElementById('get-location-btn');
const regionSelect = document.getElementById('region-select');
const locatorLoading = document.getElementById('locator-loading');
const locatorError = document.getElementById('locator-error');
const locatorErrorText = document.getElementById('locator-error-text');
const storesList = document.getElementById('stores-list');
const alternativesList = document.getElementById('alternatives-list');

// Error reporting client helper
async function reportErrorToServer(message, stack = '', details = {}) {
  try {
    await fetch(`${API_BASE}/api/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 'ERROR', message, stack, details })
    });
  } catch (err) {
    console.error("Failed logging to server:", err);
  }
}

// Intercept Global Errors
window.addEventListener('error', (event) => {
  reportErrorToServer(event.message, event.error ? event.error.stack : '', {
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  });
});

window.addEventListener('unhandledrejection', (event) => {
  reportErrorToServer(`Unhandled Promise Rejection: ${event.reason}`, event.reason?.stack || '', {
    reason: event.reason
  });
});

// Setup & Initialization
document.addEventListener('DOMContentLoaded', () => {
  loadSavedLanguage();
  loadSavedTheme();
  loadSavedBoycottMode();
  restoreSessionState();
  initEventListeners();
});

// Initialize Event Listeners
function initEventListeners() {
  startBtn.addEventListener('click', startQuestionnaire);
  backBtn.addEventListener('click', prevStep);
  nextBtn.addEventListener('click', handleNextStep);
  resetBtn.addEventListener('click', startOver);
  langToggle.addEventListener('click', toggleLanguage);
  themeToggle.addEventListener('click', toggleTheme);
  boycottToggle.addEventListener('click', toggleBoycottMode);

  // Sync range slider and number input
  budgetSlider.addEventListener('input', (e) => {
    budgetInput.value = e.target.value;
    clearBudgetError();
    saveStateToSession();
  });
  budgetInput.addEventListener('input', (e) => {
    budgetSlider.value = e.target.value;
    clearBudgetError();
    saveStateToSession();
  });

  // Watch for 'other' radio choices to slide down extra inputs
  document.querySelectorAll('input[name="useCase"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (useCaseOtherRadio.checked) {
        slideDown(useCaseCustomContainer);
      } else {
        slideUp(useCaseCustomContainer);
      }
      saveStateToSession();
    });
  });

  document.querySelectorAll('input[name="color"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (colorOtherRadio.checked) {
        slideDown(colorCustomContainer);
      } else {
        slideUp(colorCustomContainer);
      }
      saveStateToSession();
    });
  });

  document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (paymentInstallmentRadio.checked) {
        slideDown(installmentTermContainer);
      } else {
        slideUp(installmentTermContainer);
      }
      saveStateToSession();
    });
  });

  // Watch changes to other forms to save to session
  useCaseCustomInput.addEventListener('input', saveStateToSession);
  colorCustomInput.addEventListener('input', saveStateToSession);
  installmentTermSelect.addEventListener('change', saveStateToSession);
  document.querySelectorAll('input[name="dislikedBrands"]').forEach(cb => {
    cb.addEventListener('change', saveStateToSession);
  });

  // Geolocation trigger
  getLocationBtn.addEventListener('click', getUserLocation);
  regionSelect.addEventListener('change', handleManualRegionSelect);
}

// Language Engine
function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'ar' : 'en';
  sessionStorage.setItem('preferredLang', currentLang);
  applyTranslations();
  if (lastRecommendationData) {
    renderResults(lastRecommendationData);
  }
}

function loadSavedLanguage() {
  const saved = sessionStorage.getItem('preferredLang');
  if (saved) {
    currentLang = saved;
  } else {
    // Default to browser lang if Arabic
    currentLang = navigator.language.startsWith('ar') ? 'ar' : 'en';
  }
  applyTranslations();
}

function applyTranslations() {
  const isAr = currentLang === 'ar';
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.documentElement.lang = currentLang;
  langToggle.querySelector('.lang-text').textContent = isAr ? 'English' : 'عربي';

  // Translate all tags containing data-en / data-ar
  document.querySelectorAll('[data-en][data-ar]').forEach(el => {
    el.textContent = isAr ? el.getAttribute('data-ar') : el.getAttribute('data-en');
  });

  // Translate place holders
  document.querySelectorAll('[data-en-placeholder][data-ar-placeholder]').forEach(el => {
    el.placeholder = isAr ? el.getAttribute('data-ar-placeholder') : el.getAttribute('data-en-placeholder');
  });

  // Range Bounds Labels
  const bounds = document.querySelectorAll('.bound-val');
  if (bounds.length === 2) {
    bounds[0].textContent = isAr ? "5,000 جنيه" : "5,000 EGP";
    bounds[1].textContent = isAr ? "100,000 جنيه" : "100,000 EGP";
  }

  // Update progress text
  updateProgressUI();
  // Clear budget errors to render in new language if active
  if (budgetError.style.display !== 'none') {
    validateBudget();
  }
}

// Boycott Mode Engine
function toggleBoycottMode() {
  boycottMode = !boycottMode;
  sessionStorage.setItem('boycottMode', boycottMode);
  applyBoycottMode();
  if (resultsScreen.style.display === 'block') {
    fetchRecommendations(true);
  }
}

function loadSavedBoycottMode() {
  const saved = sessionStorage.getItem('boycottMode');
  boycottMode = saved === 'true';
  applyBoycottMode();
}

function applyBoycottMode() {
  const isAr = currentLang === 'ar';
  if (boycottMode) {
    boycottToggle.classList.add('active');
    boycottToggle.textContent = isAr ? "🇵🇸 وضع المقاطعة: شغال" : "🇵🇸 Boycott Mode: ON";
    boycottToggle.setAttribute('data-en', "🇵🇸 Boycott Mode: ON");
    boycottToggle.setAttribute('data-ar', "🇵🇸 وضع المقاطعة: شغال");
  } else {
    boycottToggle.classList.remove('active');
    boycottToggle.textContent = isAr ? "🇵🇸 وضع المقاطعة: مقفول" : "🇵🇸 Boycott Mode: OFF";
    boycottToggle.setAttribute('data-en', "🇵🇸 Boycott Mode: OFF");
    boycottToggle.setAttribute('data-ar', "🇵🇸 وضع المقاطعة: مقفول");
  }
}

// Dark/Light Theme Switcher
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(newTheme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('preferredTheme', theme);

  const sunIcon = themeToggle.querySelector('.sun-icon');
  const moonIcon = themeToggle.querySelector('.moon-icon');
  if (theme === 'light') {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  } else {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  }
}

function loadSavedTheme() {
  const saved = localStorage.getItem('preferredTheme');
  if (saved) {
    applyTheme(saved);
  } else {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
}

// Session Storage State Manager
function saveStateToSession() {
  const state = {
    currentStep,
    useCase: document.querySelector('input[name="useCase"]:checked')?.value || 'personal',
    customUseCase: useCaseCustomInput.value,
    color: document.querySelector('input[name="color"]:checked')?.value || 'black',
    customColor: colorCustomInput.value,
    priority: document.querySelector('input[name="priority"]:checked')?.value || 'battery',
    ecosystem: document.querySelector('input[name="ecosystem"]:checked')?.value || 'security',
    dislikedBrands: Array.from(document.querySelectorAll('input[name="dislikedBrands"]:checked')).map(cb => cb.value),
    paymentMethod: document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash',
    installmentTerm: installmentTermSelect.value,
    budget: budgetInput.value,
    welcomeHidden: welcomeScreen.style.display === 'none',
    questionnaireVisible: questionnaireScreen.style.display === 'block',
    resultsVisible: resultsScreen.style.display === 'block'
  };
  sessionStorage.setItem('mobilePickerState', JSON.stringify(state));
}

function restoreSessionState() {
  const raw = sessionStorage.getItem('mobilePickerState');
  if (!raw) return;

  try {
    const state = JSON.parse(raw);
    currentStep = state.currentStep || 1;

    // Restore radio inputs
    const ucRadio = document.querySelector(`input[name="useCase"][value="${state.useCase}"]`);
    if (ucRadio) ucRadio.checked = true;
    useCaseCustomInput.value = state.customUseCase || "";

    const colRadio = document.querySelector(`input[name="color"][value="${state.color}"]`);
    if (colRadio) colRadio.checked = true;
    colorCustomInput.value = state.customColor || "";

    const prioRadio = document.querySelector(`input[name="priority"][value="${state.priority}"]`);
    if (prioRadio) prioRadio.checked = true;

    const ecoRadio = document.querySelector(`input[name="ecosystem"][value="${state.ecosystem}"]`);
    if (ecoRadio) ecoRadio.checked = true;

    // Checkboxes
    document.querySelectorAll('input[name="dislikedBrands"]').forEach(cb => {
      cb.checked = state.dislikedBrands ? state.dislikedBrands.includes(cb.value) : false;
    });

    const payRadio = document.querySelector(`input[name="paymentMethod"][value="${state.paymentMethod}"]`);
    if (payRadio) payRadio.checked = true;
    installmentTermSelect.value = state.installmentTerm || "12";

    budgetInput.value = state.budget || "15000";
    budgetSlider.value = state.budget || "15000";

    // Slide down containers depending on selected radio options
    if (useCaseOtherRadio.checked) useCaseCustomContainer.style.display = 'block';
    if (colorOtherRadio.checked) colorCustomContainer.style.display = 'block';
    if (paymentInstallmentRadio.checked) installmentTermContainer.style.display = 'block';

    // Show appropriate screen
    if (state.welcomeHidden) welcomeScreen.style.display = 'none';
    
    if (state.resultsVisible) {
      // Re-trigger calculation to show results screen
      fetchRecommendations();
    } else if (state.questionnaireVisible) {
      questionnaireScreen.style.display = 'block';
      showStep(currentStep);
    }
  } catch (err) {
    reportErrorToServer("Session Restoration Failure", err.stack);
  }
}

// Slide utilities (smooth transitions)
function slideDown(el) {
  el.style.display = 'block';
}
function slideUp(el) {
  el.style.display = 'none';
}

// Questionnaire steps navigation
function startQuestionnaire() {
  welcomeScreen.style.display = 'none';
  questionnaireScreen.style.display = 'block';
  currentStep = 1;
  showStep(currentStep);
  saveStateToSession();
}

function showStep(step) {
  steps.forEach(s => s.classList.remove('active'));
  const targetStep = document.querySelector(`.question-step[data-step="${step}"]`);
  if (targetStep) targetStep.classList.add('active');

  backBtn.style.display = step === 1 ? 'none' : 'inline-flex';
  
  if (step === 7) {
    nextBtn.textContent = currentLang === 'ar' ? 'دور على موبايلي المناسب' : 'Find My Phone';
  } else {
    nextBtn.textContent = currentLang === 'ar' ? 'التالي' : 'Next';
  }

  updateProgressUI();
}

function updateProgressUI() {
  const percent = Math.round(((currentStep - 1) / 7) * 100);
  progressBar.style.width = `${percent}%`;
  progressPercentageText.textContent = `${percent}%`;

  if (currentLang === 'ar') {
    questionIndexText.textContent = `السؤال الـ ${currentStep} من 7`;
  } else {
    questionIndexText.textContent = `Question ${currentStep} of 7`;
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    showStep(currentStep);
    saveStateToSession();
  }
}

function handleNextStep() {
  if (currentStep < 7) {
    currentStep++;
    showStep(currentStep);
    saveStateToSession();
  } else {
    // Validate budget before submission
    if (validateBudget()) {
      fetchRecommendations();
    }
  }
}

// Budget Validations
function validateBudget() {
  const budget = parseFloat(budgetInput.value);
  const isAr = currentLang === 'ar';
  if (isNaN(budget) || budget < 5000) {
    budgetErrorText.textContent = isAr 
      ? "الميزانية دي قليلة أوي. بننصح بـ 5000 جنيه كحد أدنى عشان تلاقيلك موبايل جديد زيرو." 
      : "Budget too low. We recommend a minimum of 5,000 EGP for brand-new smartphone recommendations.";
    budgetError.style.display = 'flex';
    budgetInput.classList.add('input-error');
    return false;
  }
  clearBudgetError();
  return true;
}

function clearBudgetError() {
  budgetError.style.display = 'none';
  budgetInput.classList.remove('input-error');
}

// Request Location Helper
function getUserLocation() {
  const isAr = currentLang === 'ar';
  locatorError.style.display = 'none';
  locatorLoading.style.display = 'block';

  if (!navigator.geolocation) {
    locatorLoading.style.display = 'none';
    showLocatorError(isAr ? "تحديد الموقع بالـ GPS مش مدعوم في متصفحك." : "Geolocation is not supported by your browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      locationCoords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };
      locatorLoading.style.display = 'none';
      // Re-trigger calculation with coords
      fetchRecommendations(true);
    },
    (err) => {
      locatorLoading.style.display = 'none';
      let msg = isAr ? "معرفناش نحدد مكانك. اختار المحافظة بنفسك لو سمحت." : "Location access denied. Please select your region manually.";
      if (err.code === err.PERMISSION_DENIED) {
        msg = isAr ? "إذن الوصول للموقع اترفض. اختار المحافظة بنفسك." : "Location permission denied. Please select your region manually.";
      }
      showLocatorError(msg);
    },
    { timeout: 8000 }
  );
}

function showLocatorError(msg) {
  locatorErrorText.textContent = msg;
  locatorError.style.display = 'flex';
}

function handleManualRegionSelect() {
  // Clear coordinates to enforce regional fallback sorting
  locationCoords = null;
  fetchRecommendations(true); // silent fetch updates locator listing
}

// Loading status transitions logic
function showLoadingScreen(show) {
  if (show) {
    questionnaireScreen.style.display = 'none';
    loadingScreen.style.display = 'flex';
    
    // Cycle text animations
    const detailText = document.getElementById('loading-detail-text');
    const loadingStatus = document.getElementById('loading-status');
    const loadProgress = document.getElementById('loading-progress');
    const isAr = currentLang === 'ar';

    const phases = [
      { text: isAr ? "بنشوف اختياراتك وبنجمعها..." : "Assembling preferences...", progress: 20 },
      { text: isAr ? "بنحلل الأسعار وبندور في السوق المصري دلوقتي..." : "Searching Egyptian mobile catalogues...", progress: 45 },
      { text: isAr ? "بنستبعد الموبايلات المستعملة والقديمة..." : "Filtering out used & refurbished models...", progress: 70 },
      { text: isAr ? "بندور على أقرب فروع للماركات وبنجهزلك النتيجة..." : "Locating nearest brand stores...", progress: 95 }
    ];

    let currentPhase = 0;
    const interval = setInterval(() => {
      if (currentPhase < phases.length) {
        detailText.textContent = phases[currentPhase].text;
        loadProgress.style.width = `${phases[currentPhase].progress}%`;
        currentPhase++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    // Save interval ID to clear it later if fetch finishes early
    loadingScreen.dataset.intervalId = interval;

  } else {
    // Clear animation interval
    const intervalId = loadingScreen.dataset.intervalId;
    if (intervalId) clearInterval(intervalId);
    loadingScreen.style.display = 'none';
  }
}

// Fetch recommendations from server
async function fetchRecommendations(silentUpdate = false) {
  if (!silentUpdate) {
    showLoadingScreen(true);
  }

  const payload = {
    useCase: document.querySelector('input[name="useCase"]:checked').value,
    customUseCase: useCaseCustomInput.value,
    color: document.querySelector('input[name="color"]:checked').value,
    customColor: colorCustomInput.value,
    priority: document.querySelector('input[name="priority"]:checked').value,
    ecosystem: document.querySelector('input[name="ecosystem"]:checked').value,
    dislikedBrands: Array.from(document.querySelectorAll('input[name="dislikedBrands"]:checked')).map(cb => cb.value),
    paymentMethod: document.querySelector('input[name="paymentMethod"]:checked').value,
    installmentTerm: parseInt(installmentTermSelect.value),
    budget: parseFloat(budgetInput.value),
    latitude: locationCoords ? locationCoords.latitude : null,
    longitude: locationCoords ? locationCoords.longitude : null,
    boycottMode: boycottMode
  };

  // If silent update, use region dropdown as fallback
  if (silentUpdate && !locationCoords && regionSelect.value) {
    // We send coordinates as null, server uses regionSelect for display. We can filter store UI client side too!
  }

  try {
    const response = await fetch(`${API_BASE}/api/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    lastRecommendationData = data;
    renderResults(data);
    
    if (!silentUpdate) {
      showLoadingScreen(false);
      resultsScreen.style.display = 'block';
    }

    saveStateToSession();
  } catch (error) {
    showLoadingScreen(false);
    reportErrorToServer("Recommendation API Fetch Failed", error.stack, payload);
    alert(currentLang === 'ar' 
      ? "معلش، حصل مشكلة في الاتصال بالسيرفر. جرب تاني لو سمحت." 
      : "Sorry, a connection error occurred with the server. Please try again.");
  }
}

// Render Results on UI
function renderResults(data) {
  const isAr = currentLang === 'ar';
  const rec = data.recommendation;
  
  if (!rec) {
    // If absolutely no phones match (e.g. database empty)
    alert(isAr ? "ملقناش أي موبايل مناسب لتفضيلاتك." : "No matching recommendations found.");
    return;
  }

  // Render Top Pick
  resModelName.textContent = isAr ? rec.modelAr : rec.modelEn;
  resBrandName.textContent = isAr ? `الماركة: ${rec.brand}` : `Brand: ${rec.brand}`;
  resBrandLogo.textContent = rec.brand.charAt(0);

  // Price formatting
  const formattedPrice = Number(rec.basePriceEgp).toLocaleString() + (isAr ? " جنيه" : " EGP");
  resPriceCash.textContent = formattedPrice;
  
  // Show dynamic live price source text
  if (rec.isLivePrice) {
    resPriceType.textContent = isAr ? "سعر سوق مباشر ومحدث دلوقتي" : "Live updated market price";
    resPriceType.style.color = "var(--success)";
  } else {
    resPriceType.textContent = isAr ? "السعر الاسترشادي المعتاد" : "Reference price list";
    resPriceType.style.color = "var(--text-secondary)";
  }

  // Installment Details
  if (data.paymentMethod === 'installments' && rec.installment) {
    resInstallmentDetails.style.display = 'block';
    resInstVal.textContent = Number(rec.installment.monthlyEgp).toLocaleString() + (isAr ? " جنيه" : " EGP");
    
    if (isAr) {
      resInstTerm.textContent = "كل شهر";
      resInstTotal.textContent = `إجمالي المبلغ التقريبي: ${Number(rec.installment.estimatedTotal).toLocaleString()} جنيه على ${rec.installment.termMonths} شهر`;
    } else {
      resInstTerm.textContent = "month";
      resInstTotal.textContent = `Est. Total: ${Number(rec.installment.estimatedTotal).toLocaleString()} EGP over ${rec.installment.termMonths} Months`;
    }
  } else {
    resInstallmentDetails.style.display = 'none';
  }

  // Specifications
  const specs = isAr ? rec.specsAr : rec.specsEn;
  specScreen.textContent = specs.screen;
  specCpu.textContent = specs.cpu;
  specCamera.textContent = specs.camera;
  specBattery.textContent = specs.battery;
  specStorage.textContent = specs.storage;

  // Match reasons list
  resMatchReasons.innerHTML = '';
  const reasons = isAr ? rec.matchReasonsAr : rec.matchReasonsEn;
  reasons.forEach(r => {
    const li = document.createElement('li');
    li.textContent = r;
    resMatchReasons.appendChild(li);
  });

  // Setup e-commerce search query strings
  const searchName = rec.modelEn;
  searchAmazonBtn.href = `https://www.amazon.eg/s?k=${encodeURIComponent('new ' + searchName)}`;
  searchRayaBtn.href = `https://www.rayashop.com/ar/search?q=${encodeURIComponent(searchName)}`;
  
  if (boycottMode) {
    searchAmazonBtn.style.display = 'none';
  } else {
    searchAmazonBtn.style.display = 'inline-flex';
  }
  
  const googleQuery = isAr 
    ? `سعر ومواصفات موبايل ${rec.modelAr} جديد في مصر` 
    : `price and specifications of new ${searchName} in egypt`;
  searchGoogleBtn.href = `https://www.google.com.eg/search?q=${encodeURIComponent(googleQuery)}`;

  // Render Alternatives List
  alternativesList.innerHTML = '';
  if (data.alternatives && data.alternatives.length > 0) {
    data.alternatives.forEach(alt => {
      const altCard = document.createElement('div');
      altCard.className = 'alt-card';

      const altName = isAr ? alt.modelAr : alt.modelEn;
      const altPriceVal = Number(alt.basePriceEgp).toLocaleString() + (isAr ? " جنيه" : " EGP");
      
      let installmentLine = '';
      if (data.paymentMethod === 'installments' && alt.installment) {
        const instPrice = Number(alt.installment.monthlyEgp).toLocaleString() + (isAr ? " جنيه" : " EGP");
        installmentLine = `<div style="font-size:0.8rem; font-weight:700; color:var(--accent); margin-top:0.25rem;">
          ${isAr ? `تقسيط: ${instPrice} في الشهر` : `Installment: ${instPrice}/mo`}
        </div>`;
      }

      const altSpecs = isAr ? alt.specsAr : alt.specsEn;

      altCard.innerHTML = `
        <div class="alt-card-header">
          <div>
            <div class="alt-title">${altName}</div>
            <div style="font-size:0.8rem; color:var(--text-secondary); font-weight:600;">${alt.brand}</div>
          </div>
          <div class="alt-price-block">
            <div class="alt-price">${altPriceVal}</div>
            ${installmentLine}
          </div>
        </div>
        <div class="alt-specs">
          <div class="alt-spec-line"><span>📱</span> <span>${altSpecs.screen}</span></div>
          <div class="alt-spec-line"><span>⚙️</span> <span>${altSpecs.cpu}</span></div>
          <div class="alt-spec-line"><span>📷</span> <span>${altSpecs.camera}</span></div>
        </div>
      `;
      alternativesList.appendChild(altCard);
    });
  } else {
    const noAltText = isAr ? "لا توجد هواتف بديلة متوفرة." : "No alternative models found.";
    alternativesList.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:var(--text-secondary);">${noAltText}</p>`;
  }

  // Render Store Locator branches
  renderStores(data.nearestStores, data.isGeolocated);
}

// Render Stores
function renderStores(stores, isGeolocated) {
  storesList.innerHTML = '';
  const isAr = currentLang === 'ar';
  
  // Filter stores client-side if a manual region select is active
  const selectedRegion = regionSelect.value;
  let filteredStores = stores;
  if (!isGeolocated && selectedRegion) {
    filteredStores = stores.filter(s => s.regionEn === selectedRegion);
  }

  if (filteredStores.length === 0) {
    const noStoresText = isAr ? "لم يتم العثور على فروع لهذه الماركة في المنطقة المحددة." : "No branches found for this brand in the selected region.";
    storesList.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:var(--text-secondary);">${noStoresText}</p>`;
    return;
  }

  filteredStores.forEach(store => {
    const sName = isAr ? store.nameAr : store.nameEn;
    const sAddress = isAr ? store.addressAr : store.addressEn;
    const storeItem = document.createElement('div');
    storeItem.className = 'store-item';

    let distanceBadge = '';
    if (isGeolocated && store.distanceKm !== undefined) {
      distanceBadge = `<span class="store-distance-badge">${store.distanceKm} ${isAr ? 'كم' : 'km'}</span>`;
    }

    storeItem.innerHTML = `
      ${distanceBadge}
      <div class="store-name">${sName}</div>
      <div class="store-address">${sAddress}</div>
      <div style="font-size: 0.8rem; color: var(--accent); font-weight: 600; margin-top: 0.25rem;">
        ${isAr ? `عنده: ${store.brand === 'All' ? 'كل الماركات' : store.brand}` : `Carries: ${store.brand === 'All' ? 'All Brands' : store.brand}`}
      </div>
    `;
    storesList.appendChild(storeItem);
  });
}

// Start Over / Reset State
function startOver() {
  lastRecommendationData = null;
  sessionStorage.removeItem('mobilePickerState');
  currentStep = 1;
  locationCoords = null;
  regionSelect.value = "";
  clearBudgetError();
  
  // Reset checkboxes
  document.querySelectorAll('input[name="dislikedBrands"]').forEach(cb => cb.checked = false);
  
  // Reset other values
  useCaseCustomInput.value = "";
  colorCustomInput.value = "";
  installmentTermSelect.value = "12";
  budgetInput.value = "15000";
  budgetSlider.value = "15000";

  // Hide conditional sliders
  useCaseCustomContainer.style.display = 'none';
  colorCustomContainer.style.display = 'none';
  installmentTermContainer.style.display = 'none';

  // Toggle screens
  resultsScreen.style.display = 'none';
  questionnaireScreen.style.display = 'none';
  welcomeScreen.style.display = 'flex';
}
