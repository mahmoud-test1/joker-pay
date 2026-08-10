// =====================================================================
// app.js — Converted 1:1 from src/App.tsx (React component) into vanilla JS.
// All business logic (pricing / custom-amount calculation / agent shifts /
// timezone conversion / WhatsApp message text / validation) is unchanged.
// =====================================================================

const agencyLogo = "agency-logo.jpg";
const vodafoneCashLogo = "vodafone-cash.jpg";
const instapayLogo = "instapay.jpg";
const cashPlusLogo = "cash-plus.jpg";

// ---------------------------------------------------------------------
// STATE (mirrors every useState in the original App() component)
// ---------------------------------------------------------------------
const state = {
  searchQuery: "",
  selectedCategory: "all", // never changed by any UI control in the original app
  selectedApp: null,
  selectedCountry: null,
  selectedPackage: null,
  customAmount: "",

  showAboutModal: false,
  showScheduleModal: false,

  appId: "",
  appUsername: "",
  senderPhone: "",
  customerName: "",
  receiptImage: null,
  receiptName: "",
  receiptBlob: null,
  uploadedImageUrl: "",
  uploadProgressStatus: "idle", // idle | compressing | uploading | success | error
  manualCopyStatus: false,

  selectedAgentForOrder: null,
  selectedCashNumber: "",
  egyptPaymentMethod: "vodafone", // vodafone | instapay

  validationError: null,
  successStatus: false,

  mobileSidebarOpen: false,
  darkMode: true, // never toggled by any UI control in the original app

  mobileCoinsScore: (() => {
    try {
      return Number(localStorage.getItem("joker_gold_score_tap") || "0");
    } catch {
      return 0;
    }
  })(),
  tapParticles: [],
};

let isFirstAgentSync = true;

function setState(patch) {
  Object.assign(state, patch);
  render();
}

