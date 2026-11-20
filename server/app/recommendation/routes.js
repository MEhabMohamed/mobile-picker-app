const { Router } = require('express');
const { phones } = require('../../../phones');
const { stores, getDistanceKm } = require('../../pkg/geo/haversine');
const { fetchLivePrices } = require('../../pkg/scraper/priceScraper');
const { writeLog, createRateLimiter } = require('../../lib/core');

const recommendationRouter = Router();
const logLimiter = createRateLimiter({ windowMs: 60_000, max: 20, message: 'Log rate limit exceeded.' });

recommendationRouter.post('/log', logLimiter, (req, res) => {
  const { level = 'ERROR', message = '', stack = '', details = '' } = req.body || {};
  writeLog(String(level).slice(0, 16), 'CLIENT', `${String(message).slice(0, 300)} - ${JSON.stringify(details).slice(0, 300)}`, String(stack).slice(0, 500));
  res.json({ status: 'ok' });
});

recommendationRouter.post('/recommend', async (req, res) => {
  try {
    const {
      useCase, customUseCase = '', color, customColor = '', priority, ecosystem,
      dislikedBrands = [], paymentMethod, installmentTerm = 12, budget,
      latitude = null, longitude = null, boycottMode = false,
    } = req.body || {};

    const budgetVal = parseFloat(budget);
    if (Number.isNaN(budgetVal) || budgetVal < 5000) {
      return res.status(400).json({
        errorEn: 'Invalid budget. Minimum budget is 5,000 EGP for new mobile recommendations.',
        errorAr: 'الميزانية دي قليلة أوي. بننصح بـ 5000 جنيه كحد أدنى عشان تلاقيلك موبايل جديد زيرو.',
      });
    }

    const searchQuery = `${useCase === 'other' ? customUseCase : useCase} mobile egypt price`;
    const scrapResult = await fetchLivePrices(searchQuery, phones);
    const activePhones = phones.map((p) => (scrapResult.updates[p.id] ? { ...p, basePriceEgp: scrapResult.updates[p.id], isLivePrice: true } : { ...p }));

    const normalizedDislikes = Array.isArray(dislikedBrands) ? dislikedBrands.map((b) => String(b).toLowerCase().trim()) : [];
    if (boycottMode && !normalizedDislikes.includes('apple')) normalizedDislikes.push('apple');

    let filteredPhones = activePhones.filter((phone) => !normalizedDislikes.includes(phone.brand.toLowerCase()));
    if (filteredPhones.length === 0) filteredPhones = activePhones;

    let finalPhones = filteredPhones.filter((phone) => phone.basePriceEgp <= budgetVal);
    if (finalPhones.length === 0) finalPhones = filteredPhones;

    const scoredList = finalPhones.map((phone) => {
      let score = 0;
      const matchReasonsEn = [];
      const matchReasonsAr = [];
      if (phone.basePriceEgp <= budgetVal) {
        score += 30;
        matchReasonsEn.push('Fits within your budget.');
        matchReasonsAr.push('سعره مناسب لميزانيتك المحددة.');
      } else {
        const diff = (phone.basePriceEgp - budgetVal) / budgetVal;
        score += diff <= 0.1 ? 15 : diff <= 0.25 ? 5 : -20;
      }
      if (useCase && phone.useCases.includes(useCase)) {
        score += 25;
        matchReasonsEn.push(`Optimized for ${useCase} usage.`);
        matchReasonsAr.push('ممتاز ومناسب لاستخدامك الأساسي.');
      }
      const targetColor = (color === 'other' ? customColor : color || '').toLowerCase();
      if (targetColor && phone.colors.includes(targetColor)) {
        score += 15;
        matchReasonsEn.push(`Available in your preferred color (${color}).`);
        matchReasonsAr.push(`موجود باللون اللي بتحبه (${color}).`);
      }
      if (phone.priority === priority) score += 15;
      if (phone.security === ecosystem) score += 15;
      return { ...phone, score, matchReasonsEn, matchReasonsAr };
    });

    scoredList.sort((a, b) => {
      const distDiff = Math.abs(a.basePriceEgp - budgetVal) - Math.abs(b.basePriceEgp - budgetVal);
      return distDiff !== 0 ? distDiff : b.score - a.score;
    });

    const term = Math.max(1, Math.min(60, parseInt(installmentTerm, 10) || 12));
    const withInstallment = (item) => {
      if (!item) return null;
      const total = item.basePriceEgp * (1 + 0.015 * term);
      return {
        ...item,
        installment: { termMonths: term, monthlyEgp: Math.round(total / term), estimatedTotal: Math.round(total), provider: 'ValU / Aman / Forsa fallback estimates' },
      };
    };

    const primary = paymentMethod === 'installments' ? withInstallment(scoredList[0]) : scoredList[0];
    const alternatives = paymentMethod === 'installments' ? scoredList.slice(1).map(withInstallment) : scoredList.slice(1);

    const recBrand = primary ? primary.brand.toLowerCase() : 'all';
    let brandStores = stores.filter((s) => s.brand.toLowerCase() === recBrand || s.brand.toLowerCase() === 'all');
    if (boycottMode) brandStores = brandStores.filter((s) => !s.nameEn.toLowerCase().includes('tradeline') && s.brand.toLowerCase() !== 'apple');

    const userLat = parseFloat(latitude);
    const userLon = parseFloat(longitude);
    let isGeolocated = false;
    let nearestStores = brandStores;
    if (!Number.isNaN(userLat) && !Number.isNaN(userLon)) {
      isGeolocated = true;
      nearestStores = brandStores
        .map((s) => ({ ...s, distanceKm: parseFloat(getDistanceKm(userLat, userLon, s.lat, s.lon).toFixed(1)) }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 3);
    }

    return res.json({
      success: true,
      liveStatus: scrapResult.status,
      paymentMethod,
      recommendation: primary,
      alternatives,
      nearestStores,
      isGeolocated,
    });
  } catch (err) {
    writeLog('ERROR', 'RECOMMEND_ENDPOINT', err.message, err.stack);
    return res.status(500).json({
      errorEn: 'An error occurred during mobile recommendation analysis.',
      errorAr: 'حصل مشكلة في السيرفر أثناء تحليل واختيار الموبايل.',
    });
  }
});

module.exports = { recommendationRouter };

