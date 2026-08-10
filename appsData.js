// =====================================================================
// appsData.js — Static data: recharge apps, packages, and support agents
// Converted 1:1 from src/appsData.ts (React/TypeScript) — values unchanged.
// =====================================================================

const adminAvatar = "agency-logo.jpg";
const ooyuniLogo = "ooyuni-logo.jpg";
const royaAvatar = "roya.jpg";
const shimoAvatar = "shimo.jpg";
const shoshoAvatar = "shosho.jpg";
const semsmaAvatar = "semsma.jpg";
const baskotaAvatar = "baskota.jpg";

// Default packages requested by the user
const egyptPackages = [
  { id: "eg-1", price: 100, amount: "200,000", currency: "جنيه" },
  { id: "eg-2", price: 500, amount: "1,000,000", currency: "جنيه" },
  { id: "eg-3", price: 1000, amount: "2,000,000", currency: "جنيه" },
];

const saudiPackages = [
  { id: "sa-1", price: 50, amount: "1,300,000", currency: "ريال" },
  { id: "sa-2", price: 100, amount: "2,600,000", currency: "ريال" },
];

// Custom packages for Zaffalive
const zaffaEgyptPackages = [
  { id: "zaffa-eg-1", price: 100, amount: "110,000", currency: "جنيه" },
  { id: "zaffa-eg-2", price: 500, amount: "550,000", currency: "جنيه" },
  { id: "zaffa-eg-3", price: 1000, amount: "1,100,000", currency: "جنيه" },
];

const zaffaSaudiPackages = [
  { id: "zaffa-sa-1", price: 50, amount: "700,000", currency: "ريال" },
  { id: "zaffa-sa-2", price: 100, amount: "1,400,000", currency: "ريال" },
];

// Custom packages for Cocco
const coccoEgyptPackages = [
  { id: "cocco-eg-1", price: 100, amount: "16,000", currency: "جنيه" },
  { id: "cocco-eg-2", price: 200, amount: "32,000", currency: "جنيه" },
  { id: "cocco-eg-3", price: 500, amount: "80,000", currency: "جنيه" },
  { id: "cocco-eg-4", price: 1000, amount: "160,000", currency: "جنيه" },
];

const coccoSaudiPackages = [
  { id: "cocco-sa-1", price: 50, amount: "105,500", currency: "ريال" },
  { id: "cocco-sa-2", price: 100, amount: "211,000", currency: "ريال" },
  { id: "cocco-sa-3", price: 200, amount: "422,000", currency: "ريال" },
];

// Custom packages for potaLive
const potaEgyptPackages = [
  { id: "pota-eg-1", price: 100, amount: "70,000", currency: "جنيه" },
  { id: "pota-eg-2", price: 500, amount: "350,000", currency: "جنيه" },
  { id: "pota-eg-3", price: 1000, amount: "700,000", currency: "جنيه" },
  { id: "pota-eg-4", price: 1380, amount: "1,000,000 (عرض المليون 🔥)", currency: "جنيه" },
];

const potaSaudiPackages = [
  { id: "pota-sa-1", price: 50, amount: "455,000", currency: "ريال" },
  { id: "pota-sa-2", price: 100, amount: "910,000", currency: "ريال" },
  { id: "pota-sa-3", price: 110, amount: "1,000,000", currency: "ريال" },
];

const lamEgyptPackages = [
  { id: "lam-eg-1", price: 100, amount: "126,000", currency: "جنيه" },
  { id: "lam-eg-2", price: 500, amount: "630,000", currency: "جنيه" },
  { id: "lam-eg-3", price: 1000, amount: "1,260,000", currency: "جنيه" },
];

const lamSaudiPackages = [
  { id: "lam-sa-1", price: 50, amount: "820,000", currency: "ريال" },
  { id: "lam-sa-2", price: 100, amount: "1,640,000", currency: "ريال" },
];

const lamMoroccoPackages = [
  { id: "lam-ma-1", price: 100, amount: "630,000", currency: "درهم" },
  { id: "lam-ma-2", price: 150, amount: "945,000", currency: "درهم" },
];

