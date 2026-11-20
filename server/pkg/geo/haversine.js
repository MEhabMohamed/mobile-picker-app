const stores = [
  { nameEn: 'Tradeline - City Stars', nameAr: 'تريدلاين - سيتي ستارز', brand: 'Apple', lat: 30.0732, lon: 31.3465, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'City Stars Mall, Heliopolis', addressAr: 'مول سيتي ستارز، مصر الجديدة' },
  { nameEn: 'Tradeline - Cairo Festival City', nameAr: 'تريدلاين - كايرو فيستيفال', brand: 'Apple', lat: 30.0305, lon: 31.4062, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'CFC Mall, New Cairo', addressAr: 'كايرو فيستيفال سيتي مول، التجمع الخامس' },
  { nameEn: 'Tradeline - Mall of Arabia', nameAr: 'تريدلاين - مول العرب', brand: 'Apple', lat: 30.0075, lon: 30.9734, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Mall of Arabia, 6th of October', addressAr: 'مول العرب، 6 أكتوبر' },
  { nameEn: 'Tradeline - San Stefano', nameAr: 'تريدلاين - سان ستيفانو', brand: 'Apple', lat: 31.2464, lon: 29.9624, regionEn: 'Alexandria', regionAr: 'الإسكندرية', addressEn: 'San Stefano Mall, Alexandria', addressAr: 'مول سان ستيفانو، الإسكندرية' },
  { nameEn: 'Samsung Store - City Stars', nameAr: 'سامسونج - سيتي ستارز', brand: 'Samsung', lat: 30.073, lon: 31.346, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'City Stars Mall, Heliopolis', addressAr: 'مول سيتي ستارز، مصر الجديدة' },
  { nameEn: 'Samsung Store - Mall of Egypt', nameAr: 'سامسونج - مول مصر', brand: 'Samsung', lat: 29.9723, lon: 31.0177, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Mall of Egypt, 6th of October', addressAr: 'مول مصر، 6 أكتوبر' },
  { nameEn: 'Samsung Store - Downtown Mall', nameAr: 'سامسونج - داون تاون', brand: 'Samsung', lat: 30.027, lon: 31.398, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Downtown Mall, New Cairo', addressAr: 'داون تاون مول، التجمع الخامس' },
  { nameEn: 'Samsung Store - San Stefano', nameAr: 'سامسونج - سان ستيفانو', brand: 'Samsung', lat: 31.246, lon: 29.962, regionEn: 'Alexandria', regionAr: 'الإسكندرية', addressEn: 'San Stefano Mall, Alexandria', addressAr: 'مول سان ستيفانو، الإسكندرية' },
  { nameEn: 'Mi Store - City Stars', nameAr: 'شاومي ستور - سيتي ستارز', brand: 'Xiaomi', lat: 30.0734, lon: 31.347, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'City Stars Mall, Heliopolis', addressAr: 'مول سيتي ستارز، مصر الجديدة' },
  { nameEn: 'Mi Store - Mall of Arabia', nameAr: 'شاومي ستور - مول العرب', brand: 'Xiaomi', lat: 30.0078, lon: 30.974, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Mall of Arabia, 6th of October', addressAr: 'مول العرب، 6 أكتوبر' },
  { nameEn: 'Mi Store - Mohandessin', nameAr: 'شاومي ستور - المهندسين', brand: 'Xiaomi', lat: 30.056, lon: 31.201, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Gamaat El Dowal St, Mohandessin', addressAr: 'شارع جامعة الدول العربية، المهندسين' },
  { nameEn: 'B.TECH - Korba', nameAr: 'بي تك - الكوربة', brand: 'All', lat: 30.0906, lon: 31.3283, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Korba, Heliopolis', addressAr: 'الكوربة، مصر الجديدة' },
  { nameEn: 'B.TECH - Maadi', nameAr: 'بي تك - المعادي', brand: 'All', lat: 29.9822, lon: 31.2991, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Maadi City Centre', addressAr: 'سيتي سنتر المعادي' },
  { nameEn: 'B.TECH - Tahrir', nameAr: 'بي تك - التحرير', brand: 'All', lat: 30.0444, lon: 31.2357, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Tahrir Square, Downtown', addressAr: 'ميدان التحرير، وسط البلد' },
  { nameEn: 'B.TECH - San Stefano', nameAr: 'بي تك - سان ستيفانو', brand: 'All', lat: 31.2466, lon: 29.9626, regionEn: 'Alexandria', regionAr: 'الإسكندرية', addressEn: 'San Stefano Mall, Alexandria', addressAr: 'مول سان ستيفانو، الإسكندرية' },
  { nameEn: 'B.TECH - Mansoura', nameAr: 'بي تك - المنصورة', brand: 'All', lat: 31.0414, lon: 31.3785, regionEn: 'Dakahlia', regionAr: 'الدقهلية', addressEn: 'El-Gesh St, Mansoura', addressAr: 'شارع الجيش، المنصورة' },
  { nameEn: 'Raya Shop - Mohandessin', nameAr: 'راية شوب - المهندسين', brand: 'All', lat: 30.057, lon: 31.202, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Batal Ahmed Abdel Aziz St, Mohandessin', addressAr: 'شارع البطل أحمد عبد العزيز، المهندسين' },
  { nameEn: 'Raya Shop - New Cairo', nameAr: 'راية شوب - التجمع الخامس', brand: 'All', lat: 30.0275, lon: 31.3995, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Downtown Mall, New Cairo', addressAr: 'داون تاون مول، التجمع الخامس' },
  { nameEn: 'Raya Shop - Green Plaza', nameAr: 'راية شوب - جرين بلازا', brand: 'All', lat: 31.2066, lon: 29.9602, regionEn: 'Alexandria', regionAr: 'الإسكندرية', addressEn: 'Green Plaza Mall, Smouha', addressAr: 'مول جرين بلازا، سموحة' },
  { nameEn: 'Raya Shop - Tanta', nameAr: 'راية شوب - طنطا', brand: 'All', lat: 30.7885, lon: 31.0004, regionEn: 'Gharbia', regionAr: 'الغربية', addressEn: 'El-Bahr St, Tanta', addressAr: 'شارع البحر، طنطا' },
  { nameEn: 'Dream 2000 - Tahrir', nameAr: 'دريم 2000 - التحرير', brand: 'All', lat: 30.044, lon: 31.236, regionEn: 'Cairo', regionAr: 'القاهرة', addressEn: 'Tahrir, Downtown', addressAr: 'التحرير، وسط البلد' },
  { nameEn: 'Dream 2000 - Mohandessin', nameAr: 'دريم 2000 - المهندسين', brand: 'All', lat: 30.0562, lon: 31.2018, regionEn: 'Giza', regionAr: 'الجيزة', addressEn: 'Ahmed Orabi St, Mohandessin', addressAr: 'شارع أحمد عرابي، المهندسين' },
  { nameEn: 'Dream 2000 - Mansoura', nameAr: 'دريم 2000 - المنصورة', brand: 'All', lat: 31.042, lon: 31.379, regionEn: 'Dakahlia', regionAr: 'الدقهلية', addressEn: 'El-Mashaia St, Mansoura', addressAr: 'شارع المشاية السفلية، المنصورة' },
];

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

module.exports = { stores, getDistanceKm };

