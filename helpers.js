// =====================================================================
// helpers.js — Time zones / shifts / image / clipboard / WhatsApp helpers
// Converted 1:1 from the top of src/App.tsx (React/TypeScript) — logic unchanged.
// =====================================================================

// 🕒 SUPPORT AGENTS WORK SHIFTS DEFINITIONS & TZ CONVERSIONS HELPERS
const SHIFTS = [
  { agent: "بسكوته", start: 8, end: 11 },
  { agent: "سمسمه", start: 11, end: 15 },
  { agent: "شيمو", start: 15, end: 18 },
  { agent: "رؤي", start: 18, end: 20 },
  { agent: "سمسمه", start: 20, end: 22 },
  { agent: "شيمو", start: 22, end: 24 },
  { agent: "بسكوته", start: 0, end: 2 },
  { agent: "رؤي", start: 2, end: 5 }
];

const AGENT_SHIFTS_EGYPT = {
  "بسكوته": ["08:00 صباحًا إلى 11:00 صباحًا", "12:00 منتصف الليل إلى 02:00 صباحًا"],
  "سمسمه": ["11:00 صباحًا إلى 03:00 مساءً", "08:00 مساءً إلى 10:00 مساءً"],
  "شيمو": ["03:00 مساءً إلى 06:00 مساءً", "10:00 مساءً إلى 12:00 منتصف الليل"],
  "رؤي": ["06:00 مساءً إلى 08:00 مساءً", "02:00 صباحًا إلى 05:00 صباحًا"],
};

function normalizeArabicName(name) {
  return name
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/وو+/g, "و")
    .replace(/ي+/g, "ي");
}

function getEgyptDecimalHour() {
  try {
    const now = new Date();
    const cairoStr = now.toLocaleString("en-US", { timeZone: "Africa/Cairo" });
    const cairoDate = new Date(cairoStr);
    const hour = cairoDate.getHours();
    const minute = cairoDate.getMinutes();
    const decimal = hour + minute / 60;
    return { hour, minute, decimal };
  } catch (e) {
    const now = new Date();
    const utcHour = now.getUTCHours();
    const utcMinute = now.getUTCMinutes();
    const egyptHour = (utcHour + 3) % 24;
    return { hour: egyptHour, minute: utcMinute, decimal: egyptHour + utcMinute / 60 };
  }
}

function formatCairoHourInZone(hr, targetZone) {
  try {
    const tz = targetZone || (typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Africa/Cairo") || "Africa/Cairo";
    const now = new Date();

    const cairoParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }).formatToParts(now);

    const year = parseInt(cairoParts.find(p => p.type === "year")?.value || String(now.getFullYear()));
    const month = parseInt(cairoParts.find(p => p.type === "month")?.value || String(now.getMonth() + 1)) - 1;
    const day = parseInt(cairoParts.find(p => p.type === "day")?.value || String(now.getDate()));

    const h = Math.floor(hr) % 24;
    const m = Math.round((hr % 1) * 60);

    const utcGuess = new Date(Date.UTC(year, month, day, h, m));

    const cairoHourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Cairo",
      hour: "numeric",
      minute: "numeric",
      hour12: false
    }).format(utcGuess);

    const [cairoH, cairoM] = cairoHourStr.split(":").map(Number);
    const offsetMinutes = (cairoH * 60 + (cairoM || 0)) - (h * 60 + m);

    const actualTimestamp = utcGuess.getTime() - (offsetMinutes * 60 * 1000);
    const resultDate = new Date(actualTimestamp);

    const formatted = new Intl.DateTimeFormat("ar-EG", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(resultDate);

    return formatted;
  } catch (e) {
    const h = Math.floor(hr) % 24;
    const m = String(Math.round((hr % 1) * 60)).padStart(2, "0");
    const period = h >= 12 ? "مساءً" : "صباحًا";
    const dh = h % 12 === 0 ? 12 : h % 12;
    return `${String(dh).padStart(2, "0")}:${m} ${period}`;
  }
}