// ---------------------------------------------------------------------
// GoldCoin (equivalent of the <GoldCoin/> React component)
// ---------------------------------------------------------------------
function GoldCoin(opts) {
  const className = (opts && opts.className) || "w-10 h-10";
  const isTiny = !!(opts && opts.isTiny);
  const animatePulse = !!(opts && opts.animatePulse);

  if (isTiny) {
    return `
      <div class="${className} rounded-full bg-gradient-to-b from-[#FFFDF0] via-[#D4AF37] to-[#875A12] p-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.4)] flex items-center justify-center shrink-0 select-none transform-gpu">
        <div class="w-full h-full rounded-full bg-gradient-to-b from-[#E8C245] via-[#D4AF37] to-[#B8860B] flex items-center justify-center relative">
          <div class="w-[45%] h-[45%] rounded-full bg-[#FFFDF0]/70"></div>
        </div>
      </div>`;
  }

  return `
    <div class="${className} relative select-none flex items-center justify-center shrink-0 group/coin transform-gpu [backface-visibility:hidden]">
      ${animatePulse ? `<div class="absolute inset-0 rounded-full bg-amber-500/25 blur-[4px] animate-pulse pointer-events-none"></div>` : ``}
      <div class="w-full h-full rounded-full bg-gradient-to-b from-[#FFFDF0] via-[#D4AF37] to-[#875A12] p-[1.2px] shadow-[0_2.5px_6px_rgba(31,23,5,0.35),0_0.5px_1.5px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.8)] relative flex items-center justify-center overflow-hidden transition-all duration-300 ease-out group-hover/coin:scale-110 group-hover/coin:rotate-12 transform-gpu">
        <div class="w-full h-full rounded-full bg-gradient-to-t from-[#875A12] via-[#E8C245] to-[#FFEAA5] p-[1.5px] shadow-[inset_0_0.5px_1.5px_rgba(255,255,255,0.6),inset_0_-0.5px_1.5px_rgba(0,0,0,0.4)] flex items-center justify-center relative">
          <div class="w-full h-full rounded-full bg-gradient-to-b from-[#E8C245] via-[#D4AF37] to-[#B8860B] flex items-center justify-center relative shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
            <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -rotate-45 pointer-events-none rounded-full"></div>
            <div class="w-[58%] h-[58%] rounded-full overflow-hidden shadow-inner flex items-center justify-center bg-black/25">
              <img src="${agencyLogo}" alt="امبلم" class="w-full h-full object-cover opacity-95 scale-[1.08]" referrerpolicy="no-referrer" />
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// ---------------------------------------------------------------------
// Small escaping helper for user-provided text placed inside HTML
// ---------------------------------------------------------------------
function esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ---------------------------------------------------------------------
// Pricing / custom-amount logic (verbatim from the original component)
// ---------------------------------------------------------------------
function parseAmountToCoins(amountStr) {
  const cleaned = amountStr.replace(/,/g, '');
  const match = cleaned.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function calculateCustomCoins(enteredPrice) {
  if (!state.selectedCountry || !state.selectedCountry.packages || state.selectedCountry.packages.length === 0) return 0;

  const parsedPkgs = state.selectedCountry.packages
    .map(pkg => {
      const coins = parseAmountToCoins(pkg.amount);
      return {
        price: pkg.price,
        coins: coins,
        rate: pkg.price > 0 ? coins / pkg.price : 0
      };
    })
    .filter(p => p.coins > 0 && p.price > 0)
    .sort((a, b) => a.price - b.price);

  if (parsedPkgs.length === 0) return 0;
  if (parsedPkgs.length === 1) {
    return Math.round(enteredPrice * parsedPkgs[0].rate);
  }

  // If enteredPrice is less than or equal to the lowest package price
  if (enteredPrice <= parsedPkgs[0].price) {
    return Math.round(enteredPrice * parsedPkgs[0].rate);
  }

  // If enteredPrice is greater than or equal to the highest package price
  if (enteredPrice >= parsedPkgs[parsedPkgs.length - 1].price) {
    return Math.round(enteredPrice * parsedPkgs[parsedPkgs.length - 1].rate);
  }

  // Find the interval [A, B] containing enteredPrice
  for (let i = 0; i < parsedPkgs.length - 1; i++) {
    const pA = parsedPkgs[i];
    const pB = parsedPkgs[i + 1];
    if (enteredPrice >= pA.price && enteredPrice <= pB.price) {
      const t = (enteredPrice - pA.price) / (pB.price - pA.price);
      const interpolatedCoins = pA.coins + t * (pB.coins - pA.coins);
      return Math.round(interpolatedCoins);
    }
  }

  return 0;
}

function getFilteredApps() {
  return rechargeApps.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(state.searchQuery.toLowerCase());
    const matchesCategory = state.selectedCategory === "all" || app.category === state.selectedCategory;
    return matchesSearch && matchesCategory;
  });
}

// ---------------------------------------------------------------------
// Agent <-> country/agent sync effect (mirrors the useEffect in the
// original component that runs on [selectedAgentForOrder, selectedCountry])
// ---------------------------------------------------------------------
function applyAgentSyncEffect() {
  if (state.selectedAgentForOrder) {
    state.egyptPaymentMethod = "vodafone";
    if (state.selectedCountry && state.selectedCountry.countryName === "المغرب") {
      state.selectedCashNumber = "0608911331";
    } else if (state.selectedAgentForOrder.cashNumbers && state.selectedAgentForOrder.cashNumbers.length > 0) {
      state.selectedCashNumber = state.selectedAgentForOrder.cashNumbers[0];
    } else {
      state.selectedCashNumber = state.selectedAgentForOrder.phone;
    }

    if (!isFirstAgentSync) {
      state.appId = "";
      state.appUsername = "";
      state.senderPhone = "";
      state.customerName = "";
      state.receiptImage = null;
      state.receiptName = "";
      state.receiptBlob = null;
      state.uploadedImageUrl = "";
      state.uploadProgressStatus = "idle";
      state.manualCopyStatus = false;
    } else {
      isFirstAgentSync = false;
    }
  } else {
    state.selectedCashNumber = "";
  }
}

function autoSelectActiveAgentOnLoad() {
  const activeName = getActiveAgentName();
  if (activeName) {
    const activeAgent = supportAgents.find(
      (a) => normalizeArabicName(a.name) === normalizeArabicName(activeName)
    );
    if (activeAgent) {
      state.selectedAgentForOrder = activeAgent;
      applyAgentSyncEffect();
    }
  }
}

function preloadAllImages() {
  const staticImages = [agencyLogo, vodafoneCashLogo, instapayLogo, cashPlusLogo];
  const agentAvatars = supportAgents.map((agent) => agent.avatar).filter(Boolean);
  const appLogos = rechargeApps
    .map((app) => app.logo)
    .filter((logo) => logo && (logo.startsWith("http") || logo.startsWith("/") || logo.startsWith("data:") || logo.length > 8));

  const uniqueImages = Array.from(new Set([...staticImages, ...agentAvatars, ...appLogos]));
  uniqueImages.forEach((src) => {
    if (src && typeof src === "string") {
      const img = new Image();
      img.src = src;
    }
  });
}

// ---------------------------------------------------------------------
// State transition actions (equivalent to the onClick handlers in JSX)
// ---------------------------------------------------------------------
function actionSelectApp(appId) {
  const app = rechargeApps.find((a) => a.id === appId);
  if (!app) return;
  state.selectedApp = app;
  state.selectedCountry = (app.countries && app.countries.length > 0) ? app.countries[0] : null;
  state.selectedPackage = null;
  state.customAmount = "";
  state.selectedAgentForOrder = null;
  state.successStatus = false;
  state.validationError = null;

  state.appId = "";
  state.appUsername = "";
  state.senderPhone = "";
  state.customerName = "";
  state.receiptImage = null;
  state.receiptName = "";
  state.receiptBlob = null;
  state.uploadedImageUrl = "";
  state.uploadProgressStatus = "idle";
  state.manualCopyStatus = false;

  applyAgentSyncEffect();
  render();
}

function actionDeselectApp() {
  state.selectedApp = null;
  state.selectedPackage = null;
  state.successStatus = false;
  state.validationError = null;
  render();
}

function actionSelectCountry(countryId) {
  if (!state.selectedApp) return;
  const country = state.selectedApp.countries.find((c) => c.id === countryId);
  if (!country) return;
  state.selectedCountry = country;
  state.selectedPackage = null;
  state.customAmount = "";
  state.selectedAgentForOrder = null;
  state.successStatus = false;
  state.senderPhone = "";
  state.customerName = "";
  state.validationError = null;
  applyAgentSyncEffect();
  render();
}

function actionSelectPackage(pkgId) {
  if (!state.selectedCountry) return;
  const pkg = state.selectedCountry.packages.find((p) => p.id === pkgId);
  if (!pkg) return;
  state.selectedPackage = pkg;
  state.selectedAgentForOrder = null;
  state.successStatus = false;
  applyAgentSyncEffect();
  render();
}

function actionCustomAmountInput(val) {
  state.customAmount = val;
  const priceVal = parseFloat(val);
  if (!isNaN(priceVal) && priceVal > 0) {
    const calculatedCoinsNum = calculateCustomCoins(priceVal);
    const customPkg = {
      id: "custom-recharge",
      price: priceVal,
      amount: calculatedCoinsNum.toLocaleString("en-US"),
      currency: (state.selectedCountry && state.selectedCountry.packages[0] && state.selectedCountry.packages[0].currency)
        || (state.selectedCountry && state.selectedCountry.id === "saudi" ? "ريال" : "جنيه")
    };
    if (state.selectedPackage && state.selectedPackage.id === "custom-recharge") {
      state.selectedPackage = customPkg;
    }
  } else if (state.selectedPackage && state.selectedPackage.id === "custom-recharge") {
    state.selectedPackage = null;
  }
  render();
}

function actionActivateCustomPackage() {
  const priceVal = parseFloat(state.customAmount);
  if (!isNaN(priceVal) && priceVal > 0) {
    const calculatedCoinsNum = calculateCustomCoins(priceVal);
    const customPkg = {
      id: "custom-recharge",
      price: priceVal,
      amount: calculatedCoinsNum.toLocaleString("en-US"),
      currency: (state.selectedCountry && state.selectedCountry.packages[0] && state.selectedCountry.packages[0].currency)
        || (state.selectedCountry && state.selectedCountry.id === "saudi" ? "ريال" : "جنيه")
    };
    state.selectedPackage = customPkg;
    state.selectedAgentForOrder = null;
    state.successStatus = false;
    applyAgentSyncEffect();
    render();
  }
}

function actionSelectAgent(phone) {
  const agent = supportAgents.find((a) => a.phone === phone);
  if (!agent) return;
  state.selectedAgentForOrder = agent;
  state.successStatus = false;
  state.validationError = null;
  applyAgentSyncEffect();
  render();
}

function actionDeselectAgent() {
  state.selectedAgentForOrder = null;
  state.successStatus = false;
  state.validationError = null;
  applyAgentSyncEffect();
  render();
}

function actionSetEgyptPaymentMethod(method) {
  state.egyptPaymentMethod = method;
  if (method === "vodafone") {
    if (state.selectedAgentForOrder && state.selectedAgentForOrder.cashNumbers && state.selectedAgentForOrder.cashNumbers.length > 0) {
      state.selectedCashNumber = state.selectedAgentForOrder.cashNumbers[0];
    } else if (state.selectedAgentForOrder) {
      state.selectedCashNumber = state.selectedAgentForOrder.phone;
    }
  } else if (method === "instapay") {
    if (state.selectedAgentForOrder && state.selectedAgentForOrder.instapayPhone) {
      state.selectedCashNumber = state.selectedAgentForOrder.instapayPhone;
    }
  }
  render();
}

function actionSelectCashNumber(num) {
  state.selectedCashNumber = num;
  render();
}

function actionCopyText(text, message) {
  navigator.clipboard.writeText(text);
  alert(message);
}

function actionCopySelectedCash() {
  if (state.selectedCashNumber) {
    navigator.clipboard.writeText(state.selectedCashNumber);
    alert("تم نسخ الرقم المختار بنجاح!");
  }
}

function actionRemoveReceipt() {
  state.receiptImage = null;
  state.receiptName = "";
  state.receiptBlob = null;
  state.uploadedImageUrl = "";
  state.uploadProgressStatus = "idle";
  state.manualCopyStatus = false;
  render();
}

// ---------------------------------------------------------------------
// WhatsApp link + image upload/compression + order submission
// ---------------------------------------------------------------------
function getWhatsAppLink(phoneNumber, message) {
  let cleanPhone = phoneNumber.trim();
  if (cleanPhone.startsWith("01")) {
    cleanPhone = `2${cleanPhone}`;
  } else if (cleanPhone.startsWith("1")) {
    cleanPhone = `20${cleanPhone}`;
  }
  const encodedText = encodeURIComponent(message);
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
}

async function handleImageChange(fileList) {
  if (fileList && fileList[0]) {
    const file = fileList[0];
    state.receiptName = file.name;
    state.uploadProgressStatus = "compressing";
    state.uploadedImageUrl = "";
    state.manualCopyStatus = false;
    render();

    const previewReader = new FileReader();
    previewReader.onload = (event) => {
      if (event.target && event.target.result) {
        state.receiptImage = event.target.result;
        render();
      }
    };
    previewReader.readAsDataURL(file);

    try {
      const compressedBlob = await getCompressedPngBlob(file);
      state.receiptBlob = compressedBlob;

      await copyImageBlobToClipboard(compressedBlob);

      state.uploadProgressStatus = "uploading";
      render();
      const urlLink = await uploadReceiptToTempServer(compressedBlob);
      if (urlLink) {
        state.uploadedImageUrl = urlLink;
        state.uploadProgressStatus = "success";
        render();

        try {
          if (navigator.clipboard) {
            await navigator.clipboard.writeText(urlLink);
            state.manualCopyStatus = true;
            render();
            setTimeout(() => { state.manualCopyStatus = false; render(); }, 3000);
          }
        } catch (clipErr) {
          console.error("Failed to copy link to clipboard automatically:", clipErr);
        }

        handleOrderSubmit(null, urlLink);
      } else {
        state.uploadProgressStatus = "error";
        render();
      }
    } catch (err) {
      console.error("Error processing receipt:", err);
      state.uploadProgressStatus = "error";
      render();
    }
  }
}

function handleOrderSubmit(e, overrideImgUrl) {
  if (e) e.preventDefault();
  if (!state.selectedAgentForOrder) {
    setState({
      validationError: state.selectedCountry.countryName === "السعودية"
        ? "الرجاء تحديد المسؤول أو الموظفة المتصلة لتأكيد الحوالة المصرفية ومراجعة طلبك"
        : "الرجاء تحديد المسؤول أو الموظفة المتصلة الآن لتلقي تحويل فودافون كاش ومراجعة الطلب"
    });
    return;
  }

  const isAgentOnline = state.selectedAgentForOrder.isAlwaysOnline || normalizeArabicName(state.selectedAgentForOrder.name) === normalizeArabicName(getActiveAgentName());
  if (!isAgentOnline) {
    setState({ validationError: `عذراً، ${state.selectedAgentForOrder.role || "الموظفة"} ${state.selectedAgentForOrder.name} غير متاحة حالياً لأنها خارج أوقات عملها الرسمية. يرجى الذهاب للأعلى واختيار المتاح حالياً لتلقي كود المعاملة وشحن حسابك تلقائياً فورا!` });
    return;
  }
  if (!state.appId.trim()) {
    setState({ validationError: "الرجاء كتابة رقم المعرف المالي (ID) الخاص بك بدقة" });
    return;
  }
  if (!state.appUsername.trim()) {
    setState({ validationError: "الرجاء تحديد الاسم المستعار المعرف داخل التطبيق لضمان المطابقة الكلية" });
    return;
  }
  if (!state.senderPhone.trim()) {
    setState({
      validationError: state.selectedCountry.countryName === "السعودية"
        ? "الرجاء كتابة رقم الحوالة البنكية أو الرقم المرجعي للتحويل لتأكيد المعاملة"
        : state.selectedCountry.countryName === "المغرب"
        ? "الرجاء كتابة الرقم المرجعي للعملية أو رمز الحوالة (التحويل المالي)"
        : "الرجاء كتابة رقم محفظة فودافون كاش التي تم تحويل المبلغ منها"
    });
    return;
  }
  if (state.selectedCountry.countryName === "مصر") {
    const isDigitsOnly = /^[0-9]+$/.test(state.senderPhone.trim());
    if (!isDigitsOnly || state.senderPhone.trim().length !== 11) {
      setState({ validationError: "رقم محفظة فودافون كاش في مصر يجب أن يتكون من 11 رقماً بالضبط دون مسافات أو رموز (مثال: 01012345678)" });
      return;
    }
  }
  if (!state.customerName.trim()) {
    setState({
      validationError: state.selectedCountry.countryName === "السعودية"
        ? "الرجاء كتابة اسم المحول للمطابقة الماليّة"
        : state.selectedCountry.countryName === "المغرب"
        ? "الرجاء كتابة اسم المحوّل للمطابقة الماليّة"
        : "الرجاء كتابة اسم صاحب المحفظة المحول لتسهيل المراجعة المالية"
    });
    return;
  }
  if (!state.receiptImage) {
    setState({ validationError: "يرجى إرفاق صورة إيصال التحويل (لقطة الشاشة السكرين شوت)" });
    return;
  }
  if (state.uploadProgressStatus === "compressing" || state.uploadProgressStatus === "uploading") {
    setState({ validationError: "يرجى الانتظار لحين اكتمال معالجة ورفع صورة إيصال التحويل للحصول على الرابط ⏳" });
    return;
  }

  state.validationError = null;

  if (state.receiptBlob) {
    copyImageBlobToClipboard(state.receiptBlob);
  }

  const selectedApp = state.selectedApp;
  const selectedCountry = state.selectedCountry;
  const selectedPackage = state.selectedPackage;
  const selectedAgentForOrder = state.selectedAgentForOrder;
  const appId = state.appId;
  const appUsername = state.appUsername;
  const senderPhone = state.senderPhone;
  const customerName = state.customerName;
  const selectedCashNumber = state.selectedCashNumber;
  const egyptPaymentMethod = state.egyptPaymentMethod;

  let formattedMessage = "";
  if (selectedCountry.countryName === "السعودية") {
    formattedMessage = `طلب شحن جديد لوكالة الجوكر المعتمدة 🎖️

التطبيق/الخدمة: [ ${selectedApp.name} ]

الدوله: [ ${selectedCountry.countryName} ]

الباقه المطلوبة: [ ${selectedPackage.amount} كوينز ]
القيمة المستحقة للتحويل: [ ${selectedPackage.price} ${selectedPackage.currency} ]

الشحن داخل تطبيق: [ ${selectedApp.name} ]
ID: [ ${appId.trim()} ]
اسم الحساب المعرّف: [ ${appUsername.trim()} ]

طريقة التحويل: [ بنك الاستثمار السعودي (مؤسسة ماهر عيد صلاح الاحمدي) ]
رقم الحوالة البنكية / مرجع التحويل: [ ${senderPhone.trim()} ]
اسم المحوّل: [ ${customerName.trim()} ]

تم إرفاق صورة ولقطة شاشة إثبات التحويل المصرفي بنجاح مالي تام ✅`;
  } else if (selectedCountry.countryName === "المغرب") {
    formattedMessage = `طلب شحن جديد لوكالة الجوكر المعتمدة 🎖️

التطبيق/الخدمة: [ ${selectedApp.name} ]

الدوله: [ ${selectedCountry.countryName} ]

الباقه المطلوبة: [ ${selectedPackage.amount} كوينز ]
القيمة المستحقة للتحويل: [ ${selectedPackage.price} ${selectedPackage.currency} ]

الشحن داخل تطبيق: [ ${selectedApp.name} ]
ID: [ ${appId.trim()} ]
اسم الحساب المعرّف: [ ${appUsername.trim()} ]

طريقة التحويل: [ كاش بلاس / التحويل المالي المعتمد بالمغرب ]
الرقم المرجعي للعملية / رمز الحوالة: [ ${senderPhone.trim()} ]
اسم المحوّل: [ ${customerName.trim()} ]

تم إرفاق صورة ولقطة شاشة إثبات التحويل المالي بالمغرب بنجاح ✅`;
  } else {
    const isInstapay = selectedCountry.countryName === "مصر" && egyptPaymentMethod === "instapay";
    formattedMessage = `طلب شحن جديد لوكالة الجوكر المعتمدة 🎖️

التطبيق/الخدمة: [ ${selectedApp.name} ]

الدوله: [ ${selectedCountry.countryName} ]

الباقه المطلوبة: [ ${selectedPackage.amount} كوينز ]
القيمة المستحقة للتحويل: [ ${selectedPackage.price} ${selectedPackage.currency} ]

الشحن داخل تطبيق: [ ${selectedApp.name} ]
ID: [ ${appId.trim()} ]
اسم الحساب المعرّف: [ ${appUsername.trim()} ]

${isInstapay
  ? `طريقة التحويل: [ انستا باي - Instapay ⚡ ]
الحساب المستلم (انستا باي ${selectedAgentForOrder.role ? "مسؤول الإدارة" : "الموظفة"} ${selectedAgentForOrder.name}): [ ${selectedCashNumber} ]
معرف / رقم حساب المحوّل منه: [ ${senderPhone.trim()} ]`
  : `الرقم المستلم (${selectedCountry.countryName === "المغرب" ? "تحويل" : "كاش"} ${selectedAgentForOrder.role ? "مسؤول الإدارة" : "الموظفة"} ${selectedAgentForOrder.name}): [ ${selectedCashNumber} ]
رقم الهاتف المحوّل منه: [ ${senderPhone.trim()} ]`
}
اسم صاحب المحفظة المحوّل: [ ${customerName.trim()} ]

تم إرفاق صورة ولقطة شاشة إثبات التحويل ${selectedCountry.countryName === "المغرب" ? "المالي" : isInstapay ? "عبر انستا باي" : "لـ فودافون كاش"} بنجاح ✅`;
  }

  const activeImageUrl = overrideImgUrl || state.uploadedImageUrl;
  if (activeImageUrl) {
    formattedMessage += `\n\n🔗 رابط صورة إيصال التحويل للمعاينة المباشرة السريعة:\n${activeImageUrl}`;
  } else {
    formattedMessage += `\n\n📋 (ملاحظة: لقد تم نسخ صورة الفاتورة إلى الحافظة تلقائياً! يرجى عمل لصق Paste في الواتساب لتضمين الصورة مباشرة داخل الشات)`;
  }

  if (appId.trim()) {
    formattedMessage += `\n\nID: (${appId.trim()})`;
  }

  const whatsappUrl = getWhatsAppLink(selectedAgentForOrder.phone, formattedMessage);
  window.open(whatsappUrl, "_blank");
  state.successStatus = true;
  render();
}

// ---------------------------------------------------------------------
// Floating gold coin tap (mobile mini game)
// ---------------------------------------------------------------------
function handleCoinTap(clientX, clientY) {
  if (clientX === 0 && clientY === 0) return;

  const nextScore = state.mobileCoinsScore + 1;
  state.mobileCoinsScore = nextScore;
  try {
    localStorage.setItem("joker_gold_score_tap", String(nextScore));
  } catch {}

  const newId = Date.now();
  const pArray = [
    { id: newId + 1, x: clientX, y: clientY },
    { id: newId + 2, x: clientX - 15, y: clientY - 10 },
    { id: newId + 3, x: clientX + 15, y: clientY - 10 },
  ];
  state.tapParticles = [...state.tapParticles, ...pArray];
  render();

  setTimeout(() => {
    state.tapParticles = state.tapParticles.filter((p) => p.id !== newId + 1 && p.id !== newId + 2 && p.id !== newId + 3);
    render();
  }, 1000);
}

// =====================================================================
// RENDERING (1:1 structural port of the JSX returned by App())
// =====================================================================

function renderSidebar() {
  const s = state;
  return `
  <aside class="fixed top-0 bottom-0 right-0 z-50 w-[280px] bg-[#090724] border-l border-indigo-950/80 p-6 flex flex-col justify-between transform transition-transform duration-300 ${s.mobileSidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}">
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl overflow-hidden shadow-md border border-amber-400 bg-slate-900 flex items-center justify-center shrink-0">
            <img src="${agencyLogo}" alt="لوجو الوكالة" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
          </div>
          <div>
            <h1 class="text-sm font-black text-white font-sans"><span>وكالة اسـJokerـلام</span></h1>
            <p class="text-[9px] text-slate-400 font-bold">المنصة الآمنة للشحن الفوري</p>
          </div>
        </div>
        <button data-action="close-sidebar" class="p-1 rounded bg-indigo-950 text-slate-400 hover:text-white lg:hidden">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-4 bg-[#110e2d]/65 border border-amber-500/20 rounded-2xl text-center space-y-2">
        <div class="w-10 h-10 rounded-full bg-[#06041a] border border-[#D4AF37]/35 flex items-center justify-center mx-auto shadow-sm">
          <i data-lucide="award" class="w-5 h-5 text-[#D4AF37]"></i>
        </div>
        <div>
          <h4 class="text-[11px] text-[#D4AF37] font-black uppercase tracking-wider">وكالة اسـJokerـلام</h4>
          <p class="text-[9px] text-slate-400 mt-1 leading-relaxed">الوكيل الرسمي المعتمد للشحن الفوري</p>
        </div>
      </div>

      <nav class="space-y-2">
        <button data-action="nav-home" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-right ${!s.selectedApp ? "bg-[#1d1948] text-white border-r-4 border-amber-400" : "text-slate-400 hover:text-white hover:bg-indigo-950/40"}">
          <i data-lucide="home" class="w-4 h-4 text-amber-400"></i>
          <span>الرئيسية</span>
        </button>

        <button data-action="open-about" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-slate-400 hover:text-white hover:bg-indigo-950/40 transition-all text-right">
          <i data-lucide="info" class="w-4 h-4 text-emerald-400"></i>
          <span>من نحن</span>
        </button>

        <button data-action="nav-support" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold text-slate-400 hover:text-white hover:bg-rose-950/20 hover:text-rose-400 transition-all text-right">
          <i data-lucide="help-circle" class="w-4 h-4 text-rose-500"></i>
          <span>الشكاوى والدعم الفني</span>
        </button>
      </nav>
    </div>

    <div class="pt-4 border-t border-indigo-950/40 text-center">
      <p class="text-[10px] text-zinc-500 font-sans">لوكالة اسـJokerـلام المعتمدة ٢٠٢٦ ©</p>
    </div>
  </aside>

  ${s.mobileSidebarOpen ? `<div data-action="close-sidebar" class="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"></div>` : ``}
  `;
}

function renderHeader() {
  const s = state;
  return `
  <header class="sticky top-0 z-30 ${s.darkMode ? "bg-[#07051f]/90" : "bg-white/95 text-stone-900 border-stone-200"} backdrop-blur-md border-b ${s.darkMode ? "border-indigo-950/60" : "border-stone-200"} shadow-lg px-4 md:px-8 py-3.5 flex flex-row-reverse lg:flex-row items-center justify-between">
    <div class="flex items-center gap-2">
      <i data-lucide="zap" class="w-4 h-4 text-amber-400 fill-amber-400"></i>
      <span class="font-sans font-black text-xs md:text-sm tracking-widest uppercase">وكالة اسـJokerـلام للشحن الرقمي</span>
    </div>
    <div class="flex items-center gap-3">
      <button data-action="toggle-sidebar" class="p-2 rounded-xl border ${s.darkMode ? "bg-indigo-950/65 border-indigo-900 text-slate-300" : "bg-stone-50 border-stone-200 text-stone-700"} hover:text-white transition-all lg:hidden">
        <i data-lucide="menu" class="w-4 h-4"></i>
      </button>
      <button data-action="open-about" class="p-2 rounded-xl border ${s.darkMode ? "bg-indigo-950/65 border-indigo-900 text-slate-300" : "bg-stone-50 border-stone-200 text-stone-700"} hover:text-white transition-all" title="عن الوكالة والمطور">
        <i data-lucide="user" class="w-4 h-4"></i>
      </button>
    </div>
  </header>
  `;
}

function renderBanner() {
  return `
  <section class="relative overflow-hidden rounded-3xl border border-indigo-900/50 shadow-2xl bg-[#04021a] min-h-[140px] sm:min-h-[180px] md:min-h-[220px] lg:min-h-[260px] flex items-center justify-center">
    <div class="absolute inset-0 z-0 bg-cover bg-center" style="background-image:url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop')"></div>
    <div class="absolute inset-0 bg-gradient-to-t from-[#06041a] via-[#06041a]/85 to-indigo-950/30 z-1"></div>
    <div class="relative z-10 text-center px-4 py-6 md:py-10 space-y-3 max-w-xl mx-auto">
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/90 border border-[#D4AF37]/35 text-[10px] text-[#D4AF37] font-black uppercase tracking-wider">
        <i data-lucide="sparkles" class="w-3 h-3 text-[#D4AF37] animate-spin"></i>
        <span>شحن أوتوماتيكي ومضمون بنسبة 100%</span>
      </span>
      <h2 class="text-lg sm:text-xl md:text-2xl lg:text-3xl font-black text-white leading-snug">الوكالة الرسمية المعتمدة لشحن كوينز التطبيقات</h2>
      <p class="text-[10px] sm:text-xs text-slate-300 leading-relaxed font-sans max-w-lg mx-auto">اكتشف تجربة شحن الكوينز المباشرة والفورية بالآي دي فور رفع معاملتك المالية لـ فودافون كاش دون تأخير وبأمان تام.</p>
    </div>
    <div class="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"></div>
  </section>
  `;
}

function renderWizard() {
  const s = state;
  return `
  <div class="bg-[#0b0830]/85 border border-indigo-950/80 rounded-2xl p-4 shadow-xl select-none relative overflow-hidden backdrop-blur-sm">
    <div class="absolute top-0 right-0 w-[80px] h-[80px] bg-[#D4AF37]/5 blur-[25px] rounded-full pointer-events-none"></div>
    <div class="flex items-center justify-between gap-2 max-w-lg mx-auto overflow-x-auto scrollbar-none font-sans py-1 relative z-10">
      <div class="flex flex-col items-center gap-1 shrink-0 text-center">
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border transition-all duration-300 ${s.selectedApp ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-950/25" : "bg-[#D4AF37]/25 border-[#D4AF37] text-white scale-105 gold-pulse-glow"}">
          ${s.selectedApp ? "✓" : "١"}
        </div>
        <span class="text-[10px] font-black ${s.selectedApp ? "text-emerald-400" : "text-[#D4AF37]"}">اختر التطبيق</span>
      </div>

      <div class="h-[1px] flex-1 min-w-[20px] transition-all duration-500 mx-1 ${s.selectedApp ? "bg-emerald-500" : "bg-indigo-950/60"}"></div>

      <div class="flex flex-col items-center gap-1 shrink-0 text-center">
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border transition-all duration-300 ${s.selectedPackage ? "bg-emerald-600 border-emerald-500 text-white" : (s.selectedApp ? "bg-[#D4AF37]/25 border-[#D4AF37] text-white scale-105 gold-pulse-glow" : "bg-indigo-950/50 border-indigo-950 text-slate-500")}">
          ${s.selectedPackage ? "✓" : "٢"}
        </div>
        <span class="text-[10px] font-black ${s.selectedPackage ? "text-emerald-400" : (s.selectedApp ? "text-[#D4AF37]" : "text-slate-500")}">حدد باقة كوينز</span>
      </div>

      <div class="h-[1px] flex-1 min-w-[20px] transition-all duration-500 mx-1 ${s.selectedPackage ? "bg-emerald-500" : "bg-indigo-950/60"}"></div>

      <div class="flex flex-col items-center gap-1 shrink-0 text-center">
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border transition-all duration-300 ${s.successStatus ? "bg-emerald-600 border-emerald-500 text-white" : (s.selectedPackage ? "bg-[#D4AF37]/25 border-[#D4AF37] text-white scale-105 gold-pulse-glow" : "bg-indigo-950/50 border-indigo-950 text-slate-500")}">
          ${s.successStatus ? "✓" : "٣"}
        </div>
        <span class="text-[10px] font-black ${s.successStatus ? "text-emerald-400" : (s.selectedPackage ? "text-[#D4AF37]" : "text-slate-500")}">تأكيد مع الموظفة</span>
      </div>
    </div>
  </div>
  `;
}

function renderWelcomeSearch() {
  const s = state;
  return `
  <div class="text-center space-y-4">
    <div class="space-y-2">
      <h3 class="text-base md:text-lg font-black ${s.darkMode ? "text-[#D4AF37]" : "text-stone-800"} flex items-center justify-center gap-2">
        <i data-lucide="shield-check" class="w-5 h-5 text-[#D4AF37]"></i>
        <span>مرحباً بكم في بوابة وكالة اسـJokerـلام لشحن التطبيقات فـقـط</span>
      </h3>
      <p class="text-xs text-slate-400 font-sans max-w-md mx-auto leading-relaxed">يرجى اختيار التطبيق الذي ترغب في شحن الكوينز الخاص به للبدء في تعبئة النموذج واختر طريقة التحويل:</p>
    </div>

    <div class="max-w-xl mx-auto relative group px-2">
      <div class="absolute inset-y-0 right-6 flex items-center pointer-events-none">
        <i data-lucide="search" class="w-4 h-4 text-[#AA7C11]"></i>
      </div>
      <input
        id="search-input"
        type="text"
        placeholder="بحث عن تطبيق المراد شحنه بالكوينز..."
        value="${esc(s.searchQuery)}"
        class="w-full ${s.darkMode ? "bg-[#0b0830] border-indigo-950 text-white" : "bg-white border-stone-200 text-stone-900"} focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 rounded-full py-3 pr-11 pl-12 text-base md:text-sm placeholder-slate-400 focus:outline-none transition-all font-sans text-right border"
      />
      ${s.searchQuery ? `
      <button data-action="clear-search" class="absolute inset-y-0 left-6 flex items-center text-slate-400 hover:text-white transition-colors">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>` : ``}
    </div>
  </div>
  `;
}

function renderAppCard(app) {
  const s = state;
  const hasImgLogo = (app.logo.startsWith("http") || app.logo.startsWith("/") || app.logo.startsWith("data:") || app.logo.length > 8);
  return `
    <button data-action="select-app" data-app-id="${app.id}"
      class="flex flex-col items-center justify-between p-3.5 sm:p-6 ${s.darkMode ? "bg-gradient-to-b from-[#0b0830] to-[#070524]" : "bg-white"} border ${app.outOfStock ? (s.darkMode ? "border-red-950/50" : "border-red-100") : (s.darkMode ? "border-indigo-950/80" : "border-stone-200")} hover:border-${app.outOfStock ? "red-500" : "[D4AF37]"} hover:shadow-2xl hover:shadow-${app.outOfStock ? "red-500/10" : "[D4AF37]/10"} rounded-2xl sm:rounded-3xl hover:-translate-y-1.5 active:scale-[0.97] transition-all duration-300 ease-out text-center relative overflow-hidden group outline-none shadow-md h-full min-h-[225px] sm:min-h-[270px] animate-shimmer">
      ${app.outOfStock ? `
      <div class="absolute top-2.5 right-2.5 z-10 bg-red-950/80 border border-red-500/40 text-red-400 font-sans text-[8px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-md animate-pulse">نفدت الكمية</div>
      ` : ``}
      <div class="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-tr from-[#D4AF37]/10 to-transparent blur-xl pointer-events-none rounded-full group-hover:scale-150 transition-transform duration-500"></div>

      <div class="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#06041a] border ${app.outOfStock ? "border-red-950" : "border-[#D4AF37]/35"} flex items-center justify-center text-3xl sm:text-5xl mb-2 sm:mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 group-hover:border-${app.outOfStock ? "red-500" : "[D4AF37]"} transition-all duration-300 overflow-hidden shrink-0 aspect-square">
        ${hasImgLogo
          ? `<img src="${app.logo}" alt="${esc(app.name)}" class="w-full h-full object-cover rounded-full aspect-square transition-transform duration-500 group-hover:scale-110" referrerpolicy="no-referrer" />`
          : app.logo}
      </div>

      <div class="space-y-0.5 sm:space-y-1">
        <span class="font-black text-xs sm:text-base md:text-lg tracking-wide block group-hover:text-${app.outOfStock ? "red-400" : "[D4AF37]"} transiton-colors duration-200 ${s.darkMode ? "text-white" : "text-stone-900"}">${esc(app.name)}</span>
        <span class="text-[9px] sm:text-xs text-slate-400 block max-w-xs px-1 line-clamp-2">${esc(app.description || "شحن مباشر 24 ساعة للوكالة")}</span>
      </div>

      ${app.outOfStock ? `
      <span class="mt-2.5 sm:mt-4 w-full py-2 sm:py-2.5 bg-red-950/20 text-[9px] sm:text-xs text-red-400 border border-red-950 rounded-lg sm:rounded-xl group-hover:bg-red-650 group-hover:text-white font-extrabold flex items-center justify-center gap-1.5 leading-none transition-all duration-300 shadow-md font-sans">
        <span>غير متاح شحن حالياً</span>
      </span>` : `
      <span class="mt-2.5 sm:mt-4 w-full py-2 sm:py-2.5 bg-[#06041a] text-[10px] sm:text-xs text-[#D4AF37] border border-indigo-950/80 rounded-lg sm:rounded-xl group-hover:bg-[#D4AF37] group-hover:text-black font-extrabold flex items-center justify-center gap-1 sm:gap-1.5 leading-none transition-all duration-300 shadow-md font-sans group-hover:scale-[1.02] group-active:scale-95">
        <span>اشحن الآن</span>
        ${GoldCoin({ className: "w-3 sm:w-3.5 h-3 sm:h-3.5 transition-transform", isTiny: true })}
      </span>`}
    </button>
  `;
}

function renderSelectedAppDetail() {
  const s = state;
  const app = s.selectedApp;
  const hasImgLogo = (app.logo.startsWith("http") || app.logo.startsWith("/") || app.logo.startsWith("data:") || app.logo.length > 8);

  let body = "";
  if (app.outOfStock) {
    body = `
    <div class="bg-[#0a072d] p-6 sm:p-8 border border-red-950 rounded-2xl text-center space-y-4 shadow-xl">
      <div class="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto animate-bounce">
        <i data-lucide="alert-circle" class="w-8 h-8 text-red-500"></i>
      </div>
      <div class="space-y-1.5">
        <h4 class="text-base sm:text-lg font-black text-red-400">نفدت الكمية وغير متاح شحن حالياً</h4>
        <p class="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto font-sans">
          عذراً منكم، شحن كوينز تطبيق <strong class="text-white">${esc(app.name)}</strong> غير متوفر حالياً بسبب نفاد كمية الكود والكوينز من المخزن.
        </p>
      </div>
      <button data-action="deselect-app" class="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black text-xs font-black rounded-xl transition-all shadow-md focus:outline-none">
        تصفح بقية التطبيقات المتاحة للشحن
      </button>
    </div>`;
  } else {
    const countryButtons = app.countries.map((country) => `
      <button data-action="select-country" data-country-id="${country.id}"
        class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs md:text-sm font-bold transition-all outline-none ${s.selectedCountry && s.selectedCountry.id === country.id ? "bg-[#D4AF37]/10 border-[#D4AF37] text-white" : "bg-[#06041a] border-indigo-950 text-slate-400 hover:text-slate-200"}">
        <span class="text-base leading-none">${country.flag}</span>
        <span>${esc(country.countryName)}</span>
      </button>
    `).join("");

    const packageButtons = (s.selectedCountry ? s.selectedCountry.packages : []).map((pkg) => `
      <button data-action="select-package" data-package-id="${pkg.id}"
        class="flex items-center justify-between p-3.5 border text-right transition-all duration-300 ease-out outline-none rounded-xl hover:-translate-y-0.5 active:scale-[0.99] group/pkg ${s.selectedPackage && s.selectedPackage.id === pkg.id ? "bg-gradient-to-l from-[#0e073c] to-indigo-950 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.18)] ring-1 ring-[#D4AF37]/35 scale-[1.01]" : "bg-[#06041a] border-indigo-950/60 hover:border-indigo-500/50 hover:bg-[#0c0933]/40"}">
        <div class="flex items-center gap-3">
          ${GoldCoin({ className: "w-9 h-9 transition-transform duration-300 group-hover/pkg:scale-110" })}
          <div>
            <div class="font-extrabold text-sm text-white flex items-center gap-1.5">
              <span>${esc(pkg.amount)}</span>
              <span class="font-black text-[10px] bg-[#D4AF37]/10 px-2 py-0.5 rounded transition-all ${s.selectedPackage && s.selectedPackage.id === pkg.id ? "text-amber-300 bg-amber-500/20" : "text-[#D4AF37]"}">كوينز</span>
            </div>
            <p class="text-[9px] text-zinc-400 mt-0.5">شحن آمن وفوري بالآي دي</p>
          </div>
        </div>
        <div class="text-left font-sans">
          <span class="text-[9px] text-slate-400 block font-bold">القيمة الحالية</span>
          <span class="text-xs sm:text-sm font-black text-[#D4AF37] group-hover/pkg:text-white transition-colors">${pkg.price} ${esc(pkg.currency)}</span>
        </div>
      </button>
    `).join("");

    const customAmountNum = parseFloat(s.customAmount);
    const hasValidCustom = s.customAmount && customAmountNum > 0;

    body = `
    <div class="space-y-4 bg-[#0a072d] p-4 border border-indigo-950 rounded-2xl shadow-lg">
      <div class="space-y-2">
        <label class="text-xs text-slate-300 font-bold block">١. اختر الدولة التابع لها الحساب:</label>
        <div class="grid grid-cols-2 gap-2">${countryButtons}</div>
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <label class="text-xs text-slate-300 font-bold block">٢. باقات الكوينز المتوفرة للشحن (${s.selectedCountry ? esc(s.selectedCountry.countryName) : ""}):</label>
          <span class="text-[10px] text-[#D4AF37] font-sans font-extrabold bg-[#D4AF37]/10 px-2 py-0.5 rounded-md border border-[#D4AF37]/30 uppercase">عملة ${s.selectedCountry ? esc(s.selectedCountry.currency) : ""}</span>
        </div>
        <div class="grid grid-cols-1 gap-2">${packageButtons}</div>
      </div>

      <div class="mt-5 p-4 border rounded-2xl transition-all duration-300 ${s.selectedPackage && s.selectedPackage.id === "custom-recharge" ? "bg-gradient-to-l from-[#0e073c] to-indigo-950 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.18)] ring-1 ring-[#D4AF37]/35" : "bg-[#06041a] border-indigo-950/60 hover:border-indigo-500/30"}">
        <div class="flex items-center gap-2 mb-3">
          <i data-lucide="calculator" class="w-5 h-5 text-[#D4AF37]"></i>
          <div>
            <h4 class="text-xs sm:text-sm font-extrabold text-white">قسم الشحن المخصص</h4>
            <p class="text-[10px] text-slate-400 font-sans">اكتب أي مبلغ مالي لحساب كمية الكوينز المقابلة وتفعيل باقة خاصة بك.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3">
          <div class="space-y-1.5 text-right">
            <label class="text-[11px] text-zinc-300 font-bold block">المبلغ المراد شحنه (${s.selectedCountry ? esc(s.selectedCountry.currency) : ""}):</label>
            <div class="relative">
              <input id="custom-amount-input" type="text" inputmode="decimal" autocomplete="off" placeholder="أدخل المبلغ هنا (مثال: 150)" value="${esc(s.customAmount)}"
                class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-650 font-sans pr-3 pl-12" />
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#D4AF37] bg-[#D4AF37]/10 px-2 py-0.5 rounded border border-[#D4AF37]/20">${s.selectedCountry ? esc(s.selectedCountry.currency) : ""}</span>
            </div>
          </div>

          ${hasValidCustom ? `
          <div class="p-3 bg-slate-950/60 rounded-xl border border-indigo-950 text-right space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-[10px] text-zinc-400 font-bold">الكمية المقدرة تلقائياً:</span>
              <span class="text-[9px] bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-bold px-1.5 py-0.5 rounded">حساب ديناميكي ذكي ✓</span>
            </div>
            <div class="flex items-center gap-2">
              ${GoldCoin({ className: "w-6 h-6 shrink-0" })}
              <div class="text-white font-extrabold text-sm sm:text-base flex items-baseline gap-1">
                <span class="text-[#D4AF37] text-lg font-black">${calculateCustomCoins(customAmountNum).toLocaleString("en-US")}</span>
                <span class="text-xs text-zinc-400">كوينز للتطبيق</span>
              </div>
            </div>

            <button type="button" data-action="activate-custom"
              class="w-full py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer outline-none ${s.selectedPackage && s.selectedPackage.id === "custom-recharge" ? "bg-emerald-500 hover:bg-emerald-600 text-black shadow-lg shadow-emerald-500/15" : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black shadow-md"}">
              ${s.selectedPackage && s.selectedPackage.id === "custom-recharge" ? `<span>✓ تم اعتماد وتنشيط المبلغ المخصص</span>` : `<span>✓ اعتماد وشحن هذا المبلغ المخصص</span>`}
            </button>
          </div>` : ``}
        </div>
      </div>
    </div>`;
  }

  return `
  <div class="space-y-4">
    <div class="bg-gradient-to-l from-indigo-950 to-[#0e073c] border border-indigo-900 p-4 rounded-2xl flex flex-col xs:flex-row items-center gap-4 relative">
      <div class="w-14 h-14 bg-indigo-905 rounded-full flex items-center justify-center text-3xl border border-[#D4AF37]/30 shadow-md overflow-hidden shrink-0 aspect-square">
        ${hasImgLogo ? `<img src="${app.logo}" alt="${esc(app.name)}" class="w-full h-full object-cover rounded-full aspect-square" referrerpolicy="no-referrer" />` : app.logo}
      </div>
      <div class="flex-1 text-center xs:text-right">
        <span class="text-[9px] bg-amber-500/15 text-[#D4AF37] px-2.5 py-0.5 rounded-full font-bold border border-[#D4AF37]/20 uppercase">شحن مباشر معتمد</span>
        <h3 class="text-base font-black text-white mt-1">${esc(app.name)}</h3>
        <p class="text-xs text-slate-400 mt-1">يرجى تحديد دولتك وتصفح الباقات لشحن حساب كوينز بالأسفل.</p>
      </div>
      <button data-action="deselect-app" class="px-3 py-1.5 text-xs bg-indigo-950 border border-indigo-900 rounded-lg text-slate-300 hover:text-white hover:border-[#D4AF37]/40 transition-colors flex items-center gap-1 font-bold mt-2 xs:mt-0">
        <i data-lucide="arrow-right" class="w-4 h-4 text-[#AA7C11]"></i>
        <span>تغيير</span>
      </button>
    </div>

    ${body}
  </div>`;
}

function renderAppsSection() {
  const s = state;
  if (!s.selectedApp) {
    const filteredApps = getFilteredApps();
    if (filteredApps.length > 0) {
      return `<section class="space-y-4"><div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 max-w-3xl md:max-w-5xl mx-auto">
        ${filteredApps.map(renderAppCard).join("")}
      </div></section>`;
    } else {
      return `<section class="space-y-4"><div class="p-8 text-center bg-[#070524] border border-indigo-950 rounded-2xl max-w-md mx-auto">
        <p class="text-slate-400 text-xs">عذراً، لم نجد أي تطبيق يتوافق مع "<strong>${esc(s.searchQuery)}</strong>".</p>
      </div></section>`;
    }
  }
  return `<section class="space-y-4">${renderSelectedAppDetail()}</section>`;
}

function renderAgentSection() {
  const s = state;
  if (!(s.selectedApp && s.selectedPackage)) return "";

  const activeName = getActiveAgentName();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  let content = "";
  if (s.selectedAgentForOrder) {
    const agent = s.selectedAgentForOrder;
    const isOnline = agent.isAlwaysOnline || normalizeArabicName(agent.name) === normalizeArabicName(activeName);
    let statusHtml = "";
    if (agent.isAlwaysOnline) {
      statusHtml = `<p class="text-[9px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
        <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        متاح 24/7 للرد وإدارة شحناتك (الرد المتوقع خلال 30-60 دقيقة)
      </p>`;
    } else if (isOnline) {
      statusHtml = `<p class="text-[9px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
        <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        جاهزة لتلقي تحويلك الفوري بكود المعاملة وشحن حسابك فوراً
      </p>`;
    } else {
      statusHtml = `<p class="text-[9px] text-rose-450 font-bold flex items-center gap-1 mt-0.5 animate-pulse">
        <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-rose-450 shrink-0"></i>
        غير متاحة حالياً (خارج أوقات العمل الرسمية)
      </p>`;
    }

    content = `
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-tr from-[#FFF176]/15 to-[#D4AF37]/10 border border-[#D4AF37] shadow-lg">
      <div class="flex items-center gap-3.5">
        <div class="w-14 h-14 rounded-full bg-[#09072a] border-2 border-[#D4AF37] overflow-hidden shadow-md">
          <img src="${agent.avatar}" alt="${esc(agent.name)}" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
        </div>
        <div class="text-right">
          <span class="text-[10px] text-amber-400 font-extrabold block mb-0.5">${agent.role ? "الإدارة المحددة لخدمتك الآن:" : "الموظفة المحددة لخدمتك الآن:"}</span>
          <h4 class="text-sm font-black text-white">${esc(agent.name)}</h4>
          ${statusHtml}
        </div>
      </div>
      <button type="button" data-action="deselect-agent" class="flex items-center gap-1.5 px-4 py-2 bg-indigo-950 hover:bg-indigo-900 border border-[#D4AF37]/30 text-[#D4AF37] hover:text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer outline-none shadow-md space-x-1">
        <span>تبديل ${agent.role || "الموظفة"}</span>
      </button>
    </div>`;
  } else {
    const cards = supportAgents.map((agent) => {
      const isOnline = agent.isAlwaysOnline || normalizeArabicName(agent.name) === normalizeArabicName(activeName);
      const agentRawShifts = SHIFTS.filter(sh => normalizeArabicName(sh.agent) === normalizeArabicName(agent.name));
      const localizedShifts = agentRawShifts.map(sh => convertEgyptShiftRangeToLocal(sh.start, sh.end));

      return `
      <button type="button" data-action="select-agent" data-agent-phone="${agent.phone}"
        class="p-3.5 rounded-2xl text-xs font-black tracking-wide transition-all duration-350 border text-center flex flex-col items-center justify-center gap-3 relative overflow-hidden group outline-none select-none ${isOnline ? "bg-[#090730]/90 text-white border-[#D4AF37]/65 shadow-[0_4px_20px_rgba(212,175,55,0.08)] hover:border-[#D4AF37] hover:-translate-y-1" : "bg-slate-950/45 text-slate-450 border-indigo-950/60 opacity-65 hover:opacity-90 hover:border-indigo-900/40"}">
        ${agent.role ? `<div class="absolute top-1.5 left-1.5 z-10 bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-amber-300 text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-md">${esc(agent.role)}</div>` : ``}

        <div class="w-12 h-12 rounded-full overflow-hidden relative transition-all duration-300 ${isOnline ? "border-2 border-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.25)] scale-105" : "border border-indigo-950/70 opacity-80"}">
          <img src="${agent.avatar}" alt="${esc(agent.name)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${isOnline ? "" : "grayscale"}" referrerpolicy="no-referrer" />
          ${isOnline
            ? `<span class="absolute bottom-0 right-1 w-3 h-3 bg-emerald-500 border border-slate-950 rounded-full shadow-lg z-20 animate-pulse"></span>`
            : `<span class="absolute bottom-0 right-1 w-3 h-3 bg-zinc-650 border border-slate-950 rounded-full shadow-lg z-20"></span>`}
        </div>

        <div class="space-y-1.5 w-full">
          <span class="block font-black text-sm truncate max-w-[100px] mx-auto ${isOnline ? "text-[#D4AF37]" : "text-slate-400 font-bold"}">${esc(agent.name)}</span>
          ${isOnline
            ? `<span class="block text-[9px] text-emerald-400 font-extrabold flex items-center justify-center gap-1 animate-pulse"><span class="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span><span>متصل الآن ونشط</span></span>`
            : `<span class="block text-[9px] text-zinc-500 font-bold flex items-center justify-center gap-1"><span class="w-1.5 h-1.5 bg-zinc-600 rounded-full"></span><span>غير متصل حالياً</span></span>`}

          <div class="text-[8px] font-bold text-center pt-2 mt-2 border-t border-indigo-950/50 space-y-1">
            ${agent.isAlwaysOnline
              ? `<span class="block text-emerald-400 font-extrabold">متاح على مدار الساعة (24/7)</span>${agent.notes ? `<span class="block text-amber-400 font-black text-[7.5px] leading-snug">${esc(agent.notes)}</span>` : ``}`
              : `<span class="block text-slate-500">مواعيد العمل (بتوقيتك):</span>${
                  localizedShifts.length > 0
                    ? localizedShifts.map(sh => `<span class="block px-1.5 py-0.5 rounded text-[8px] truncate leading-normal ${isOnline ? "bg-[#D4AF37]/5 text-amber-300 font-black" : "bg-indigo-950/15 text-slate-500 font-bold"}">${sh}</span>`).join("")
                    : `<span class="block text-slate-600 italic">مغلق مؤقتاً باليوم</span>`
                }`
            }
          </div>
        </div>

        <div class="w-full py-2 text-[9px] font-black rounded-lg border leading-none transition-all duration-300 ${isOnline ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400 group-hover:bg-[#D4AF37] group-hover:text-black group-hover:border-[#D4AF37] group-active:scale-95 cursor-pointer" : "bg-indigo-950/30 border-indigo-950/50 text-slate-500 cursor-not-allowed"}">
          ${isOnline ? `شحن فوري مع${agent.role ? "ه" : "ها"}` : "غير متاح الآن"}
        </div>
      </button>`;
    }).join("");

    content = `<div class="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-4 gap-3.5">${cards}</div>`;
  }

  return `
  <div class="space-y-4 bg-[#0a072d] p-4 border border-[#D4AF37]/25 rounded-2xl shadow-lg">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-950/60 pb-3">
      <div class="space-y-1">
        <label class="text-xs sm:text-sm text-slate-200 font-extrabold block">٣. اختر الإدارة أو الموظفة المتواجدة الآن لإرسال التحويل المالي واستلام كوينز حسابك معها:</label>
        <p class="text-[10px] text-slate-350 leading-relaxed font-sans flex items-center gap-1.5 flex-wrap">
          <i data-lucide="compass" class="w-3.5 h-3.5 text-amber-400"></i>
          <span>النظام حدد توقيتك التلقائي: <strong class="text-amber-450 font-black">${friendlyTimeZoneName(tz)}</strong>. مواعيد العمل ملوّنة ومحوّلة تلقائياً لتناسب بلدك كزائر.</span>
          <button type="button" data-action="open-schedule" class="inline-flex items-center gap-1 text-[10px] bg-amber-500/15 hover:bg-amber-500/25 border border-[#D4AF37]/40 text-[#D4AF37] px-2.5 py-0.5 rounded-lg font-black transition-all cursor-pointer mr-1">
            <i data-lucide="clock" class="w-3 h-3 text-[#D4AF37]"></i>
            <span>جدول مقارنة المواعيد (مصر 🇪🇬 / السعودية 🇸🇦 / المغرب 🇲🇦)</span>
          </button>
        </p>
      </div>
      <div class="flex items-center gap-1.5 self-start sm:self-auto bg-[#041a12] border border-emerald-500/30 text-emerald-400 text-[10px] sm:text-xs px-2.5 py-1 rounded-full font-black animate-pulse shadow-md shrink-0">
        <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
        <span>المسؤول / الموظفة المتصلة نشطة حالياً</span>
      </div>
    </div>
    ${content}
  </div>`;
}

function renderPaymentPanel() {
  const s = state;
  const country = s.selectedCountry;
  const agent = s.selectedAgentForOrder;

  if (country.countryName === "السعودية") {
    return `
    <div class="space-y-3">
      <div class="bg-[#0c0933] p-4 rounded-xl border border-amber-500/25 shadow-lg relative overflow-hidden text-right">
        <div class="absolute top-0 left-0 w-24 h-24 bg-amber-500/5 blur-xl rounded-full pointer-events-none"></div>
        <div class="flex items-center gap-2 mb-3 border-b border-indigo-950/80 pb-2">
          <span class="text-xl">🇸🇦</span>
          <h4 class="text-xs text-amber-400 font-extrabold uppercase tracking-wider">الحساب المصرفي المعتمد للمملكة العربية السعودية</h4>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-right">
          <div><span class="text-[9px] text-slate-400 block font-bold">اسم البنك المعتمد:</span><span class="text-sm font-black text-white">البنك السعودي الاستثماري</span></div>
          <div><span class="text-[9px] text-slate-400 block font-bold">اسم الحساب (المستفيد):</span><span class="text-xs sm:text-sm font-black text-white">مؤسسة ماهر عيد صلاح الاحمدي</span></div>
        </div>
        <div class="mt-3.5 bg-black/50 p-3 rounded-lg border border-indigo-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="truncate">
            <span class="text-[9px] text-amber-400 font-extrabold block">رقم الآيبان الدولي (IBAN):</span>
            <span class="font-mono text-xs sm:text-[13px] text-emerald-400 font-bold block mt-0.5 tracking-wider select-all" dir="ltr">SA9165000000221773193001</span>
          </div>
          <button type="button" data-action="copy-text" data-copy="SA9165000000221773193001" data-msg="تم نسخ رقم الآيبان بنجاح!"
            class="px-3.5 py-1.5 text-[10px] bg-[#1a144e] hover:bg-indigo-900 border border-[#D4AF37]/35 rounded-lg text-[#D4AF37] font-black transition-all flex items-center justify-center gap-1.5 shrink-0">
            <span>نسخ الآيبان</span>
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    </div>`;
  } else if (country.countryName === "المغرب") {
    return `
    <div class="space-y-3">
      <div class="bg-[#0c0933] p-4 rounded-xl border border-amber-500/25 shadow-lg relative overflow-hidden text-right">
        <div class="absolute top-0 left-0 w-24 h-24 bg-amber-500/5 blur-xl rounded-full pointer-events-none"></div>
        <div class="self-center w-40 h-16 overflow-hidden rounded-lg border border-teal-500/15 bg-white p-1.5 shadow-sm mb-3 mx-auto flex items-center justify-center">
          <img src="${cashPlusLogo}" alt="Cash Plus Logo" referrerpolicy="no-referrer" class="max-w-full max-h-full object-contain transition-transform duration-300 hover:scale-105" />
        </div>
        <div class="flex items-center gap-2 mb-3 border-b border-indigo-950/80 pb-2">
          <span class="text-xl">🇲🇦</span>
          <h4 class="text-xs text-amber-400 font-extrabold uppercase tracking-wider">طريقة الدفع المعتمدة للمملكة المغربية</h4>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-right">
          <div><span class="text-[9px] text-slate-400 block font-bold">جهة الدفع المعتمدة:</span><span class="text-sm font-black text-white">كاش بلاس (Cash Plus)</span></div>
          <div><span class="text-[9px] text-slate-400 block font-bold">اسم الحساب المستلم:</span><span class="text-xs sm:text-sm font-black text-white">وكالة اسـJokerـلام للشحن</span></div>
        </div>
        <div class="mt-3.5 bg-black/50 p-3 rounded-lg border border-indigo-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="truncate">
            <span class="text-[9px] text-amber-400 font-extrabold block">رقم حساب التحويل (كاش بلاس):</span>
            <span class="font-mono text-xs sm:text-[14px] text-emerald-400 font-extrabold block mt-0.5 tracking-wider select-all" dir="ltr">0608911331</span>
          </div>
          <button type="button" data-action="copy-text" data-copy="0608911331" data-msg="تم نسخ رقم كاش بلاس المغرب بنجاح!"
            class="px-3.5 py-1.5 text-[10px] bg-[#1a144e] hover:bg-indigo-900 border border-[#D4AF37]/35 rounded-lg text-[#D4AF37] font-black transition-all flex items-center justify-center gap-1.5 shrink-0">
            <span>نسخ الرقم</span>
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    </div>`;
  } else {
    const showToggle = country.countryName === "مصر" && (agent.instapayUser || agent.instapayPhone);
    let toggleHtml = "";
    if (showToggle) {
      toggleHtml = `
      <div class="flex rounded-xl bg-slate-950 p-1 border border-indigo-950/80 mb-1">
        <button type="button" data-action="set-payment-method" data-method="vodafone"
          class="flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer outline-none ${s.egyptPaymentMethod === "vodafone" ? "bg-amber-500/10 border border-amber-500/40 text-amber-400 font-extrabold" : "text-zinc-400 hover:text-white"}">
          <span>شحن فودافون كاش</span>
        </button>
        <button type="button" data-action="set-payment-method" data-method="instapay"
          class="flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer outline-none ${s.egyptPaymentMethod === "instapay" ? "bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-extrabold" : "text-zinc-400 hover:text-white"}">
          <i data-lucide="zap" class="w-3.5 h-3.5 text-emerald-400 fill-emerald-400 shrink-0"></i>
          <span>شحن انستا باي (Instapay)</span>
        </button>
      </div>`;
    }

    let methodBody = "";
    if (s.egyptPaymentMethod === "vodafone") {
      const numbers = (agent.cashNumbers && agent.cashNumbers.length > 0) ? agent.cashNumbers : [agent.phone];
      const numberButtons = numbers.map((num) => {
        const isActive = s.selectedCashNumber === num;
        return `
        <button type="button" data-action="select-cash-number" data-number="${num}"
          class="flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-right cursor-pointer outline-none ${isActive ? "bg-amber-500/10 border-amber-500 text-white font-black shadow-lg shadow-amber-500/5 scale-[1.02]" : "bg-slate-950/45 border-indigo-950/40 text-zinc-300 hover:border-amber-500/30 hover:bg-slate-955"}">
          <div class="flex items-center gap-1.5 overflow-hidden">
            <span class="w-1.5 h-1.5 rounded-full ${isActive ? "bg-amber-400 animate-pulse" : "bg-zinc-600"}"></span>
            <span class="font-mono text-xs tracking-wider font-extrabold">${num}</span>
          </div>
          ${isActive ? `<span class="text-[9px] bg-amber-500/20 border border-amber-400/30 text-amber-300 font-black px-1.5 py-0.5 rounded-full font-sans">محدّد ✓</span>` : ``}
        </button>`;
      }).join("");

      const titleText = country.countryName === "مصر"
        ? `أرقام فودافون كاش المعتمدة ${agent.role ? `لـ ${agent.role}` : "للموظفة"} (${agent.name}):`
        : country.countryName === "المغرب"
        ? `أرقام وحسابات التحويل المعتمدة بالمغرب ${agent.role ? `لـ ${agent.role}` : "للموظفة"} (${agent.name}):`
        : `أرقام وحسابات التحويل المعتمدة ${agent.role ? `لـ ${agent.role}` : "للموظفة"} (${agent.name}):`;

      methodBody = `
      <div class="flex flex-col gap-2">
        <div class="self-center w-40 h-16 overflow-hidden rounded-lg border border-red-500/15 bg-white p-1.5 shadow-sm mb-2 mx-auto flex items-center justify-center">
          <img src="${vodafoneCashLogo}" alt="Vodafone Cash Logo" referrerpolicy="no-referrer" class="max-w-full max-h-full object-contain transition-transform duration-300 hover:scale-105" />
        </div>
        <div class="flex items-center gap-2">
          <i data-lucide="coins" class="w-4 h-4 text-amber-400 shrink-0"></i>
          <h4 class="text-xs text-amber-400 font-extrabold">${esc(titleText)}</h4>
        </div>
        <p class="text-[10px] text-zinc-400 font-sans">الرجاء تحديد رقم واحد من الأرقام التالية للتحويل المالي إليه ونسخه:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mt-1">${numberButtons}</div>
      </div>`;
    } else {
      methodBody = `
      <div class="flex flex-col gap-3">
        <div class="self-center w-40 h-16 overflow-hidden rounded-lg border border-indigo-500/15 bg-white p-1.5 shadow-sm mb-2 mx-auto flex items-center justify-center">
          <img src="${instapayLogo}" alt="Instapay Logo" referrerpolicy="no-referrer" class="max-w-full max-h-full object-contain transition-transform duration-300 hover:scale-105" />
        </div>
        <div class="flex items-center gap-2">
          <i data-lucide="zap" class="w-4 h-4 text-emerald-400 fill-emerald-400 shrink-0"></i>
          <h4 class="text-xs text-emerald-400 font-extrabold">بيانات التحويل عبر انستا باي (Instapay) المعتمدة ${agent.role ? `لـ ${agent.role}` : "للموظفة"} (${esc(agent.name)}):</h4>
        </div>
        <p class="text-[10px] text-zinc-400 font-sans">يمكنك التحويل عبر كتابة عنوان الدفع (IPA) أو باستخدام رقم الهاتف المعتمد أدناه:</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
          ${agent.instapayUser ? `
          <div class="bg-slate-950/60 p-3 rounded-xl border border-indigo-950/80 flex flex-col justify-between gap-2.5 text-right">
            <div>
              <span class="text-[9.5px] text-slate-400 block font-bold">عنوان الدفع (IPA):</span>
              <span class="font-mono text-[12.5px] text-[#D4AF37] font-extrabold block tracking-wider mt-0.5 select-all" dir="ltr">${agent.instapayUser}@instapay</span>
            </div>
            <button type="button" data-action="copy-text" data-copy="${agent.instapayUser}@instapay" data-msg="تم نسخ عنوان الدفع بنجاح!"
              class="w-full py-1.5 text-[9.5px] bg-[#1a144e] hover:bg-indigo-900 border border-[#D4AF37]/20 hover:border-[#D4AF37] rounded-lg text-zinc-100 font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer">
              <span>نسخ عنوان IPA</span><i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
          </div>` : ``}
          ${agent.instapayPhone ? `
          <div class="bg-slate-950/60 p-3 rounded-xl border border-indigo-950/80 flex flex-col justify-between gap-2.5 text-right">
            <div>
              <span class="text-[9.5px] text-slate-400 block font-bold">رقم الهاتف المسجل للتحويل:</span>
              <span class="font-mono text-[12.5px] text-[#D4AF37] font-extrabold block tracking-wider mt-0.5 select-all" dir="ltr">${agent.instapayPhone}</span>
            </div>
            <button type="button" data-action="copy-text" data-copy="${agent.instapayPhone}" data-msg="تم نسخ رقم الهاتف بنجاح!"
              class="w-full py-1.5 text-[9.5px] bg-[#1a144e] hover:bg-indigo-900 border border-[#D4AF37]/20 hover:border-[#D4AF37] rounded-lg text-zinc-100 font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer">
              <span>نسخ رقم الهاتف</span><i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
          </div>` : ``}
        </div>
      </div>`;
    }

    return `
    <div class="flex flex-col gap-4 bg-[#06041a] p-4 rounded-xl border border-indigo-950 shadow-inner">
      ${toggleHtml}
      ${methodBody}
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2.5 border-t border-indigo-950/50">
        <div class="text-right">
          <span class="text-[10px] text-slate-400 block font-bold">${s.egyptPaymentMethod === "instapay" ? "رقم التحويل الحالي المعتمد:" : "الرقم المختار الحالي للتحويل والنسخ:"}</span>
          <span class="font-mono text-base text-[#D4AF37] font-extrabold tracking-widest block" dir="ltr">${s.selectedCashNumber}</span>
        </div>
        <button type="button" data-action="copy-selected-cash" class="w-full sm:w-auto px-4 py-2 text-xs bg-[#1a144e] hover:bg-indigo-900 border border-[#D4AF37]/35 hover:border-[#D4AF37] rounded-lg text-zinc-100 font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer">
          <span>نسخ الرقم المحدّد</span><i data-lucide="copy" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>`;
  }
}

function renderOrderFormFields() {
  const s = state;
  const country = s.selectedCountry;

  if (country.countryName === "السعودية") {
    return `
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1">
        <i data-lucide="hash" class="w-3.5 h-3.5 text-[#D4AF37]"></i>
        <span>رقم الحوالة البنكية / المرجع المالي:</span><span class="text-red-500">*</span>
      </label>
      <input id="sender-phone-input" type="text" required placeholder="الرقم المرجعي (المكتوب على الإيصال)" value="${esc(s.senderPhone)}"
        class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600 font-mono transition-all duration-200 focus:ring-1 focus:ring-[#D4AF37]/20" />
      <div class="flex justify-between items-center px-1 text-[10px]">
        <span class="${s.senderPhone.trim().length >= 4 ? "text-emerald-400" : "text-amber-500"} font-bold">${s.senderPhone.trim().length >= 4 ? "✓ رقم المرجع جاهز للتأكيد" : "الرجاء إدخال رقم المرجع المصرفي"}</span>
        <span class="text-stone-500 font-bold">أرقام/حروف</span>
      </div>
    </div>
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1.5"><i data-lucide="user" class="w-3.5 h-3.5 text-zinc-300"></i><span>اسم المحوّل:</span><span class="text-red-500">*</span></label>
      <input id="customer-name-input" type="text" required placeholder="اسم المرسل كما هو مسجل بالبنك" value="${esc(s.customerName)}"
        class="w-full bg-slate-950 border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none rounded-xl py-2.5 px-3 text-base md:text-sm text-white text-right placeholder-slate-600" />
    </div>`;
  } else if (country.countryName === "المغرب") {
    return `
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1">
        <i data-lucide="hash" class="w-3.5 h-3.5 text-[#D4AF37]"></i>
        <span>الرقم المرجعي للعملية / رمز الحوالة:</span><span class="text-red-500">*</span>
      </label>
      <input id="sender-phone-input" type="text" required placeholder="الرقم المرجعي للعملية أو رمز الحوالة (كاش بلاس)" value="${esc(s.senderPhone)}"
        class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600 font-mono transition-all duration-200 focus:ring-1 focus:ring-[#D4AF37]/20" />
      <div class="flex justify-between items-center px-1 text-[10px]">
        <span class="${s.senderPhone.trim().length >= 4 ? "text-emerald-400" : "text-amber-500"} font-bold">${s.senderPhone.trim().length >= 4 ? "✓ رقم المرجع جاهز للتأكيد" : "الرجاء إدخال رقم المرجع أو رمز الحوالة"}</span>
        <span class="text-stone-500 font-bold">أرقام وحروف</span>
      </div>
    </div>
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1.5"><i data-lucide="user" class="w-3.5 h-3.5 text-zinc-300"></i><span>اسم المحوّل بالمغرب:</span><span class="text-red-500">*</span></label>
      <input id="customer-name-input" type="text" required placeholder="اسم الشخص المحوّل" value="${esc(s.customerName)}"
        class="w-full bg-slate-950 border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:outline-none rounded-xl py-2.5 px-3 text-base md:text-sm text-white text-right placeholder-slate-600" />
    </div>`;
  } else {
    return `
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1">
        <i data-lucide="hash" class="w-3.5 h-3.5 text-[#D4AF37]"></i>
        <span>رقم الهاتف المرسِل (الذي قمت بالتحويل منه):</span><span class="text-red-500">*</span>
      </label>
      <input id="sender-phone-input" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required maxlength="11" placeholder="رقم المحفظة المحول منها (11 رقماً)" value="${esc(s.senderPhone)}"
        class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600 font-mono transition-all duration-200 focus:ring-1 focus:ring-[#D4AF37]/20" />
      <div class="flex justify-between items-center px-1 text-[10px]">
        <span class="${s.senderPhone.length === 11 ? "text-emerald-400" : "text-amber-500"} font-bold">${s.senderPhone.length === 11 ? "✓ رقم مكتمل وجاهز للتأكيد" : `أدخلت ${s.senderPhone.length} من أصل 11 رقماً رئيساً`}</span>
        <span class="text-stone-500 font-bold">أرقام فقط (01xxxx)</span>
      </div>
    </div>
    <div class="space-y-1.5">
      <label class="text-xs text-zinc-300 font-bold flex items-center gap-1.5"><i data-lucide="user" class="w-3.5 h-3.5 text-zinc-300"></i><span>اسم محول المبلغ:</span><span class="text-red-500">*</span></label>
      <input id="customer-name-input" type="text" required placeholder="الاسم المسجل في محفظة الكاش" value="${esc(s.customerName)}"
        class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600" />
    </div>`;
  }
}

function renderReceiptUpload() {
  const s = state;
  let statusHtml = "";
  if (s.uploadProgressStatus === "compressing") {
    statusHtml = `<p class="text-[10px] text-amber-400 font-semibold flex items-center justify-center md:justify-start gap-1"><span class="inline-block w-2.5 h-2.5 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></span><span>جاري ضغط وتهيئة الصورة لسرعة النقل...</span></p>`;
  } else if (s.uploadProgressStatus === "uploading") {
    statusHtml = `<p class="text-[10px] text-[#D4AF37] font-semibold flex items-center justify-center md:justify-start gap-1"><span class="inline-block w-2.5 h-2.5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></span><span>جاري رفع لقطة التحويل لربطها بالواتساب...</span></p>`;
  } else if (s.uploadProgressStatus === "success") {
    statusHtml = `<div class="space-y-1"><p class="text-[10px] text-emerald-400 font-extrabold flex items-center justify-center md:justify-start gap-1"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-400"></i><span>تم تكوين رابط سريع لرفع الإيصال بنجاح!</span></p><span class="inline-block text-[9px] bg-emerald-950/40 border border-emerald-900/30 text-emerald-300 px-2 py-0.5 rounded font-mono text-left max-w-[200px] truncate" dir="ltr">${esc(s.uploadedImageUrl)}</span></div>`;
  } else if (s.uploadProgressStatus === "error") {
    statusHtml = `<p class="text-[10px] text-rose-300 font-medium flex items-center justify-center md:justify-start gap-1"><i data-lucide="alert-circle" class="w-3.5 h-3.5 text-rose-300"></i><span>تم تجهيز الصورة للنسخ المباشر واللصق بالواتساب</span></p>`;
  }

  return `
  <div class="space-y-2">
    <label class="text-xs text-zinc-300 font-bold flex items-center justify-between">
      <span class="flex items-center gap-1.5">
        <i data-lucide="image" class="w-3.5 h-3.5 text-amber-400"></i>
        <span>صورة إيصال التحويل (لقطة شاشة التأكيد):</span><span class="text-red-500">*</span>
      </span>
      ${s.receiptImage ? `<span class="text-emerald-400 text-[10px] bg-emerald-950/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border border-emerald-900/30"><i data-lucide="check" class="w-3"></i> تم الإرفاق</span>` : ``}
    </label>

    <input id="receipt-file-input" type="file" accept="image/*" class="hidden" />

    ${!s.receiptImage ? `
    <button type="button" data-action="trigger-file-input" class="w-full border border-dashed border-indigo-900 bg-slate-950/45 hover:bg-slate-950/70 text-center py-6 rounded-2xl hover:border-[#D4AF37]/60 active:scale-[0.99] transition-all duration-300 flex flex-col items-center justify-center gap-2 focus:outline-none group/upload shadow-inner">
      <i data-lucide="upload" class="w-6 h-6 text-[#D4AF37] group-hover/upload:-translate-y-0.5 group-hover/upload:scale-110 transition-all duration-300"></i>
      <span class="text-xs text-zinc-300 font-bold font-sans group-hover/upload:text-white transition-colors">انقر هنا لتحديد صورة إيصال التحويل أو لقطة الشاشة التأكيدية</span>
      <span class="text-[10px] text-zinc-500">يدعم صيغ JPG ، PNG وغيرها من جوالات الآيفون والأندرويد</span>
    </button>` : `
    <div class="space-y-3">
      <div class="relative border border-[#D4AF37]/35 rounded-2xl bg-[#09072a] p-4 flex flex-col md:flex-row items-start md:items-center gap-4">
        <img src="${s.receiptImage}" alt="إيصال التحويل" class="w-16 h-20 object-cover rounded-xl bg-slate-900 border border-[#D4AF37]/20 shadow-md hover:scale-105 transition-transform duration-300 mx-auto md:mx-0 shrink-0" referrerpolicy="no-referrer" />
        <div class="flex-1 w-full text-center md:text-right space-y-1 overflow-hidden">
          <p class="text-xs text-zinc-100 font-black truncate">${esc(s.receiptName || "إيصال التحويل المعروض")}</p>
          ${statusHtml}
        </div>
        <div class="flex flex-row md:flex-col gap-2 w-full md:w-auto shrink-0 justify-center">
          <button type="button" data-action="remove-receipt" class="text-[10px] text-rose-400 hover:text-rose-300 px-4 py-2 bg-rose-950/40 hover:bg-rose-950 rounded-xl border border-rose-900/25 font-black transition-all w-full md:w-[130px] text-center">حذف الإيصال</button>
        </div>
      </div>
      <div class="bg-gradient-to-r from-[#031d16] to-[#040e1e] p-3 rounded-xl border border-emerald-500/20 text-right space-y-1 text-[10px]">
        <p class="text-emerald-400 font-black flex items-center gap-1.5"><i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#D4AF37]"></i><span>شحن ذكي وفوري:</span></p>
        <p class="text-slate-300 leading-relaxed font-sans">لقد قمنا برفع الإيصال وتوليد رابط سريع ونسخه للحافظة تلقائياً! تم فتح الواتساب مدمجاً برابط الصورة والبيانات لتأكيد معاملتك فوراً دون خطوات يدوية إضافية.</p>
      </div>
    </div>`}
  </div>`;
}

function renderOrderForm() {
  const s = state;
  if (!(s.selectedApp && s.selectedPackage && s.selectedAgentForOrder)) return "";

  const app = s.selectedApp;
  const country = s.selectedCountry;
  const pkg = s.selectedPackage;
  const agent = s.selectedAgentForOrder;

  const activeName = getActiveAgentName();
  const isOnline = agent.isAlwaysOnline || normalizeArabicName(agent.name) === normalizeArabicName(activeName);

  const offlineNotice = !isOnline ? `
    <div class="bg-rose-950/40 border-b border-rose-900/50 p-4 space-y-3">
      <div class="flex items-start gap-3">
        <i data-lucide="alert-circle" class="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-pulse"></i>
        <div class="space-y-1.5 text-right flex-1">
          <h4 class="text-sm font-black text-rose-300">تنبيه: ${agent.role || "الموظفة"} غير متاحة الآن (غير متصلة حالياً)</h4>
          <p class="text-[11px] text-zinc-300 leading-relaxed font-sans">
            عذراً! لقد قمت بفتح قسم المعاملات مع ${agent.role ? "" : "الموظفة "}<strong class="text-[#D4AF37] font-black">${esc(agent.name)}</strong> في وقت خارج فترات عملها الرسمية.
            يرجى إغلاق هذه الصفحة أو الضغط على <button type="button" data-action="deselect-agent" class="text-yellow-400 underline font-black hover:text-white mx-1">تبديل ${agent.role || "الموظفة"}</button> بالأعلى واختيار المتاحة حالياً التي يظهر بجانبها <span class="text-emerald-400 font-bold font-sans">"متصل الآن"</span> لضمان إتمام تحويلك واستلام شحنتك فوراً بدون أي تأخير!
          </p>
        </div>
      </div>
    </div>` : ``;

  const requiredAmountText = country.countryName === "السعودية"
    ? `<span>يرجى تحويل مبلغ <strong class="text-amber-400 font-extrabold">${pkg.price} ${esc(pkg.currency)}</strong> إلى حسابنا الموضح أعلاه في البنك السعودي الاستثماري لتسجيل وشحن باقة <strong class="text-amber-400 font-extrabold">${esc(pkg.amount)} كوينز</strong> في تطبيق <strong class="text-white">${esc(app.name)}</strong> عبر إشراف ${agent.role || "الموظفة"} <strong class="text-[#D4AF37]">${esc(agent.name)}</strong>.</span>`
    : `<span>يرجى تحويل مبلغ تبلغ قيمته <strong class="text-amber-400 font-extrabold">${pkg.price} ${esc(pkg.currency)}</strong> إلى رقم ${agent.role || "الموظفة"} المتلقية <strong class="text-amber-400 font-extrabold">${esc(agent.name)} (${esc(s.selectedCashNumber || agent.phone)})</strong> للتفعيل الفوري لـ <strong class="text-amber-400 font-extrabold">${esc(pkg.amount)} كوينز</strong> داخل تطبيق <strong class="text-white">${esc(app.name)}</strong>.</span>`;

  const isUploading = s.uploadProgressStatus === "compressing" || s.uploadProgressStatus === "uploading";
  const submitButton = isOnline ? `
    <button type="submit" ${isUploading ? "disabled" : ""}
      class="w-full py-4 px-4 text-white font-black rounded-2xl outline-none shadow-xl flex items-center justify-center gap-2 text-md transition-all duration-300 mt-4 group/submit relative overflow-hidden ${isUploading ? "bg-slate-700 cursor-not-allowed opacity-75 shadow-none" : "bg-gradient-to-l from-emerald-600 via-teal-600 to-emerald-500 hover:brightness-110 active:scale-[0.98] shadow-emerald-500/25 animate-shimmer-continuous hover:translate-y-[-1px] cursor-pointer"}">
      ${isUploading
        ? `<span class="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span><span>جاري معالجة ورفع صورة الإيصال... يرجى الانتظار ⏳</span>`
        : `<i data-lucide="message-circle" class="w-5 h-5 fill-white text-white group-hover/submit:scale-110 group-hover/submit:rotate-6 transition-all duration-350"></i><span>إتمام الشحن بواتساب مع ${agent.role || "الموظفة"} (${esc(agent.name)})</span>`}
    </button>` : `
    <button type="button" disabled class="w-full py-4 px-4 bg-rose-950/45 border-2 border-rose-500/35 text-rose-300 font-extrabold rounded-2xl cursor-not-allowed flex items-center justify-center gap-2 text-md mt-4 shadow-md opacity-85 select-none">
      <span>${agent.role || "الموظفة"} غير متاحة الآن (خارج مواعيد العمل)</span>
    </button>`;

  return `
  <div class="bg-[#0b0830]/90 border border-[#D4AF37]/25 rounded-2xl overflow-hidden shadow-2xl">
    <div class="bg-[#06041a] p-4 border-b border-indigo-950/80 flex items-center justify-between">
      <div>
        <h3 class="text-sm font-extrabold text-white">إجراءات المراجعة وتأكيد عملية التحويل الذاتي</h3>
        <p class="text-[10px] text-[#D4AF37]/75 mt-1 font-sans">
          ${country.countryName === "السعودية"
            ? "يرجى تحويل مبلغ الباقة المستهدف إلى حسابنا المصرفي المعتمد في السعودية قبل تعبئة هذا النموذج."
            : country.countryName === "المغرب"
            ? `يرجى تحويل مبلغ الباقة المستهدف إلى حساب أو رقم ${agent.role || "الموظفة"} المحددة في المغرب وتأكيد التحويل.`
            : `يرجى قراءة رقم محفظة ${agent.role || "الموظفة"} المحددة وتحويل المبلغ قبل تعبئة هذا النموذج.`}
        </p>
      </div>
      <span class="text-[10px] bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-black px-2 py-0.5 rounded-full">
        ${country.countryName === "السعودية" ? "تحويل بنكي آمن 🇸🇦" : country.countryName === "المغرب" ? "تحويل مالي آمن 🇲🇦" : "محفظة كاش فورية 🇪🇬"}
      </span>
    </div>

    ${offlineNotice}

    <div class="p-4 bg-black/40 border-b border-indigo-950 w-full space-y-3">
      ${renderPaymentPanel()}
      <div class="p-3 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-xl flex items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="text-[10px] text-[#D4AF37] font-black uppercase tracking-wide block">قيمة التحويل الإلزامية:</span>
          <p class="text-xs text-white leading-relaxed font-sans">${requiredAmountText}</p>
        </div>
        ${GoldCoin({ className: "w-12 h-12" })}
      </div>
    </div>

    <form id="order-form" class="p-4 space-y-4">
      <div class="flex items-center gap-2 mb-2">
        <span class="w-1.5 h-3 bg-[#D4AF37] rounded-full"></span>
        <h4 class="text-xs text-slate-400 font-extrabold tracking-wide uppercase">أولاً: بيانات الحساب المراد شحنه للتطبيق ${esc(app.name)}</h4>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div class="space-y-1.5">
          <label class="text-xs text-zinc-300 font-bold flex items-center gap-1"><i data-lucide="hash" class="w-3.5 h-3.5 text-[#D4AF37]"></i><span>ادخل ID داخل ${esc(app.name)}:</span><span class="text-red-500">*</span></label>
          <input id="app-id-input" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required placeholder="أدخل الـ ID بدقة داخل تطبيق ${esc(app.name)}" value="${esc(s.appId)}"
            class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600 font-mono" />
        </div>
        <div class="space-y-1.5">
          <label class="text-xs text-zinc-300 font-bold flex items-center gap-1"><i data-lucide="user" class="w-3.5 h-3.5 text-[#D4AF37]"></i><span>الاسم المعرف داخل التطبيق:</span><span class="text-red-500">*</span></label>
          <input id="app-username-input" type="text" required placeholder="الاسم المستعار (مثل: Joker_05)" value="${esc(s.appUsername)}"
            class="w-full bg-slate-950 border border-indigo-950 rounded-xl py-2.5 px-3 text-base md:text-sm focus:border-[#D4AF37] focus:outline-none text-white text-right placeholder-slate-600" />
        </div>
      </div>

      <div class="flex items-center gap-2 pt-2 border-t border-indigo-950 mt-4 mb-2">
        <span class="w-1.5 h-3 bg-[#D4AF37] rounded-full"></span>
        <h4 class="text-xs text-slate-400 font-extrabold tracking-wide uppercase">ثانياً: معلومات وتوثيق إيصال التحويل المالي</h4>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">${renderOrderFormFields()}</div>

      <div class="grid grid-cols-1 gap-3.5">${renderReceiptUpload()}</div>

      ${s.validationError ? `
      <div class="text-xs text-red-450 bg-red-950/30 p-3.5 rounded-xl border border-red-900/30 flex items-center gap-2">
        <i data-lucide="alert-circle" class="w-4 h-4 text-red-450 flex-shrink-0"></i>
        <p class="font-bold flex-1">${esc(s.validationError)}</p>
      </div>` : ``}

      ${submitButton}

      <p class="text-[10px] text-zinc-400 text-center leading-relaxed">
        تنبيه: عند النقر على الزر سيتم فتح محادثة ${agent.role || "الموظفة"} [ ${esc(agent.name)} ] مباشرة على الرقم [ ${agent.phone} ] لتأكيد عملية التحويل وشحن حسابك تلقائياً بالكوينز.
      </p>
    </form>
  </div>`;
}

function renderWhatsappPreview() {
  const s = state;
  if (!(s.selectedApp && s.selectedPackage)) return "";

  const app = s.selectedApp;
  const country = s.selectedCountry;
  const pkg = s.selectedPackage;
  const agent = s.selectedAgentForOrder;

  let body = "";
  if (country && country.countryName === "السعودية") {
    body = `طلب شحن جديد لوكالة الجوكر المعتمدة 🎖️<br />
التطبيق/الخدمة: [ ${esc(app.name)} ]<br />
الدوله: [ ${esc(country.countryName)} ]<br />
الباقه المطلوبة: [ ${esc(pkg.amount)} كوينز ]<br />
القيمة المستحقة للتحويل: [ ${pkg.price} ${esc(pkg.currency)} ]<br />
الشحن داخل تطبيق: [ ${esc(app.name)} ]<br />
ID: [ ${esc(s.appId ? s.appId.trim() : "كتابة الـ ID الخاص بك بالأعلى")} ]<br />
اسم الحساب المعرّف: [ ${esc(s.appUsername ? s.appUsername.trim() : "اسم الحساب في اللعبة")} ]<br />
طريقة التحويل: [ بنك الاستثمار السعودي (مؤسسة ماهر عيد صلاح الاحمدي) ]<br />
رقم الحوالة البنكية / مرجع التحويل: [ ${esc(s.senderPhone ? s.senderPhone.trim() : "الرقم المرجعي المكتوب بالإيصال")} ]<br />
اسم المحوّل: [ ${esc(s.customerName ? s.customerName.trim() : "اسم المرسِل")} ]`;
  } else if (country && country.countryName === "المغرب") {
    body = `طلب شحن جديد لوكالة الجوكر المعتمدة 🎖️<br />
التطبيق/الخدمة: [ ${esc(app.name)} ]<br />
الدوله: [ ${esc(country.countryName)} ]<br />
الباقه المطلوبة: [ ${esc(pkg.amount)} كوينز ]<br />
القيمة المستحقة للتحويل: [ ${pkg.price} ${esc(pkg.currency)} ]<br />
الشحن داخل تطبيق: [ ${esc(app.name)} ]<br />
ID: [ ${esc(s.appId ? s.appId.trim() : "كتابة الـ ID الخاص بك بالأعلى")} ]<br />
اسم الحساب المعرّف: [ ${esc(s.appUsername ? s.appUsername.trim() : "اسم الحساب في اللعبة")} ]<br />
طريقة التحويل: [ كاش بلاس / التحويل المعتمد بالمغرب ]<br />
الرقم المرجعي للعملية / رمز الحوالة: [ ${esc(s.senderPhone ? s.senderPhone.trim() : "كود المعاملة المكتوب بالإيصال")} ]<br />
اسم المحوّل: [ ${esc(s.customerName ? s.customerName.trim() : "اسم المحوّل")} ]`;
  } else {
    const isInstapay = country && country.countryName === "مصر" && s.egyptPaymentMethod === "instapay";
    const receiverBlock = isInstapay
      ? `طريقة التحويل: [ انستا باي - Instapay ⚡ ]<br />
الحساب المستلم (انستا باي ${agent && agent.role ? "مسؤول الإدارة" : "الموظفة"} ${esc(agent ? agent.name : "لم تحدد بعد")}): [ ${esc(s.selectedCashNumber || "بانتظار الاختيار")} ]<br />
معرف / رقم حساب المحوّل منه: [ ${esc(s.senderPhone || "معرف/رقم حسابك")} ]`
      : `الرقم المستلم (${country && country.countryName === "المغرب" ? "تحويل" : "كاش"} ${agent && agent.role ? "مسؤول الإدارة" : "الموظفة"} ${esc(agent ? agent.name : "لم تحدد بعد")}): [ ${esc(s.selectedCashNumber || "بانتظار الاختيار")} ]<br />
الهاتف المحول منه: [ ${esc(s.senderPhone || (country && country.countryName === "المغرب" ? "06xxxxxx" : "01xxxx"))} ]`;

    body = `طلب شحن جديد لوكالة الجوكر المعتمدة<br />
التطبيق: [ ${esc(app.name)} ]<br />
الدوله: [ ${esc(country ? country.countryName : "")} ]<br />
الباقه: [ ${esc(pkg.amount)} كوينز ] - ${pkg.price} ${esc(pkg.currency)}<br />
الشحن داخل تطبيق: [ ${esc(app.name)} ]<br />
ID: [ ${esc(s.appId || "كتابة الـ ID الخاص بك بالفرع الأول للأعلى")} ]<br />
الاسم المسجل: [ ${esc(s.appUsername || "كتابة الاسم المسجل باللعبة")} ]<br />
${receiverBlock}<br />
صاحب الحوالة المسجل: [ ${esc(s.customerName || "اسم محول الرصيد")} ]<br />
<br />
🔗 رابط صورة إيصال التحويل للمعاينة المباشرة السريعة...<br />
<br />
ID: (${esc(s.appId ? s.appId.trim() : "12345678")})`;
  }

  return `
  <div class="bg-[#0b0830]/80 p-4 border border-indigo-950 rounded-2xl space-y-2">
    <span class="text-[10px] text-zinc-500 font-bold tracking-widest block uppercase">هيكل محادثة واتساب الرسمية الصادرة من التطبيق:</span>
    <div class="bg-slate-950/60 p-3 rounded-xl border border-indigo-950 font-mono text-[10px] md:text-xs text-slate-300 whitespace-pre-line leading-relaxed text-right relative">
      <div class="absolute top-2.5 left-2.5 px-2 py-0.5 bg-indigo-950 border border-indigo-900 rounded font-sans text-[8px] text-[#D4AF37] font-bold">بنية واتساب التلقائية</div>
      ${body}
    </div>
  </div>`;
}

function renderSuccessPanel() {
  const s = state;
  if (!(s.successStatus && s.selectedApp && s.selectedPackage)) return "";
  const agent = s.selectedAgentForOrder;
  return `
  <div class="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl text-center space-y-2 shadow-xl">
    <div class="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 mx-auto border border-emerald-500/20">
      <i data-lucide="check" class="w-5 h-5"></i>
    </div>
    <h4 class="text-emerald-400 font-extrabold text-sm">تم إعداد وتوجيه الطلب إلى واتساب!</h4>
    <p class="text-zinc-400 text-[11px] leading-relaxed">
      إذا لم يتم فتح الواتساب تلقائياً، يرجى مراسلة الموظفة <strong class="text-white">[${esc(agent ? agent.name : "")}]</strong> على الرقم <strong class="text-white font-mono">${agent ? agent.phone : ""}</strong> لإرسال تفاصيل التحويل فوراً.
    </p>
  </div>`;
}

function renderSupportSection() {
  const s = state;
  if (s.selectedApp) return "";
  const link = getWhatsAppLink(VODAFONE_CASH_NUMBER, "مرحباً إدارة وكالة الجوكر المعتمدة، واجهت مشكلة / لدي شكوى وأحتاج إلى المتابعة والحل من فضلك.");
  return `
  <section id="support-complaints-section" class="bg-[#0b0830]/75 border border-dashed border-rose-500/35 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
    <div class="absolute top-0 left-0 w-[120px] h-[120px] bg-rose-500/5 blur-[40px] rounded-full pointer-events-none"></div>
    <div class="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10 text-right">
      <div class="space-y-2 max-w-2xl">
        <div class="flex items-center gap-2">
          <i data-lucide="shield" class="w-4 h-4 text-rose-450"></i>
          <h3 class="text-sm md:text-base font-black text-rose-400">قسم الشكاوى وحل المشكلات الفورية</h3>
          <span class="text-[10px] bg-rose-950/60 border border-rose-500/30 text-rose-400 font-extrabold px-2 py-0.5 rounded-full">إدارة وكالة الجوكر</span>
        </div>
        <p class="text-[11px] md:text-xs text-zinc-300 leading-relaxed font-sans">
          إذا واجهت أي مشكلة أثناء عملية الشحن بالآي دي، أو كان لديك أي شكوى أو استفسار يخص المعاملة المالية لوصل فودافون كاش، يرجى النقر أدناه للتحدث مباشرة بواتساب مع الإدارة العليا للحل الفوري والمساندة المباشرة معك.
        </p>
      </div>
      <a href="${link}" target="_blank" rel="noreferrer" class="w-full md:w-auto px-5 py-3 rounded-2xl bg-gradient-to-l from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-xs md:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20 active:scale-95 transition-all outline-none">
        <i data-lucide="message-circle" class="w-4 h-4 md:w-5 md:h-5 fill-white text-white"></i>
        <span>تقديم شكوى والتواصل للمتابعة</span>
      </a>
    </div>
  </section>`;
}

function renderFooter() {
  return `
  <footer class="bg-slate-950/50 border-t border-indigo-950/70 py-8 text-center text-xs mt-12 w-full">
    <div class="max-w-6xl mx-auto px-4 md:px-8 space-y-4">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-indigo-950 pb-5">
        <p class="font-extrabold text-[#D4AF37] flex items-center gap-1.5">
          <i data-lucide="award" class="w-4 h-4 text-[#D4AF37]"></i>
          <span class="tracking-wider font-sans font-black uppercase text-xs md:text-sm">وكالة اسـJokerـلام للشحن الرقمي المعتمد</span>
        </p>
        <div class="flex items-center gap-4 text-[10px] text-zinc-500 font-sans font-bold">
          <span>سرعة</span><span>•</span><span>أمان كامل</span><span>•</span><span>تحويل آلي مباشر 24 ساعة دون تعقيدات</span>
        </div>
      </div>
      <p class="text-zinc-600 text-[10px] leading-relaxed max-w-2xl mx-auto font-sans">
        جميع حقوق الطبع والنشر محفوظة © ٢٠٢٦ لوكالة الجوكر.<br />
        شحن كوينز تطبيقات البث المباشر فورياً بالآي دي بشكل مضمون بالكامل.
      </p>
    </div>
  </footer>`;
}

function renderAboutModal() {
  const s = state;
  if (!s.showAboutModal) return "";
  return `
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm [direction:rtl]">
    <div class="w-full max-w-md bg-[#090724] border border-[#D4AF37]/35 rounded-3xl p-6 relative overflow-hidden text-right shadow-2xl">
      <div class="absolute top-0 right-0 w-[150px] h-[150px] bg-amber-500/5 blur-[50px] rounded-full pointer-events-none"></div>
      <button data-action="close-about" class="absolute top-4 left-4 p-1.5 rounded-lg bg-indigo-950 hover:bg-[#110e2d] text-slate-400 hover:text-white transition-colors">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
      <div class="space-y-4">
        <div class="w-12 h-12 rounded-2xl overflow-hidden shadow-md border border-amber-400 bg-slate-900 flex items-center justify-center shrink-0">
          <img src="${agencyLogo}" alt="لوجو الوكالة" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
        </div>
        <div>
          <h3 class="text-base font-black text-white flex items-center gap-1.5">
            <span>وكالة اسـJokerـلام</span>
            <span class="text-[10px] bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/20 px-2 py-0.5 rounded font-bold font-mono">2026</span>
          </h3>
          <p class="text-[11px] text-[#D4AF37] mt-1 font-bold">الوكيل المعتمَد والشركاء الرسميون للشحن الفوري</p>
        </div>
        <div class="border-t border-indigo-950/60 pt-4 space-y-3 font-sans text-xs text-slate-300 leading-relaxed">
          <p>مرحباً بك في منصة <strong>وكالة اسـJokerـلام</strong> الرائدة لشحن كوينز تطبيقات البث المباشر المختلفة.</p>
          <p>نقوم بتوجيه طلبك المالي بصورة فورية لأقسام المراجعة لوكالة الجوكر عبر كود معاملة فودافون كاش المسجل، دون أي فترات انتظار وبدعم متميز يضمن لك شحن آمن وسريع برقم الآي دي.</p>
          <p class="text-emerald-400 font-extrabold flex items-center gap-1.5"><span>●</span><span>الخدمة متاحة على مدار الساعة 24/7 دون أي توقف أو عطلات رسمية.</span></p>
        </div>
        <button data-action="close-about" class="w-full py-2.5 bg-gradient-to-l from-[#FFF176] via-[#D4AF37] to-[#AA7C11] text-black font-black text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all mt-4">حسناً، فهمت ذلك</button>
      </div>
    </div>
  </div>`;
}

function renderScheduleModal() {
  const s = state;
  if (!s.showScheduleModal) return "";
  const activeName = getActiveAgentName();

  const cards = supportAgents.map((agent) => {
    const isOnline = agent.isAlwaysOnline || normalizeArabicName(agent.name) === normalizeArabicName(activeName);
    const agentShifts = SHIFTS.filter(sh => normalizeArabicName(sh.agent) === normalizeArabicName(agent.name));

    const body = agent.isAlwaysOnline
      ? `<div class="bg-emerald-950/30 border border-emerald-900/40 p-2.5 rounded-xl text-[11px] text-emerald-300 font-bold">متواجدة على مدار 24 ساعة (24/7) دون توقف لخدمة الشحن من جميع الدول 🌍</div>`
      : `<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] font-bold">
          <div class="bg-indigo-950/40 border border-indigo-900/40 p-2 rounded-xl">
            <span class="block text-amber-400 font-black mb-1">🇪🇬 مصر (القاهرة):</span>
            ${agentShifts.map(sh => `<span class="block text-slate-200 dir-rtl">${convertEgyptShiftRangeToLocal(sh.start, sh.end, "Africa/Cairo")}</span>`).join("")}
          </div>
          <div class="bg-indigo-950/40 border border-indigo-900/40 p-2 rounded-xl">
            <span class="block text-emerald-400 font-black mb-1">🇸🇦 السعودية (الرياض):</span>
            ${agentShifts.map(sh => `<span class="block text-slate-200 dir-rtl">${convertEgyptShiftRangeToLocal(sh.start, sh.end, "Asia/Riyadh")}</span>`).join("")}
          </div>
          <div class="bg-indigo-950/40 border border-indigo-900/40 p-2 rounded-xl">
            <span class="block text-red-400 font-black mb-1">🇲🇦 المغرب (الدار البيضاء):</span>
            ${agentShifts.map(sh => `<span class="block text-slate-200 dir-rtl">${convertEgyptShiftRangeToLocal(sh.start, sh.end, "Africa/Casablanca")}</span>`).join("")}
          </div>
        </div>`;

    return `
    <div class="p-3.5 rounded-2xl border transition-all ${isOnline ? "bg-[#0c0936] border-[#D4AF37]/60 shadow-lg shadow-amber-500/5" : "bg-slate-950/50 border-indigo-950/60 opacity-80"}">
      <div class="flex items-center justify-between gap-3 mb-2.5">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-full overflow-hidden border border-[#D4AF37] shrink-0">
            <img src="${agent.avatar}" alt="${esc(agent.name)}" class="w-full h-full object-cover" />
          </div>
          <div>
            <h4 class="text-xs font-black text-white flex items-center gap-1.5">
              <span>${esc(agent.name)}</span>
              ${agent.role ? `<span class="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded border border-amber-500/30 font-bold">${esc(agent.role)}</span>` : ``}
            </h4>
          </div>
        </div>
        <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full border ${isOnline ? "bg-emerald-950/60 text-emerald-400 border-emerald-500/30 animate-pulse" : "bg-zinc-900 text-zinc-500 border-zinc-800"}">
          ${isOnline ? "🟢 متصلة ونشطة الآن" : "⚪ غير متصلة"}
        </span>
      </div>
      ${body}
    </div>`;
  }).join("");

  return `
  <div class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm [direction:rtl]">
    <div class="w-full max-w-2xl bg-[#080624] border border-[#D4AF37]/40 rounded-3xl p-5 sm:p-6 relative overflow-hidden text-right shadow-2xl max-h-[90vh] overflow-y-auto">
      <div class="absolute top-0 right-0 w-[200px] h-[200px] bg-amber-500/10 blur-[60px] rounded-full pointer-events-none"></div>
      <button data-action="close-schedule" class="absolute top-4 left-4 p-2 rounded-xl bg-indigo-950 hover:bg-[#110e2d] text-slate-300 hover:text-white transition-colors border border-indigo-900/50 z-10 cursor-pointer">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
      <div class="space-y-4">
        <div class="flex items-center gap-3 border-b border-indigo-950/80 pb-3">
          <div class="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0 shadow-md">
            <i data-lucide="clock" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-sm sm:text-base font-black text-white flex items-center gap-2"><span>جدول مواعيد عمل فريق الدعم والشحن الفوري</span></h3>
            <p class="text-[11px] text-[#D4AF37] font-bold">مقارنة دقيقة ومباشرة حسب التوقيت المحلي للدول الرئيسية</p>
          </div>
        </div>
        <div class="space-y-3 font-sans">${cards}</div>
        <button data-action="close-schedule" class="w-full py-2.5 bg-gradient-to-l from-[#FFF176] via-[#D4AF37] to-[#AA7C11] text-black font-black text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all mt-4 cursor-pointer">إغلاق النافذة</button>
      </div>
    </div>
  </div>`;
}

function renderParticles() {
  const s = state;
  return s.tapParticles.map((p) => `
    <span class="fixed pointer-events-none text-2xl z-50 select-none animate-sparkle-rise" style="left:${p.x}px;top:${p.y}px;">✨</span>
  `).join("");
}

function renderGoldCoinWidget() {
  const s = state;
  return `
  <div id="gold-coin-tap" class="fixed bottom-6 right-6 z-40 select-none cursor-pointer flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-90 group/gold-tap" title="انقر لجمع بريق ذهبي!">
    <span class="bg-slate-950/90 border border-[#D4AF37]/50 text-[#D4AF37] text-[9px] font-black px-2.5 py-1 rounded-full shadow-lg opacity-90 group-hover/gold-tap:opacity-100 group-hover/gold-tap:border-[#D4AF37] transition-all whitespace-nowrap flex items-center gap-1">
      <span class="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping"></span>
      <span>جمعت ${s.mobileCoinsScore} كوينز</span>
    </span>
    <div class="w-12 h-12 rounded-full flex items-center justify-center bg-yellow-500/10 shadow-[0_4px_15px_rgba(212,175,55,0.35)] relative overflow-hidden">
      ${GoldCoin({ className: "w-11 h-11 transition-all duration-300 group-hover/gold-tap:rotate-12 group-hover/gold-tap:scale-110", animatePulse: true })}
    </div>
  </div>`;
}

function renderApp() {
  const s = state;
  return `
  <div class="min-h-screen ${s.darkMode ? "bg-[#06041a] text-slate-100" : "bg-[#faf9f6] text-stone-900"} flex selection:bg-[#D4AF37] selection:text-black relative overflow-x-hidden font-sans [direction:rtl]">

    <div class="absolute top-0 right-1/4 w-[500px] h-[550px] bg-indigo-950/10 blur-[100px] rounded-full pointer-events-none" style="transform:translate3d(0,0,0);will-change:transform;"></div>
    <div class="absolute top-[30%] left-0 w-[400px] h-[450px] bg-purple-950/10 blur-[90px] rounded-full pointer-events-none" style="transform:translate3d(0,0,0);will-change:transform;"></div>

    ${renderSidebar()}

    <div class="flex-1 flex flex-col lg:mr-[280px]">
      ${renderHeader()}

      <main class="max-w-6xl mx-auto px-4 md:px-8 py-6 w-full space-y-8 flex-grow">
        ${renderBanner()}
        ${renderWizard()}
        ${renderWelcomeSearch()}
        ${renderAppsSection()}
        ${renderAgentSection()}
        ${renderOrderForm()}
        ${renderWhatsappPreview()}
        ${renderSuccessPanel()}
        ${renderSupportSection()}
      </main>

      ${renderFooter()}
    </div>

    ${renderAboutModal()}
    ${renderScheduleModal()}
    ${renderParticles()}
    ${renderGoldCoinWidget()}
  </div>`;
}

// ---------------------------------------------------------------------
// render() orchestrator — rebuilds the DOM from state, then restores
// focus/cursor position on the active text input (if any) so the user
// never loses their place while typing, and re-creates the lucide icons.
// ---------------------------------------------------------------------
let isRendering = false;

function render() {
  if (isRendering) return;
  isRendering = true;

  const root = document.getElementById("app-root");
  const active = document.activeElement;
  const activeId = active && active.id ? active.id : null;
  const hasSelection = active && typeof active.selectionStart === "number";
  const selStart = hasSelection ? active.selectionStart : null;
  const selEnd = hasSelection ? active.selectionEnd : null;

  root.innerHTML = renderApp();

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  if (activeId) {
    const el = document.getElementById(activeId);
    if (el && typeof el.focus === "function") {
      el.focus();
      if (selStart !== null && typeof el.setSelectionRange === "function") {
        try { el.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
  }

  isRendering = false;
}

// ---------------------------------------------------------------------
// Event delegation — bound once on #app-root. Handles every click,
// input, change and submit event for the whole app.
// ---------------------------------------------------------------------
function initEventDelegation() {
  const root = document.getElementById("app-root");

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");

    switch (action) {
      case "close-sidebar":
        setState({ mobileSidebarOpen: false });
        break;
      case "toggle-sidebar":
        setState({ mobileSidebarOpen: !state.mobileSidebarOpen });
        break;
      case "nav-home":
        state.selectedApp = null;
        state.searchQuery = "";
        state.mobileSidebarOpen = false;
        render();
        break;
      case "open-about":
        state.showAboutModal = true;
        state.mobileSidebarOpen = false;
        render();
        break;
      case "close-about":
        setState({ showAboutModal: false });
        break;
      case "open-schedule":
        setState({ showScheduleModal: true });
        break;
      case "close-schedule":
        setState({ showScheduleModal: false });
        break;
      case "nav-support":
        if (state.selectedApp) {
          state.selectedApp = null;
          state.mobileSidebarOpen = false;
          render();
          setTimeout(() => {
            const element = document.getElementById("support-complaints-section");
            if (element) element.scrollIntoView({ behavior: "smooth" });
          }, 100);
        } else {
          const element = document.getElementById("support-complaints-section");
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          } else {
            window.open(getWhatsAppLink(VODAFONE_CASH_NUMBER, "مرحباً وكالة الجوكر المعتمدة، لدي شكوى أو استفسار وأحتاج لمساعدتكم الفورية."), "_blank");
          }
          state.mobileSidebarOpen = false;
          render();
        }
        break;
      case "clear-search":
        setState({ searchQuery: "" });
        break;
      case "select-app":
        actionSelectApp(btn.getAttribute("data-app-id"));
        break;
      case "deselect-app":
        actionDeselectApp();
        break;
      case "select-country":
        actionSelectCountry(btn.getAttribute("data-country-id"));
        break;
      case "select-package":
        actionSelectPackage(btn.getAttribute("data-package-id"));
        break;
      case "activate-custom":
        actionActivateCustomPackage();
        break;
      case "select-agent":
        actionSelectAgent(btn.getAttribute("data-agent-phone"));
        break;
      case "deselect-agent":
        actionDeselectAgent();
        break;
      case "set-payment-method":
        actionSetEgyptPaymentMethod(btn.getAttribute("data-method"));
        break;
      case "select-cash-number":
        actionSelectCashNumber(btn.getAttribute("data-number"));
        break;
      case "copy-text":
        actionCopyText(btn.getAttribute("data-copy"), btn.getAttribute("data-msg"));
        break;
      case "copy-selected-cash":
        actionCopySelectedCash();
        break;
      case "trigger-file-input": {
        const fileInput = document.getElementById("receipt-file-input");
        if (fileInput) fileInput.click();
        break;
      }
      case "remove-receipt":
        actionRemoveReceipt();
        break;
      default:
        break;
    }
  });

  root.addEventListener("input", (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    switch (t.id) {
      case "search-input":
        state.searchQuery = t.value;
        render();
        break;
      case "custom-amount-input": {
        // Keep only digits and a single decimal point (mirrors the numeric
        // restriction of the original type="number" field, without the
        // browser's cursor-reset issue on re-render).
        let cleaned = t.value.replace(/[^0-9.]/g, "");
        const firstDot = cleaned.indexOf(".");
        if (firstDot !== -1) {
          cleaned = cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
        }
        if (cleaned !== t.value) t.value = cleaned;
        actionCustomAmountInput(cleaned);
        break;
      }
      case "app-id-input":
        state.appId = t.value;
        render();
        break;
      case "app-username-input":
        state.appUsername = t.value;
        render();
        break;
      case "sender-phone-input":
        if (state.selectedCountry && state.selectedCountry.countryName === "مصر") {
          const digitsVal = t.value.replace(/\D/g, "");
          if (digitsVal.length <= 11) {
            state.senderPhone = digitsVal;
            render();
          } else {
            // Keep the field from exceeding 11 digits, mirroring the original
            t.value = state.senderPhone;
          }
        } else {
          state.senderPhone = t.value;
          render();
        }
        break;
      case "customer-name-input":
        state.customerName = t.value;
        render();
        break;
      default:
        break;
    }
  });

  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t && t.id === "receipt-file-input") {
      handleImageChange(t.files);
    }
  });

  root.addEventListener("submit", (e) => {
    const form = e.target.closest("#order-form");
    if (form) {
      handleOrderSubmit(e);
    }
  });
}

function initGoldCoinTap() {
  document.addEventListener("click", (e) => {
    const coin = e.target.closest("#gold-coin-tap");
    if (coin) {
      handleCoinTap(e.clientX, e.clientY);
    }
  });
  document.addEventListener("touchstart", (e) => {
    const coin = e.target.closest("#gold-coin-tap");
    if (coin && e.touches && e.touches.length > 0) {
      handleCoinTap(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
}

// ---------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------
function init() {
  preloadAllImages();
  autoSelectActiveAgentOnLoad();
  initEventDelegation();
  initGoldCoinTap();
  render();
}

document.addEventListener("DOMContentLoaded", init);
