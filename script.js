// ===== اللغة =====
let lang = localStorage.getItem("lang") || "ar";

// ترجع النص العربي أو الإنجليزي
function t(ar, en) {
  return lang === "ar" ? ar : en;
}

// ===== الوضع المظلم =====
function updateThemeButton() {
  const isDark = document.body.classList.contains("dark");
  document.querySelector("#themeBtn").textContent = isDark
    ? t("☀️ الوضع الفاتح", "☀️ Light mode")
    : t("🌙 الوضع المظلم", "🌙 Dark mode");
}

if (localStorage.getItem("dark") === "yes") {
  document.body.classList.add("dark");
}

document.querySelector("#themeBtn").addEventListener("click", function () {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("dark", isDark ? "yes" : "no");
  updateThemeButton();
});

// ===== أنواع المشاريع: مصفوفة تملأ القائمة =====
const types = [
  { value: "distribution", ar: "مشروع التوزيع", en: "Distribution project" },
  { value: "transmission", ar: "مشروع النقل", en: "Transmission project" },
];

const projectType = document.querySelector("#projectType");
if (projectType) {
  for (const type of types) {
    const option = document.createElement("option");
    option.value = type.value;
    option.textContent = type.ar;
    option.dataset.en = type.en;
    projectType.append(option);
  }
}

// ===== تغيير لغة الصفحة =====
function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = t("rtl", "ltr");
  document.querySelectorAll("[data-en]").forEach(function (el) {
    if (!el.dataset.ar) el.dataset.ar = el.textContent; // نحفظ العربي أول مرة
    el.textContent = t(el.dataset.ar, el.dataset.en);
  });
  document.querySelector("#langBtn").textContent = t("🌐 English", "🌐 العربية");
  updateThemeButton();
}

document.querySelector("#langBtn").addEventListener("click", function () {
  lang = t("en", "ar");
  localStorage.setItem("lang", lang);
  const message = document.querySelector("#formMessage");
  if (message) message.textContent = "";
  applyLanguage();
});

applyLanguage();

// ===== النموذج والتذكرة (صفحة الطلب فقط) =====
const form = document.querySelector("#requestForm");

if (form) {
  const nameInput = document.querySelector("#name");
  const requestType = document.querySelector("#requestType");
  const email = document.querySelector("#email");
  const phone = document.querySelector("#phone");
  const date = document.querySelector("#date");
  const message = document.querySelector("#formMessage");

  // تنقل الخيار المختار إلى التذكرة باللغتين
  function copyChoice(id, select) {
    const option = select.options[select.selectedIndex];
    const cell = document.querySelector(id);
    cell.dataset.ar = option.dataset.ar || option.textContent;
    cell.dataset.en = option.dataset.en;
    cell.textContent = t(cell.dataset.ar, cell.dataset.en);
  }

  function showTicket() {
    const count = Number(localStorage.getItem("count")) + 1;
    localStorage.setItem("count", count);

    document.querySelector("#tCount").textContent = "#" + count;
    document.querySelector("#tName").textContent = nameInput.value.trim();
    document.querySelector("#tEmail").textContent = email.value.trim();
    document.querySelector("#tPhone").textContent = phone.value.trim();
    document.querySelector("#tDate").textContent = date.value;
    copyChoice("#tRequest", requestType);
    copyChoice("#tProject", projectType);
    document.querySelector("#tCode").textContent =
      "REQ-" + Math.floor(100000 + Math.random() * 900000);

    document.querySelector("#formPanel").classList.add("hidden");
    document.querySelector("#ticket").classList.remove("hidden");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // نمنع إعادة تحميل الصفحة

    [nameInput, requestType, email, phone, date, projectType].forEach(function (field) {
      field.classList.remove("invalid");
    });

    const number = phone.value.trim();
    let error = "";
    let wrong = null;

    if (nameInput.value.trim().length < 3) {
      wrong = nameInput;
      error = t("اكتب اسمك (3 أحرف على الأقل).", "Enter your name (at least 3 letters).");
    } else if (requestType.value === "") {
      wrong = requestType;
      error = t("اختر نوع الطلب.", "Choose the request type.");
    } else if (!email.value.includes("@")) {
      wrong = email;
      error = t("اكتب بريدًا صحيحًا.", "Enter a valid email.");
    } else if (number.length !== 10 || !number.startsWith("05") || isNaN(number)) {
      wrong = phone;
      error = t("اكتب جوالًا من 10 أرقام يبدأ بـ 05.", "Enter 10 digits starting with 05.");
    } else if (date.value === "" || new Date(date.value) < new Date()) {
      wrong = date;
      error = t("اختر تاريخًا قادمًا.", "Choose a future date.");
    } else if (projectType.value === "") {
      wrong = projectType;
      error = t("اختر نوع المشروع.", "Choose the project type.");
    }

    message.textContent = error;
    if (wrong) {
      wrong.classList.add("invalid");
    } else {
      showTicket();
    }
  });

  document.querySelector("#printBtn").addEventListener("click", function () {
    window.print();
  });

  // يفتح برنامج البريد برسالة جاهزة، والزائر يضغط إرسال
  document.querySelector("#mailBtn").addEventListener("click", function () {
    let body = "";
    document.querySelectorAll("#ticket dt").forEach(function (label) {
      body += label.textContent + " " + label.nextElementSibling.textContent + "\n";
    });
    body += document.querySelector("#tCode").textContent;

    window.location.href =
      "mailto:" + encodeURIComponent(document.querySelector("#tEmail").textContent) +
      "?subject=" + encodeURIComponent(t("طلب مشروع", "Project request")) +
      "&body=" + encodeURIComponent(body);
  });
}