function convertEgyptShiftRangeToLocal(startHour, endHour, targetZone) {
  const startStr = formatCairoHourInZone(startHour, targetZone);
  const endStr = formatCairoHourInZone(endHour, targetZone);
  return `من ${startStr} إلى ${endStr}`;
}

function getActiveAgentName() {
  const { decimal } = getEgyptDecimalHour();
  for (const shift of SHIFTS) {
    if (decimal >= shift.start && decimal < shift.end) {
      return shift.agent;
    }
  }
  return "";
}

function friendlyTimeZoneName(tz) {
  if (tz === "Africa/Cairo") return "توقيت مصر القياسي 🇪🇬 (القاهرة)";
  if (tz === "Asia/Riyadh") return "توقيت السعودية القياسي 🇸🇦 (الرياض)";
  if (tz === "Asia/Kuwait") return "توقيت الكويت 🇰🇼";
  if (tz === "Asia/Qatar") return "توقيت قطر 🇶🇦";
  if (tz === "Asia/Baghdad") return "توقيت العراق 🇮🇶";
  if (tz === "Asia/Amman") return "توقيت الأردن 🇯🇴";
  if (tz === "Asia/Beirut") return "توقيت لبنان 🇱🇧";
  if (tz === "Africa/Tripoli") return "توقيت ليبيا 🇱🇾";
  if (tz === "Africa/Algiers") return "توقيت الجزائر 🇩🇿";
  if (tz === "Africa/Tunis") return "توقيت تونس 🇹🇳";
  if (tz === "Africa/Casablanca") return "توقيت المغرب 🇲🇦";
  if (tz === "Asia/Dubai") return "توقيت الإمارات 🇦🇪";
  return `توقيت بلدك كزائر (${tz})`;
}

// 🌟 HELPERS TO OPTIMIZE, HOST receipts anonymously, AND enable clipboard copy
function getCompressedPngBlob(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        // Maintain high fidelity while reducing weight to max 1000px
        const maxW = 1000;
        const maxH = 1000;
        let width = img.width;
        let height = img.height;
        if (width > maxW || height > maxH) {
          if (width > height) {
            height *= maxW / width;
            width = maxW;
          } else {
            width *= maxH / height;
            height = maxH;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to convert canvas to blob"));
            }
          }, "image/png");
        } else {
          reject(new Error("Canvas context is null"));
        }
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      if (readerEvent.target?.result) {
        img.src = readerEvent.target.result;
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

async function uploadReceiptToTempServer(blob) {
  const formData = new FormData();
  formData.append("file", blob, "receipt_screenshot.png");

  // Method 1: tmpfiles.org
  try {
    const response = await fetch("https://tmpfiles.org/api/v1/upload", {
      method: "POST",
      body: formData,
    });
    if (response.ok) {
      const json = await response.json();
      if (json && json.status === "success" && json.data && json.data.url) {
        const rawUrl = json.data.url;
        // Transform view URL into direct asset download link
        return rawUrl.replace("https://tmpfiles.org/", "https://tmpfiles.org/dl/");
      }
    }
  } catch (error) {
    console.error("Error uploading to tmpfiles:", error);
  }

  // Method 2: file.io
  try {
    const response = await fetch("https://file.io", {
      method: "POST",
      body: formData,
    });
    if (response.ok) {
      const json = await response.json();
      if (json && json.success && json.link) {
        return json.link;
      }
    }
  } catch (err) {
    console.error("Error uploading to file.io:", err);
  }

  return "";
}

async function copyImageBlobToClipboard(blob) {
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      const item = new window.ClipboardItem({ [blob.type]: blob });
      await navigator.clipboard.write([item]);
      return true;
    }
  } catch (error) {
    console.error("Failed to copy image to clipboard:", error);
  }
  return false;
}
