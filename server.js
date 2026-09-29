const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');
const { phones } = require('./phones');

const app = express();
const PORT = process.env.PORT || 8080;
const LOG_FILE = path.join(__dirname, 'app.log');

// Setup logging helper
function writeLog(level, category, message, stack = '') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] [${category}] ${message}${stack ? '\nStack: ' + stack : ''}\n----------------------------------------\n`;
  fs.appendFile(LOG_FILE, logMessage, (err) => {
    if (err) {
      console.error("Failed to write to log file:", err);
    }
  });
}

// Global Exception Catching
process.on('uncaughtException', (err) => {
  writeLog('FATAL', 'SERVER_UNCAUGHT', err.message, err.stack);
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
  writeLog('FATAL', 'SERVER_UNHANDLED_REJECTION', `Reason: ${reason}`, reason?.stack || '');
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Store Database (Egypt Retailers)
const stores = [
  // Tradeline (Apple specialized)
  { nameEn: "Tradeline - City Stars", nameAr: "تريدلاين - سيتي ستارز", brand: "Apple", lat: 30.0732, lon: 31.3465, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "City Stars Mall, Heliopolis", addressAr: "مول سيتي ستارز، مصر الجديدة" },
  { nameEn: "Tradeline - Cairo Festival City", nameAr: "تريدلاين - كايرو فيستيفال", brand: "Apple", lat: 30.0305, lon: 31.4062, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "CFC Mall, New Cairo", addressAr: "كايرو فيستيفال سيتي مول، التجمع الخامس" },
  { nameEn: "Tradeline - Mall of Arabia", nameAr: "تريدلاين - مول العرب", brand: "Apple", lat: 30.0075, lon: 30.9734, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Mall of Arabia, 6th of October", addressAr: "مول العرب، 6 أكتوبر" },
  { nameEn: "Tradeline - San Stefano", nameAr: "تريدلاين - سان ستيفانو", brand: "Apple", lat: 31.2464, lon: 29.9624, regionEn: "Alexandria", regionAr: "الإسكندرية", addressEn: "San Stefano Mall, Alexandria", addressAr: "مول سان ستيفانو، الإسكندرية" },

  // Samsung Experience Store
  { nameEn: "Samsung Store - City Stars", nameAr: "سامسونج - سيتي ستارز", brand: "Samsung", lat: 30.0730, lon: 31.3460, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "City Stars Mall, Heliopolis", addressAr: "مول سيتي ستارز، مصر الجديدة" },
  { nameEn: "Samsung Store - Mall of Egypt", nameAr: "سامسونج - مول مصر", brand: "Samsung", lat: 29.9723, lon: 31.0177, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Mall of Egypt, 6th of October", addressAr: "مول مصر، 6 أكتوبر" },
  { nameEn: "Samsung Store - Downtown Mall", nameAr: "سامسونج - داون تاون", brand: "Samsung", lat: 30.0270, lon: 31.3980, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Downtown Mall, New Cairo", addressAr: "داون تاون مول، التجمع الخامس" },
  { nameEn: "Samsung Store - San Stefano", nameAr: "سامسونج - سان ستيفانو", brand: "Samsung", lat: 31.2460, lon: 29.9620, regionEn: "Alexandria", regionAr: "الإسكندرية", addressEn: "San Stefano Mall, Alexandria", addressAr: "مول سان ستيفانو، الإسكندرية" },

  // Xiaomi Store
  { nameEn: "Mi Store - City Stars", nameAr: "شاومي ستور - سيتي ستارز", brand: "Xiaomi", lat: 30.0734, lon: 31.3470, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "City Stars Mall, Heliopolis", addressAr: "مول سيتي ستارز، مصر الجديدة" },
  { nameEn: "Mi Store - Mall of Arabia", nameAr: "شاومي ستور - مول العرب", brand: "Xiaomi", lat: 30.0078, lon: 30.9740, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Mall of Arabia, 6th of October", addressAr: "مول العرب، 6 أكتوبر" },
  { nameEn: "Mi Store - Mohandessin", nameAr: "شاومي ستور - المهندسين", brand: "Xiaomi", lat: 30.0560, lon: 31.2010, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Gamaat El Dowal St, Mohandessin", addressAr: "شارع جامعة الدول العربية، المهندسين" },

  // B.TECH (Multi-brand)
  { nameEn: "B.TECH - Korba", nameAr: "بي تك - الكوربة", brand: "All", lat: 30.0906, lon: 31.3283, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Korba, Heliopolis", addressAr: "الكوربة، مصر الجديدة" },
  { nameEn: "B.TECH - Maadi", nameAr: "بي تك - المعادي", brand: "All", lat: 29.9822, lon: 31.2991, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Maadi City Centre", addressAr: "سيتي سنتر المعادي" },
  { nameEn: "B.TECH - Tahrir", nameAr: "بي تك - التحرير", brand: "All", lat: 30.0444, lon: 31.2357, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Tahrir Square, Downtown", addressAr: "ميدان التحرير، وسط البلد" },
  { nameEn: "B.TECH - San Stefano", nameAr: "بي تك - سان ستيفانو", brand: "All", lat: 31.2466, lon: 29.9626, regionEn: "Alexandria", regionAr: "الإسكندرية", addressEn: "San Stefano Mall, Alexandria", addressAr: "مول سان ستيفانو، الإسكندرية" },
  { nameEn: "B.TECH - Mansoura", nameAr: "بي تك - المنصورة", brand: "All", lat: 31.0414, lon: 31.3785, regionEn: "Dakahlia", regionAr: "الدقهلية", addressEn: "El-Gesh St, Mansoura", addressAr: "شارع الجيش، المنصورة" },

  // Raya Shop (Multi-brand)
  { nameEn: "Raya Shop - Mohandessin", nameAr: "راية شوب - المهندسين", brand: "All", lat: 30.0570, lon: 31.2020, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Batal Ahmed Abdel Aziz St, Mohandessin", addressAr: "شارع البطل أحمد عبد العزيز، المهندسين" },
  { nameEn: "Raya Shop - New Cairo", nameAr: "راية شوب - التجمع الخامس", brand: "All", lat: 30.0275, lon: 31.3995, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Downtown Mall, New Cairo", addressAr: "داون تاون مول، التجمع الخامس" },
  { nameEn: "Raya Shop - Green Plaza", nameAr: "راية شوب - جرين بلازا", brand: "All", lat: 31.2066, lon: 29.9602, regionEn: "Alexandria", regionAr: "الإسكندرية", addressEn: "Green Plaza Mall, Smouha", addressAr: "مول جرين بلازا، سموحة" },
  { nameEn: "Raya Shop - Tanta", nameAr: "راية شوب - طنطا", brand: "All", lat: 30.7885, lon: 31.0004, regionEn: "Gharbia", regionAr: "الغربية", addressEn: "El-Bahr St, Tanta", addressAr: "شارع البحر، طنطا" },

  // Dream 2000 (Multi-brand)
  { nameEn: "Dream 2000 - Tahrir", nameAr: "دريم 2000 - التحرير", brand: "All", lat: 30.0440, lon: 31.2360, regionEn: "Cairo", regionAr: "القاهرة", addressEn: "Tahrir, Downtown", addressAr: "التحرير، وسط البلد" },
  { nameEn: "Dream 2000 - Mohandessin", nameAr: "دريم 2000 - المهندسين", brand: "All", lat: 30.0562, lon: 31.2018, regionEn: "Giza", regionAr: "الجيزة", addressEn: "Ahmed Orabi St, Mohandessin", addressAr: "شارع أحمد عرابي، المهندسين" },
  { nameEn: "Dream 2000 - Mansoura", nameAr: "دريم 2000 - المنصورة", brand: "All", lat: 31.0420, lon: 31.3790, regionEn: "Dakahlia", regionAr: "الدقهلية", addressEn: "El-Mashaia St, Mansoura", addressAr: "شارع المشاية السفلية، المنصورة" }
];

// Haversine Distance Formula
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Live Search Scraper (DuckDuckGo HTML query against mobizil/raya to analyze current prices in EGP)
async function fetchLivePrices(searchQuery) {
  const query = encodeURIComponent(`${searchQuery} site:mobizil.com OR site:rayashop.com`);
  const url = `https://html.duckduckgo.com/html/?q=${query}`;
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  };

  try {
    const response = await axios.get(url, { headers, timeout: 5000 });
    const $ = cheerio.load(response.data);
    const updates = {};

    $('.result__body').each((i, elem) => {
      const title = $(elem).find('.result__title').text().trim();
      const snippet = $(elem).find('.result__snippet').text().trim();
      const fullText = (title + " " + snippet).toLowerCase();

      // Check if it is a used device listing
      const isUsed = fullText.includes('مستعمل') || 
                     fullText.includes('كسر زيرو') || 
                     fullText.includes('استعمال') || 
                     fullText.includes('used') || 
                     fullText.includes('refurbished') || 
                     fullText.includes('بدون علبة') || 
                     fullText.includes('بدون كرتونة');

      if (isUsed) return; // Skip used listings

      // Regex matching for EGP prices, e.g. "15,500 EGP" or "15499 جنيه" or "15000 EGP"
      const priceRegex = /(\d{1,3}(?:,\d{3})+|\d{4,6})\s*(?:جنيه|EGP|egp)/g;
      let match;
      while ((match = priceRegex.exec(fullText)) !== null) {
        const value = parseInt(match[1].replace(/,/g, ''));
        if (value >= 5000 && value <= 150000) {
          // Identify which phone matches the snippet
          phones.forEach(p => {
            // Check if model name keywords are present
            const keywords = p.modelEn.toLowerCase().split(' ').filter(k => k.length > 2 && k !== 'samsung' && k !== 'xiaomi' && k !== 'iphone' && k !== 'galaxy');
            if (keywords.length === 0) keywords.push(p.id.split('-').pop());
            
            const matchAll = keywords.every(kw => fullText.includes(kw));
            if (matchAll) {
              // Store the lowest valid new phone price found
              if (!updates[p.id] || updates[p.id] > value) {
                updates[p.id] = value;
              }
            }
          });
        }
      }
    });

    return { updates, status: 'success' };
  } catch (error) {
    writeLog('WARN', 'SCRAPER', `Live scraper error: ${error.message}`);
    return { updates: {}, status: 'fallback', error: error.message };
  }
}

