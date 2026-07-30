const phones = [
  {
    id: "iphone-15-promax",
    brand: "Apple",
    modelEn: "iPhone 15 Pro Max",
    modelAr: "آيفون 15 برو ماكس",
    basePriceEgp: 72000,
    useCases: ["photography", "gaming", "work"],
    colors: ["black", "white", "silver", "gold"],
    priority: "performance",
    security: "security",
    specsEn: {
      screen: "6.7 inches Super Retina XDR OLED, 120Hz",
      cpu: "Apple A17 Pro (3nm)",
      camera: "48MP Main + 12MP Telephoto (5x Zoom) + 12MP Ultra-wide",
      battery: "4441 mAh (25W wired, 15W MagSafe)",
      storage: "256GB / 512GB / 1TB"
    },
    specsAr: {
      screen: "6.7 بوصة شاشة Super Retina XDR OLED بتردد 120 هرتز",
      cpu: "معالج Apple A17 Pro بدقة 3 نانو",
      camera: "كاميرا 48 ميجا بكسل أساسية + 12 ميجا بكسل تقريب 5x + 12 ميجا بكسل واسعة",
      battery: "بطارية 4441 مللي أمبير مع شحن 25 واط وسلك شحن ماج سيف 15 واط",
      storage: "256 جيجا / 512 جيجا / 1 تيرا"
    }
  },
  {
    id: "iphone-15",
    brand: "Apple",
    modelEn: "iPhone 15",
    modelAr: "آيفون 15",
    basePriceEgp: 41000,
    useCases: ["photography", "personal", "work"],
    colors: ["black", "blue", "green", "pink", "white"],
    priority: "performance",
    security: "security",
    specsEn: {
      screen: "6.1 inches Super Retina XDR OLED",
      cpu: "Apple A16 Bionic (4nm)",
      camera: "48MP Main + 12MP Ultra-wide",
      battery: "3349 mAh (20W wired, 15W MagSafe)",
      storage: "128GB / 256GB / 512GB"
    },
    specsAr: {
      screen: "6.1 بوصة شاشة Super Retina XDR OLED",
      cpu: "معالج Apple A16 Bionic بدقة 4 نانو",
      camera: "كاميرا 48 ميجا بكسل أساسية + 12 ميجا بكسل واسعة",
      battery: "بطارية 3349 مللي أمبير مع شحن 20 واط وسلك شحن ماج سيف 15 واط",
      storage: "128 جيجا / 256 جيجا / 512 جيجا"
    }
  },
  {
    id: "iphone-13",
    brand: "Apple",
    modelEn: "iPhone 13",
    modelAr: "آيفون 13",
    basePriceEgp: 29000,
    useCases: ["personal", "photography"],
    colors: ["black", "white", "blue", "pink"],
    priority: "performance",
    security: "security",
    specsEn: {
      screen: "6.1 inches Super Retina XDR OLED",
      cpu: "Apple A15 Bionic (5nm)",
      camera: "12MP Main + 12MP Ultra-wide",
      battery: "3240 mAh (20W wired, 15W MagSafe)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.1 بوصة شاشة Super Retina XDR OLED",
      cpu: "معالج Apple A15 Bionic بدقة 5 نانو",
      camera: "كاميرا 12 ميجا بكسل أساسية + 12 ميجا بكسل واسعة",
      battery: "بطارية 3240 مللي أمبير مع شحن 20 واط وسلك شحن ماج سيف 15 واط",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "samsung-s24-ultra",
    brand: "Samsung",
    modelEn: "Samsung Galaxy S24 Ultra",
    modelAr: "سامسونج جالاكسي S24 الترا",
    basePriceEgp: 62000,
    useCases: ["photography", "gaming", "work"],
    colors: ["black", "silver", "gold", "violet"],
    priority: "performance",
    security: "security",
    specsEn: {
      screen: "6.8 inches Dynamic AMOLED 2X, 120Hz, HDR10+",
      cpu: "Snapdragon 8 Gen 3 (4nm)",
      camera: "200MP Main + 50MP Periscope + 10MP Telephoto + 12MP Ultra-wide",
      battery: "5000 mAh (45W wired, 15W wireless)",
      storage: "256GB / 512GB / 1TB"
    },
    specsAr: {
      screen: "6.8 بوصة شاشة Dynamic AMOLED 2X بتردد 120 هرتز ودعم HDR10+",
      cpu: "معالج Snapdragon 8 Gen 3 بدقة 4 نانو",
      camera: "كاميرا 200 ميجا بكسل أساسية + 50 ميجا بكسل زووم بيريسكوب + 10 ميجا بكسل زووم + 12 ميجا بكسل واسعة",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 45 واط وشحن لاسلكي 15 واط",
      storage: "256 جيجا / 512 جيجا / 1 تيرا"
    }
  },
  {
    id: "samsung-s24-plus",
    brand: "Samsung",
    modelEn: "Samsung Galaxy S24+",
    modelAr: "سامسونج جالاكسي S24 بلس",
    basePriceEgp: 46000,
    useCases: ["work", "gaming", "personal"],
    colors: ["black", "silver", "yellow", "violet"],
    priority: "performance",
    security: "security",
    specsEn: {
      screen: "6.7 inches Dynamic AMOLED 2X, 120Hz, QHD+",
      cpu: "Exynos 2400 (4nm)",
      camera: "50MP Main + 10MP Telephoto + 12MP Ultra-wide",
      battery: "4900 mAh (45W wired, 15W wireless)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.7 بوصة شاشة Dynamic AMOLED 2X بتردد 120 هرتز ودقة QHD+",
      cpu: "معالج Exynos 2400 بدقة 4 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية + 10 ميجا بكسل زووم + 12 ميجا بكسل واسعة",
      battery: "بطارية 4900 مللي أمبير مع شحن سريع 45 واط وشحن لاسلكي 15 واط",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "samsung-a55",
    brand: "Samsung",
    modelEn: "Samsung Galaxy A55 5G",
    modelAr: "سامسونج جالاكسي A55 5G",
    basePriceEgp: 20500,
    useCases: ["photography", "work", "personal"],
    colors: ["black", "blue", "silver", "violet"],
    priority: "battery",
    security: "security",
    specsEn: {
      screen: "6.6 inches Super AMOLED, 120Hz, Gorilla Glass Victus+",
      cpu: "Exynos 1480 (4nm)",
      camera: "50MP Main + 12MP Ultra-wide + 5MP Macro",
      battery: "5000 mAh (25W wired)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.6 بوصة شاشة Super AMOLED بتردد 120 هرتز مع طبقة حماية Victus+",
      cpu: "معالج Exynos 1480 بدقة 4 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية + 12 ميجا بكسل واسعة + 5 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 25 واط سلكي",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "samsung-a35",
    brand: "Samsung",
    modelEn: "Samsung Galaxy A35 5G",
    modelAr: "سامسونج جالاكسي A35 5G",
    basePriceEgp: 15000,
    useCases: ["personal", "work"],
    colors: ["black", "blue", "yellow", "violet"],
    priority: "battery",
    security: "security",
    specsEn: {
      screen: "6.6 inches Super AMOLED, 120Hz",
      cpu: "Exynos 1380 (5nm)",
      camera: "50MP Main + 8MP Ultra-wide + 5MP Macro",
      battery: "5000 mAh (25W wired)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.6 بوصة شاشة Super AMOLED بتردد 120 هرتز",
      cpu: "معالج Exynos 1380 بدقة 5 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية + 8 ميجا بكسل واسعة + 5 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 25 واط سلكي",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "samsung-a15",
    brand: "Samsung",
    modelEn: "Samsung Galaxy A15 4G",
    modelAr: "سامسونج جالاكسي A15 4G",
    basePriceEgp: 7300,
    useCases: ["personal", "work"],
    colors: ["black", "blue", "yellow"],
    priority: "battery",
    security: "security",
    specsEn: {
      screen: "6.5 inches Super AMOLED, 90Hz",
      cpu: "MediaTek Helio G99 (6nm)",
      camera: "50MP Main + 5MP Ultra-wide + 2MP Macro",
      battery: "5000 mAh (25W wired)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.5 بوصة شاشة Super AMOLED بتردد 90 هرتز",
      cpu: "معالج MediaTek Helio G99 بدقة 6 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية + 5 ميجا بكسل واسعة + 2 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 25 واط سلكي",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "xiaomi-14-ultra",
    brand: "Xiaomi",
    modelEn: "Xiaomi 14 Ultra",
    modelAr: "شاومي 14 الترا",
    basePriceEgp: 58000,
    useCases: ["photography", "gaming"],
    colors: ["black", "white", "blue"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.73 inches LTPO AMOLED, 120Hz, Dolby Vision",
      cpu: "Snapdragon 8 Gen 3 (4nm)",
      camera: "50MP Main (1-inch sensor) + 50MP Periscope + 50MP Telephoto + 50MP Ultra-wide",
      battery: "5000 mAh (90W wired, 80W wireless, IR Blaster)",
      storage: "512GB"
    },
    specsAr: {
      screen: "6.73 بوصة شاشة LTPO AMOLED بتردد 120 هرتز ودعم Dolby Vision",
      cpu: "معالج Snapdragon 8 Gen 3 بدقة 4 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية بمستشعر 1 بوصة + 50 ميجا بكسل بيريسكوب + 50 ميجا بكسل تقريب + 50 ميجا بكسل واسعة",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 90 واط وشحن لاسلكي 80 واط ومنفذ IR",
      storage: "512 جيجا"
    }
  },
  {
    id: "xiaomi-redmi-note-13-pro-plus",
    brand: "Xiaomi",
    modelEn: "Redmi Note 13 Pro+ 5G",
    modelAr: "ريدمي نوت 13 برو بلس 5G",
    basePriceEgp: 21500,
    useCases: ["gaming", "photography", "personal"],
    colors: ["black", "white", "violet"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.67 inches Curved AMOLED, 120Hz, Gorilla Glass Victus",
      cpu: "MediaTek Dimensity 7200-Ultra (4nm)",
      camera: "200MP Main with OIS + 8MP Ultra-wide + 2MP Macro",
      battery: "5000 mAh (120W HyperCharge, IR Blaster)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.67 بوصة شاشة منحنية AMOLED بتردد 120 هرتز مع طبقة حماية Victus",
      cpu: "معالج Dimensity 7200-Ultra بدقة 4 نانو",
      camera: "كاميرا 200 ميجا بكسل أساسية مع مثبت بصري OIS + 8 ميجا بكسل واسعة + 2 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن فائق السرعة 120 واط ومنفذ IR",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "xiaomi-redmi-note-13-4g",
    brand: "Xiaomi",
    modelEn: "Redmi Note 13 4G",
    modelAr: "ريدمي نوت 13 4G",
    basePriceEgp: 8800,
    useCases: ["personal", "work"],
    colors: ["black", "blue", "green"],
    priority: "battery",
    security: "sharing",
    specsEn: {
      screen: "6.67 inches AMOLED, 120Hz",
      cpu: "Snapdragon 685 (6nm)",
      camera: "108MP Main + 8MP Ultra-wide + 2MP Macro",
      battery: "5000 mAh (33W wired, IR Blaster)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.67 بوصة شاشة AMOLED بتردد 120 هرتز",
      cpu: "معالج Snapdragon 685 بدقة 6 نانو",
      camera: "كاميرا 108 ميجا بكسل أساسية + 8 ميجا بكسل واسعة + 2 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 33 واط ومنفذ IR",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "poco-x6-pro",
    brand: "Xiaomi",
    modelEn: "Poco X6 Pro 5G",
    modelAr: "بوكو X6 برو 5G",
    basePriceEgp: 18000,
    useCases: ["gaming", "work"],
    colors: ["black", "yellow", "grey"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.67 inches AMOLED, 120Hz, HDR10+",
      cpu: "MediaTek Dimensity 8300-Ultra (4nm)",
      camera: "64MP Main with OIS + 8MP Ultra-wide + 2MP Macro",
      battery: "5000 mAh (67W Turbo Charge, IR Blaster)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.67 بوصة شاشة AMOLED بتردد 120 هرتز ودعم HDR10+",
      cpu: "معالج Dimensity 8300-Ultra بدقة 4 نانو",
      camera: "كاميرا 64 ميجا بكسل أساسية مع مثبت بصري OIS + 8 ميجا بكسل واسعة + 2 ميجا بكسل ماكرو",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 67 واط ومنفذ IR",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "oppo-reno-11",
    brand: "Oppo",
    modelEn: "Oppo Reno 11 5G",
    modelAr: "أوبو رينو 11 5G",
    basePriceEgp: 17500,
    useCases: ["photography", "personal"],
    colors: ["green", "grey", "silver"],
    priority: "battery",
    security: "sharing",
    specsEn: {
      screen: "6.7 inches Curved OLED, 120Hz, HDR10+",
      cpu: "MediaTek Dimensity 7050 (6nm)",
      camera: "50MP Main with OIS + 32MP Telephoto + 8MP Ultra-wide",
      battery: "5000 mAh (67W SuperVOOC)",
      storage: "256GB"
    },
    specsAr: {
      screen: "6.7 بوصة شاشة منحنية OLED بتردد 120 هرتز ودعم HDR10+",
      cpu: "معالج Dimensity 7050 بدقة 6 نانو",
      camera: "كاميرا 50 ميجا بكسل مع مثبت بصري OIS + 32 ميجا بكسل بورتريه وتقريب + 8 ميجا بكسل واسعة",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 67 واط بتقنية SuperVOOC",
      storage: "256 جيجا"
    }
  },
  {
    id: "oppo-a78",
    brand: "Oppo",
    modelEn: "Oppo A78 4G",
    modelAr: "أوبو A78 4G",
    basePriceEgp: 9300,
    useCases: ["personal", "work"],
    colors: ["black", "green"],
    priority: "battery",
    security: "sharing",
    specsEn: {
      screen: "6.43 inches AMOLED, 90Hz",
      cpu: "Snapdragon 680 (6nm)",
      camera: "50MP Main + 2MP Depth",
      battery: "5000 mAh (67W SuperVOOC)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.43 بوصة شاشة AMOLED بتردد 90 هرتز",
      cpu: "معالج Snapdragon 680 بدقة 6 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية + 2 ميجا بكسل عزل",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 67 واط بتقنية SuperVOOC",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "realme-12-pro-plus",
    brand: "Realme",
    modelEn: "Realme 12 Pro+ 5G",
    modelAr: "ريلمي 12 برو بلس 5G",
    basePriceEgp: 21800,
    useCases: ["photography", "gaming", "personal"],
    colors: ["blue", "gold"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.7 inches Curved AMOLED, 120Hz",
      cpu: "Snapdragon 7s Gen 2 (4nm)",
      camera: "64MP Periscope (3x optical zoom) + 50MP Sony IMX890 OIS + 8MP Ultra-wide",
      battery: "5000 mAh (67W SuperVOOC)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.7 بوصة شاشة منحنية AMOLED بتردد 120 هرتز",
      cpu: "معالج Snapdragon 7s Gen 2 بدقة 4 نانو",
      camera: "كاميرا 64 ميجا بكسل بيريسكوب تقريب 3x + 50 ميجا بكسل سوني IMX890 مع مثبت بصري OIS + 8 ميجا بكسل واسعة",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 67 واط بتقنية SuperVOOC",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "realme-c67",
    brand: "Realme",
    modelEn: "Realme C67 4G",
    modelAr: "ريلمي C67 4G",
    basePriceEgp: 8000,
    useCases: ["personal", "work"],
    colors: ["black", "green"],
    priority: "battery",
    security: "sharing",
    specsEn: {
      screen: "6.72 inches IPS LCD, 90Hz",
      cpu: "Snapdragon 685 (6nm)",
      camera: "108MP Main + 2MP Depth",
      battery: "5000 mAh (33W SuperVOOC)",
      storage: "128GB / 256GB"
    },
    specsAr: {
      screen: "6.72 بوصة شاشة IPS LCD بتردد 90 هرتز",
      cpu: "معالج Snapdragon 685 بدقة 6 نانو",
      camera: "كاميرا 108 ميجا بكسل أساسية + 2 ميجا بكسل عزل",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 33 واط بتقنية SuperVOOC",
      storage: "128 جيجا / 256 جيجا"
    }
  },
  {
    id: "infinix-note-40-pro",
    brand: "Infinix",
    modelEn: "Infinix Note 40 Pro 4G",
    modelAr: "إنفينيكس نوت 40 برو 4G",
    basePriceEgp: 12200,
    useCases: ["gaming", "personal"],
    colors: ["green", "gold", "black"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.78 inches 3D Curved AMOLED, 120Hz",
      cpu: "MediaTek Helio G99 Ultimate (6nm)",
      camera: "108MP Main with OIS + 2MP + 2MP",
      battery: "5000 mAh (70W wired, 20W wireless MagCharge)",
      storage: "256GB"
    },
    specsAr: {
      screen: "6.78 بوصة شاشة منحنية ثلاثية الأبعاد AMOLED بتردد 120 هرتز",
      cpu: "معالج MediaTek Helio G99 Ultimate بدقة 6 نانو",
      camera: "كاميرا 108 ميجا بكسل أساسية مع مثبت بصري OIS + كاميرتين 2 ميجا بكسل",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 70 واط وشحن لاسلكي مغناطيسي 20 واط",
      storage: "256 جيجا"
    }
  },
  {
    id: "vivo-v30",
    brand: "Vivo",
    modelEn: "Vivo V30",
    modelAr: "فيفو V30",
    basePriceEgp: 20900,
    useCases: ["photography", "personal"],
    colors: ["black", "blue", "green"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.78 inches AMOLED, 120Hz, HDR10+",
      cpu: "Snapdragon 7 Gen 3 (4nm)",
      camera: "50MP Main (OIS) + 50MP Ultra-wide + 2MP (Aura Light Portrait)",
      battery: "5000 mAh (80W FlashCharge)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.78 بوصة شاشة AMOLED بتردد 120 هرتز ودعم HDR10+",
      cpu: "معالج Snapdragon 7 Gen 3 بدقة 4 نانو",
      camera: "كاميرا 50 ميجا بكسل أساسية مع مثبت بصري OIS + 50 ميجا بكسل واسعة + فلاش هالة Aura Light بورتريه",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع جداً 80 واط فلاش تشارج",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "honor-90",
    brand: "Honor",
    modelEn: "Honor 90 5G",
    modelAr: "هونر 90 5G",
    basePriceEgp: 19800,
    useCases: ["photography", "personal", "work"],
    colors: ["black", "silver", "green"],
    priority: "performance",
    security: "sharing",
    specsEn: {
      screen: "6.7 inches AMOLED, 120Hz, 1600 nits peak",
      cpu: "Snapdragon 7 Gen 1 Accelerated Edition (4nm)",
      camera: "200MP Main + 12MP Ultra-wide/Macro + 2MP Depth",
      battery: "5000 mAh (66W wired)",
      storage: "256GB / 512GB"
    },
    specsAr: {
      screen: "6.7 بوصة شاشة AMOLED بتردد 120 هرتز وسطوع فائق 1600 شمعة",
      cpu: "معالج Snapdragon 7 Gen 1 النسخة السريعة بدقة 4 نانو",
      camera: "كاميرا 200 ميجا بكسل أساسية + 12 ميجا بكسل واسعة وماكرو + 2 ميجا بكسل عزل",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 66 واط سلكي",
      storage: "256 جيجا / 512 جيجا"
    }
  },
  {
    id: "tecno-spark-20-pro",
    brand: "Tecno",
    modelEn: "Tecno Spark 20 Pro",
    modelAr: "تكنو سبارك 20 برو",
    basePriceEgp: 7600,
    useCases: ["personal", "work"],
    colors: ["black", "gold", "blue", "white"],
    priority: "battery",
    security: "sharing",
    specsEn: {
      screen: "6.78 inches IPS LCD, 120Hz",
      cpu: "MediaTek Helio G99 (6nm)",
      camera: "108MP Main + Auxiliary lens",
      battery: "5000 mAh (33W wired)",
      storage: "256GB"
    },
    specsAr: {
      screen: "6.78 بوصة شاشة IPS LCD بتردد 120 هرتز",
      cpu: "معالج MediaTek Helio G99 بدقة 6 نانو",
      camera: "كاميرا 108 ميجا بكسل أساسية مع عدسة إضافية",
      battery: "بطارية 5000 مللي أمبير مع شحن سريع 33 واط سلكي",
      storage: "256 جيجا"
    }
  }
];

module.exports = { phones };
