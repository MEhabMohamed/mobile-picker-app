const axios = require('axios');
const cheerio = require('cheerio');

async function fetchLivePrices(searchQuery, phones) {
  const query = encodeURIComponent(`${String(searchQuery).slice(0, 120)} site:mobizil.com OR site:rayashop.com`);
  const url = `https://html.duckduckgo.com/html/?q=${query}`;

  try {
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      timeout: 5000,
    });
    const $ = cheerio.load(response.data);
    const updates = {};

    $('.result__body').each((_i, elem) => {
      const fullText = `${$(elem).find('.result__title').text().trim()} ${$(elem).find('.result__snippet').text().trim()}`.toLowerCase();
      if (['مستعمل', 'كسر زيرو', 'استعمال', 'used', 'refurbished', 'بدون علبة', 'بدون كرتونة'].some((w) => fullText.includes(w))) return;

      const priceRegex = /(\d{1,3}(?:,\d{3})+|\d{4,6})\s*(?:جنيه|EGP|egp)/g;
      let match;
      while ((match = priceRegex.exec(fullText)) !== null) {
        const value = parseInt(match[1].replace(/,/g, ''), 10);
        if (value >= 5000 && value <= 150000) {
          phones.forEach((p) => {
            const keywords = p.modelEn.toLowerCase().split(' ').filter((k) => k.length > 2 && !['samsung', 'xiaomi', 'iphone', 'galaxy'].includes(k));
            if (keywords.length === 0) keywords.push(p.id.split('-').pop());
            if (keywords.every((kw) => fullText.includes(kw)) && (!updates[p.id] || updates[p.id] > value)) {
              updates[p.id] = value;
            }
          });
        }
      }
    });
    return { updates, status: 'success' };
  } catch (error) {
    return { updates: {}, status: 'fallback', error: error.message };
  }
}

module.exports = { fetchLivePrices };