// Endpoint: Logging client errors
app.post('/api/log', (req, res) => {
  const { level = 'ERROR', message, stack = '', details = '' } = req.body;
  writeLog(level, 'CLIENT', `${message} - Details: ${JSON.stringify(details)}`, stack);
  res.json({ status: 'ok' });
});

// Endpoint: Recommendations Engine
app.post('/api/recommend', async (req, res) => {
  try {
    const {
      useCase,             // photography, gaming, work, personal, other
      customUseCase = "",  // if other
      color,               // black, white, gold, etc.
      customColor = "",    // if other
      priority,            // battery, performance
      ecosystem,           // security, sharing
      dislikedBrands = [], // array of excluded brand names
      paymentMethod,       // cash, installments
      installmentTerm = 12,// months (default 12)
      budget,              // number in EGP
      latitude = null,     // user latitude
      longitude = null,    // user longitude
      boycottMode = false  // boycott mode flag
    } = req.body;

    // Validate budget
    const budgetVal = parseFloat(budget);
    if (isNaN(budgetVal) || budgetVal < 5000) {
      return res.status(400).json({ 
        errorEn: "Invalid budget. Minimum budget is 5,000 EGP for new mobile recommendations.",
        errorAr: "الميزانية دي قليلة أوي. بننصح بـ 5000 جنيه كحد أدنى عشان تلاقيلك موبايل جديد زيرو."
      });
    }

    // Step 1: Live Web Analysis to update pricing
    let liveStatus = 'fallback';
    let searchQuery = `${useCase === 'other' ? customUseCase : useCase} mobile egypt price`;
    const scrapResult = await fetchLivePrices(searchQuery);
    
    // Clone original phones and merge web scraping updates
    const activePhones = phones.map(p => {
      const cloned = { ...p };
      if (scrapResult.updates[p.id]) {
        cloned.basePriceEgp = scrapResult.updates[p.id];
        cloned.isLivePrice = true;
      }
      return cloned;
    });
    if (scrapResult.status === 'success') {
      liveStatus = 'success';
    }

    // Step 2: Filter out disliked brands
    // Disliked list checks brand strings exactly. Normalize brand tags.
    const normalizedDislikes = dislikedBrands.map(b => b.toLowerCase().trim());
    if (boycottMode) {
      if (!normalizedDislikes.includes('apple')) {
        normalizedDislikes.push('apple');
      }
    }
    
    let filteredPhones = activePhones.filter(phone => {
      // If phone brand or parent brand is disliked, filter it out
      const isDisliked = normalizedDislikes.includes(phone.brand.toLowerCase());
      // Handle special Poco case (Poco belongs to Xiaomi ecosystem)
      const isPocoXiaomiDisliked = phone.brand.toLowerCase() === 'xiaomi' && normalizedDislikes.includes('xiaomi');
      return !isDisliked && !isPocoXiaomiDisliked;
    });

    // Handle edgecase: if user disliked ALL brands in our system
    // fallback to ignore dislike filters rather than showing empty list
    if (filteredPhones.length === 0) {
      filteredPhones = activePhones;
    }

    // Step 2.5: Apply strict budget filter
    let finalPhones = filteredPhones.filter(phone => phone.basePriceEgp <= budgetVal);

    // Fallback to all filtered phones if no phone matches the budget
    if (finalPhones.length === 0) {
      finalPhones = filteredPhones;
    }

    // Step 3: Scoring Algorithm
    const scoredList = finalPhones.map(phone => {
      let score = 0;
      const matchReasonsEn = [];
      const matchReasonsAr = [];

      // Budget Fit Check
      // A perfect fit is within budget. If it exceeds the budget, it receives a penalty based on distance.
      if (phone.basePriceEgp <= budgetVal) {
        score += 30;
        matchReasonsEn.push("Fits within your budget.");
        matchReasonsAr.push("سعره مناسب لميزانيتك المحددة.");
      } else {
        const diffPercent = (phone.basePriceEgp - budgetVal) / budgetVal;
        if (diffPercent <= 0.1) {
          score += 15; // Slightly out of budget (+10% buffer)
          matchReasonsEn.push("Slightly exceeds budget (within 10% buffer).");
          matchReasonsAr.push("أزيد من ميزانيتك بحاجة بسيطة (في حدود 10%).");
        } else if (diffPercent <= 0.25) {
          score += 5; // Out of budget but within 25% buffer
          matchReasonsEn.push("Exceeds budget (within 25% buffer).");
          matchReasonsAr.push("أعلى من ميزانيتك شوية (في حدود 25%).");
        } else {
          score -= 20; // Heavy penalty for being far out of budget
          matchReasonsEn.push("Exceeds budget significantly.");
          matchReasonsAr.push("أغلى من ميزانيتك بكتير.");
        }
      }

      // Use Case Matching
      const userUseCase = (useCase === 'other' ? (customUseCase || '') : (useCase || '')).toLowerCase();
      const hasDirectUseCase = Boolean(useCase && phone.useCases.includes(useCase));
      const containsKeywords = phone.useCases.some(uc => userUseCase.includes(uc)) || 
                               (useCase === 'work' && phone.useCases.includes('work')) || 
                               (useCase === 'personal' && phone.useCases.includes('personal'));

      if (hasDirectUseCase) {
        score += 25;
        matchReasonsEn.push(`Optimized for ${useCase} usage.`);
        matchReasonsAr.push(`ممتاز ومناسب أوي لـ ${useCase === 'photography' ? 'التصوير والفوتوغرافيا' : useCase === 'gaming' ? 'الألعاب والجيمنج' : useCase === 'work' ? 'الشغل والبيزنس' : 'الاستخدام اليومي العادي'}.`);
      } else if (containsKeywords) {
        score += 15;
        matchReasonsEn.push("Supports your core usage requirements.");
        matchReasonsAr.push("هيسد معاك في استخدامك الأساسي بشكل كويس.");
      }

      // Color Preference Matching
      const targetColor = (color === 'other' ? (customColor || '') : (color || '')).toLowerCase();
      const hasColor = Boolean(targetColor && phone.colors.includes(targetColor));
      if (hasColor) {
        score += 15;
        matchReasonsEn.push(`Available in your preferred color (${color}).`);
        matchReasonsAr.push(`موجود باللون اللي بتحبه (${color === 'black' ? 'الأسود' : color === 'white' ? 'الأبيض' : color === 'gold' ? 'الذهبي' : color === 'blue' ? 'الأزرق' : color === 'green' ? 'الأخضر' : color}).`);
      }

      // Priority Match (Battery vs Performance)
      if (phone.priority === priority) {
        score += 15;
        if (priority === 'battery') {
          matchReasonsEn.push("High capacity battery focusing on long usage hours.");
          matchReasonsAr.push("بطارية كبيرة هتقعد معاك اليوم كله مستريح.");
        } else {
          matchReasonsEn.push("High performance processor optimized for speed.");
          matchReasonsAr.push("معالج قوي وسريع للألعاب والشغل التقيل من غير تهنيج.");
        }
      }

      // Ecosystem / Security Preference
      if (phone.security === ecosystem) {
        score += 15;
        if (ecosystem === 'security') {
          matchReasonsEn.push("Enhanced security features & long term official software updates.");
          matchReasonsAr.push("حماية عالية وتحديثات نظام هتنزل للموبايل لسنين قدام.");
        } else {
          matchReasonsEn.push("Flexible sharing options, expandable storage, or custom customizability.");
          matchReasonsAr.push("سهولة في نقل الملفات وبتقدر تركب كارت ميموري وتعدل على نظامك براحتك.");
        }
      }

      return {
        ...phone,
        score,
        matchReasonsEn,
        matchReasonsAr
      };
    });

    // Sort: nearest to budget first. If distances to budget are tied, sort by highest score.
    scoredList.sort((a, b) => {
      const distA = Math.abs(a.basePriceEgp - budgetVal);
      const distB = Math.abs(b.basePriceEgp - budgetVal);
      if (distA !== distB) return distA - distB;
      return b.score - a.score;
    });

    // Top recommended choices: nearest to budget as primary, and the others as alternatives
    const primaryRecommendation = scoredList[0];
    if (primaryRecommendation) {
      // Highlight that it is the nearest match to the budget
      const budgetIndexEn = primaryRecommendation.matchReasonsEn.indexOf("Fits within your budget.");
      if (budgetIndexEn !== -1) {
        primaryRecommendation.matchReasonsEn[budgetIndexEn] = "Closest match to your specified budget.";
      } else {
        primaryRecommendation.matchReasonsEn.unshift("Closest match to your specified budget.");
      }

      const budgetIndexAr = primaryRecommendation.matchReasonsAr.indexOf("سعره مناسب لميزانيتك المحددة.");
      if (budgetIndexAr !== -1) {
        primaryRecommendation.matchReasonsAr[budgetIndexAr] = "أقرب ترشيح لميزانيتك المحددة.";
      } else {
        primaryRecommendation.matchReasonsAr.unshift("أقرب ترشيح لميزانيتك المحددة.");
      }
    }
    const alternatives = scoredList.slice(1); // return all other suggestions

    // Calculate Installments if applicable
    const applyInstallmentCalculations = (phoneItem) => {
      if (!phoneItem) return null;
      
      const cashPrice = phoneItem.basePriceEgp;
      // Monthly interest flat rate (e.g. 1.5% per month flat, standard in Egypt like ValU)
      const monthlyRate = 0.015;
      const totalAmount = cashPrice * (1 + (monthlyRate * installmentTerm));
      const monthlyInstallment = Math.round(totalAmount / installmentTerm);

      return {
        ...phoneItem,
        installment: {
          termMonths: installmentTerm,
          monthlyEgp: monthlyInstallment,
          estimatedTotal: Math.round(totalAmount),
          provider: "ValU / Aman / Forsa fallback estimates"
        }
      };
    };

    const finalPrimary = paymentMethod === 'installments' 
      ? applyInstallmentCalculations(primaryRecommendation) 
      : primaryRecommendation;

    const finalAlternatives = paymentMethod === 'installments'
      ? alternatives.map(applyInstallmentCalculations)
      : alternatives;

    // Step 4: Geolocation - Find nearest stores selling the primary recommended brand
    const recommendedBrand = finalPrimary ? finalPrimary.brand : "All";
    
    // Filter stores that support the brand OR sell "All" brands
    let brandStores = stores.filter(store => 
      store.brand.toLowerCase() === recommendedBrand.toLowerCase() || 
      store.brand.toLowerCase() === 'all'
    );

    if (boycottMode) {
      brandStores = brandStores.filter(store => 
        !store.nameEn.toLowerCase().includes('tradeline') &&
        store.brand.toLowerCase() !== 'apple'
      );
    }

    let nearestStores = [];
    let isGeolocated = false;

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);

    if (!isNaN(userLat) && !isNaN(userLon)) {
      isGeolocated = true;
      // Calculate distances
      const calculatedDistances = brandStores.map(store => {
        const distance = getDistanceKm(userLat, userLon, store.lat, store.lon);
        return {
          ...store,
          distanceKm: parseFloat(distance.toFixed(1))
        };
      });
      // Sort by closest distance
      calculatedDistances.sort((a, b) => a.distanceKm - b.distanceKm);
      nearestStores = calculatedDistances.slice(0, 3); // Get 3 closest
    } else {
      // No coordinates, return stores grouped by region
      nearestStores = brandStores;
    }

    res.json({
      success: true,
      liveStatus,
      paymentMethod,
      recommendation: finalPrimary,
      alternatives: finalAlternatives,
      nearestStores,
      isGeolocated
    });

  } catch (err) {
    writeLog('ERROR', 'RECOMMEND_ENDPOINT', err.message, err.stack);
    res.status(500).json({
      errorEn: "An error occurred during mobile recommendation analysis. Standard fallbacks are active.",
      errorAr: "حصل مشكلة في السيرفر أثناء تحليل واختيار الموبايل. فعلنا النظام الاحتياطي."
    });
  }
});

// Centralized error log routing for server HTTP issues
app.use((req, res, next) => {
  res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
  writeLog('ERROR', 'HTTP_MIDDLEWARE', err.message, err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  writeLog('INFO', 'SERVER_INIT', `Server successfully started on port ${PORT}`);
});