const ruffaEgyptPackages = [
  { id: "ruffa-eg-1", price: 100, amount: "100,000", currency: "جنيه" },
  { id: "ruffa-eg-2", price: 500, amount: "500,000", currency: "جنيه" },
  { id: "ruffa-eg-3", price: 1000, amount: "1,000,000", currency: "جنيه" },
];

const ruffaSaudiPackages = [
  { id: "ruffa-sa-1", price: 50, amount: "650,000", currency: "ريال" },
  { id: "ruffa-sa-2", price: 100, amount: "1,300,000", currency: "ريال" },
];

const ruffaMoroccoPackages = [
  { id: "ruffa-ma-1", price: 100, amount: "550,000", currency: "درهم" },
  { id: "ruffa-ma-2", price: 200, amount: "1,100,000", currency: "درهم" },
];

// Easily extendable application list for your agencies
// NOTE: newest apps are added at the TOP of this array (first = most recently added)
const rechargeApps = [
  {
    id: "ruffa",
    name: "Ruffa",
    logo: "https://play-lh.googleusercontent.com/NZ2HCR_Uby7FU7E7cuzdY5hufmkSphMHkGaFhBt8Z1i4926tUTtTZrN1Kq09_OE0hcPELAl_PkYNBLpT0K8OzVc=w480-h960-rw",
    description: "شحن كوينز تطبيق روفا Ruffa الفوري بأفضل الأسعار 🚀",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: ruffaEgyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: ruffaSaudiPackages },
      { id: "morocco", countryName: "المغرب", flag: "🇲🇦", currency: "درهم مغربي", packages: ruffaMoroccoPackages }
    ]
  },
  {
    id: "ooyuni",
    name: "Ooyuni",
    logo: ooyuniLogo,
    description: "شحن كوينز تطبيق أويوني Ooyuni الفوري بأفضل الأسعار 🚀",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: lamEgyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: lamSaudiPackages },
      { id: "morocco", countryName: "المغرب", flag: "🇲🇦", currency: "درهم مغربي", packages: lamMoroccoPackages }
    ]
  },
  {
    id: "zaffalive",
    name: "Zaffalive",
    logo: "https://play-lh.googleusercontent.com/Zw3vGn-KZlkveGbVs-zjpmxU5h_8hzt4x4vWcXXPU1ePRa5ZqqZo5tlO3EgICNypTzoavAaLciTaKTStd-aj2A=w480-h960-rw",
    description: "شحن كوينز تطبيق زفة لايف الفوري",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: zaffaEgyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: zaffaSaudiPackages }
    ]
  },
  {
    id: "bulala",
    name: "Bulala Live",
    logo: "https://play-lh.googleusercontent.com/v0EuiU3_kU4CwNZvS2qyjb9XL32_6jVb1LuPVYmhf-IvAS-h_lyWuip5H4xnV2qHBLr_y8lpLEfu4G_LCXe8",
    description: "شحن كوينز تطبيق بولالا لايف الفوري",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: egyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: saudiPackages }
    ]
  },
  {
    id: "potalive",
    name: "potaLive",
    logo: "https://play-lh.googleusercontent.com/s791FeDIsGlOMl05-aqtskMcndRiHqOvFbNcC1zD218U_50k-Eyfw8DuJF_1EfLR3jWHi0dS6_BZjJC-lCC_XA",
    description: "يوجد سحب وتسليم فوري | لو شحنت التارجت تأخذ 330 ألف | الشحن علينا والتارجت عليك 🚀",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: potaEgyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: potaSaudiPackages }
    ]
  },
  {
    id: "cocco",
    name: "Cocco",
    logo: "https://play-lh.googleusercontent.com/9FH_DHDYJDKwLRgg2dOHVCGWY_M2nevbrBI7tIXCccf9KsqDwYLUSr9JEjrMV5XaYZaQOFVKFrXlokNdkRFe-9E",
    description: "شحن كوينز تطبيق كوكو Cocco الفوري لشحن الحسابات",
    category: "programs",
    countries: [
      { id: "egypt", countryName: "مصر", flag: "🇪🇬", currency: "جنيه مصري", packages: coccoEgyptPackages },
      { id: "saudi", countryName: "السعودية", flag: "🇸🇦", currency: "ريال سعودي", packages: coccoSaudiPackages }
    ]
  },
  {
    id: "leeski",
    name: "LeeSki",
    logo: "https://play-lh.googleusercontent.com/439WYAsIRGf-KwAQCHZPtehjQRotFbxtzcDMseiTHq_-9Qk0sL2rmMJOANp4bZ1Kloi5YZixWhfqeYWzG83aYw",
    description: "تطبيق LeeSki للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  },
  {
    id: "upfun",
    name: "Up Fun",
    logo: "https://play-lh.googleusercontent.com/qsffJIQIReSuk9UjL3gZ-r2lkaIdb0S2CxkzQjwJ173k1Dzfnp4r-KSpJlinWsWoRm8_Efmj4g8ErwtZJWa_8dA",
    description: "تطبيق Up Fun للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  },
  {
    id: "amisu",
    name: "Amisu",
    logo: "https://play-lh.googleusercontent.com/0LFLv_LAv65Nje8PoVDgW7qn1-tnJ2s8--xiLHp8l1arp3XE3VpBFIKTXS-gmmKOz8lXAjaMTTU3GjwCbjJAkg=w480-h960-rw",
    description: "تطبيق Amisu للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  },
  {
    id: "sohha",
    name: "Sohha",
    logo: "https://play-lh.googleusercontent.com/96AEuHV2J_Q-XTBXtJDWN7a4KrnogsRT-20A9gEn8WOgSWDylTp4Hca_NjJnrUL7gvzjjKKxnbVHcWFfmlqV",
    description: "تطبيق Sohha للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  },
  {
    id: "lukee",
    name: "Lukee",
    logo: "https://play-lh.googleusercontent.com/JGiPNFoh_DulEmoVV8sx0AY2mCf_2NtnYZyfwR64w_3Tn_l8ekaeaHSI2Fx37z_8Ok7opf3AO7BPz_mhbY2-eQ=w480-h960-rw",
    description: "تطبيق Lukee للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  },
  {
    id: "mikoo",
    name: "Mikoo",
    logo: "https://play-lh.googleusercontent.com/hj_vWyHqz2sYui5xYEtkSP1V7S8dRD8c-ztgmgXWyQp9j-blsVs3nvbA8VJyXRnHRcCiKMqBCesXiV2a_uen7Ms=w240-h480-rw",
    description: "تطبيق Mikoo للشحن الفوري",
    category: "programs",
    countries: [],
    outOfStock: true
  }
];

// Support hotline agents (remains inside the submit form selection of the app)
const supportAgents = [
  {
    name: "رؤي",
    phone: "01035096001",
    avatar: royaAvatar,
    cashNumbers: ["01055098078", "01040456162", "01040198008"]
  },
  {
    name: "سمسمه",
    phone: "01061645056",
    avatar: semsmaAvatar,
    cashNumbers: ["01096633616", "01094168538"]
  },
  {
    name: "شيمو",
    phone: "01023015918",
    avatar: shimoAvatar,
    cashNumbers: ["01026225634", "01096556674"]
  },
  {
    name: "بسكوته",
    phone: "01035301663",
    avatar: baskotaAvatar,
    cashNumbers: ["01035301663", "01035317278", "01095611388"]
  },
  {
    name: "شوشو",
    phone: "01033213405",
    avatar: shoshoAvatar,
    cashNumbers: ["01033213405", "01097690183"]
  },
  {
    name: "اسـJokerـلام",
    phone: "01093471119",
    avatar: adminAvatar,
    cashNumbers: ["01093471119"],
    isAlwaysOnline: true,
    role: "الإدارة",
    notes: "الرد خلال 30 إلى 60 دقيقة ⏱️",
    instapayUser: "eslam1301",
    instapayPhone: "01069044297"
  },
];

const VODAFONE_CASH_NUMBER = "01093471119";
