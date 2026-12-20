/**
 * Landing page interactions
 * - Mobile nav
 * - Reveal on scroll
 * - Reviews toggle
 * - Booking calendar & time slots
 * - Form validation and Telegram submission
 *
 * Telegram setup:
 * 1) Create a bot via @BotFather and paste token below.
 * 2) Get chat ID (for @ltanya69) and paste below.
 * 3) When both are set, submissions are sent directly to Telegram.
 *    If not set, the form opens a prefilled Telegram chat as a fallback.
 */
const TELEGRAM_CONFIG = {
  botToken: "", // e.g. "123456:ABC-DEF..."
  chatId: "",   // e.g. "123456789"
  username: "ltanya69" // fallback username for t.me link
};

/**
 * Schedule configuration.
 * day: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
 * ranges: [startHour, startMin, endHour, endMin] (end is the latest possible start)
 * stepMinutes: interval between slot starts
 */
const SCHEDULE = {
  stepMinutes: 90,
  days: {
    1: { ranges: [[8, 0, 11, 0], [14, 0, 21, 0]] }, // Mon
    2: { ranges: [[8, 0, 10, 0], [16, 0, 21, 0]] }, // Tue
    3: { ranges: [[8, 0, 11, 0], [14, 0, 21, 0]] }, // Wed
    4: { ranges: [[8, 0, 10, 0], [16, 0, 21, 0]] }, // Thu
    5: { ranges: [[8, 0, 11, 0], [14, 0, 21, 0]] }  // Fri
    // 0,6: no slots
  },
  bookingWindowDays: 45,
  minLeadHours: 6
};

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initMobileNav();
  initReveal();
  initReviews();
  initPlanButtons();
  initToTop();
  initFooterYear();
  initBookingForm();
});

/* -------------------- Header -------------------- */
function initHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return;

  const close = () => {
    toggle.classList.remove("is-open");
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Открыть меню");
    document.body.classList.remove("nav-open");
  };

  const open = () => {
    toggle.classList.add("is-open");
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Закрыть меню");
    document.body.classList.add("nav-open");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.classList.contains("is-open");
    if (isOpen) close(); else open();
  });

  menu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => close());
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  document.addEventListener("click", (e) => {
    if (!menu.classList.contains("is-open")) return;
    if (headerContains(e.target, toggle) || headerContains(e.target, menu)) return;
    close();
  });

  // reset on resize to desktop
  let lastWide = window.innerWidth > 1080;
  window.addEventListener("resize", () => {
    const wide = window.innerWidth > 1080;
    if (wide && !lastWide) close();
    lastWide = wide;
  });
}

function headerContains(target, el) {
  return el && (el === target || el.contains(target));
}

/* -------------------- Reveal -------------------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  items.forEach((el) => observer.observe(el));
}

/* -------------------- Reviews -------------------- */
function initReviews() {
  document.querySelectorAll(".review-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-target");
      const more = id ? document.getElementById(id) : null;
      if (!more) return;
      const open = more.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Свернуть" : "Читать полностью";
    });
  });
}

/* -------------------- Plan buttons -------------------- */
function initPlanButtons() {
  document.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.getAttribute("data-plan");
      const message = document.getElementById("message");
      if (!message || !plan) return;
      const prefix = "Интересует формат: " + plan + ".";
      const current = message.value.trim();
      if (!current) {
        message.value = prefix;
      } else if (!current.includes(plan)) {
        message.value = prefix + "\n" + current;
      }
    });
  });
}

/* -------------------- Footer / misc -------------------- */
function initFooterYear() {
  const el = document.getElementById("footer-year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function initToTop() {
  const btn = document.getElementById("to-top");
  if (!btn) return;
  const toggle = () => btn.classList.toggle("is-visible", window.scrollY > 600);
  toggle();
  window.addEventListener("scroll", toggle, { passive: true });
  btn.addEventListener("click", () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  });
}

/* -------------------- Booking form -------------------- */
function initBookingForm() {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const contactInput = document.getElementById("contact");
  const messageInput = document.getElementById("message");
  const consentInput = document.getElementById("consent");
  const honeypot = document.getElementById("website");
  const dateInput = document.getElementById("selected-date");
  const timeInput = document.getElementById("selected-time");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  const successEl = document.getElementById("form-success");
  const successDetails = document.getElementById("success-details");
  const newBookingBtn = document.getElementById("new-booking");

  const calendar = new Calendar({
    container: document.getElementById("calendar"),
    monthLabel: document.getElementById("cal-month"),
    grid: document.getElementById("cal-grid"),
    prevBtn: document.getElementById("cal-prev"),
    nextBtn: document.getElementById("cal-next"),
    dateInput: dateInput,
    onSelect: (dateStr) => {
      clearError("err-date");
      renderSlots(dateStr);
    }
  });
  calendar.render();

  function renderSlots(dateStr) {
    const slotsEl = document.getElementById("slots");
    const hintEl = document.getElementById("slots-hint");
    const tInput = document.getElementById("selected-time");
    slotsEl.innerHTML = "";
    tInput.value = "";
    clearError("err-time");

    if (!dateStr) {
      hintEl.textContent = "Сначала выберите дату";
      return;
    }

    const slots = getSlotsForDate(dateStr);
    const label = formatDateHuman(dateStr);
    if (!slots.length) {
      hintEl.textContent = "На " + label + " свободных слотов нет. Выберите другую дату.";
      return;
    }

    hintEl.textContent = "Доступное время на " + label + ":";
    slots.forEach((time) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot";
      btn.textContent = time;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.dataset.time = time;
      btn.addEventListener("click", () => {
        slotsEl.querySelectorAll(".slot").forEach((s) => {
          s.classList.toggle("is-selected", s === btn);
          s.setAttribute("aria-checked", s === btn ? "true" : "false");
        });
        tInput.value = time;
        clearError("err-time");
      });
      slotsEl.appendChild(btn);
    });
  }

  function showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }
  function clearError(id) {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  }
  function clearAllErrors() {
    ["err-name", "err-contact", "err-date", "err-time", "err-consent"].forEach(clearError);
    [nameInput, contactInput].forEach((i) => i.classList.remove("has-error"));
    consentInput.classList.remove("has-error");
    statusEl.textContent = "";
    statusEl.className = "form-status";
  }

  [nameInput, contactInput].forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("has-error");
      const errId = input.id === "name" ? "err-name" : "err-contact";
      clearError(errId);
    });
  });
  consentInput.addEventListener("change", () => {
    consentInput.classList.remove("has-error");
    clearError("err-consent");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();

    if (honeypot && honeypot.value.trim()) {
      showSuccess({ name: nameInput.value.trim(), contact: contactInput.value.trim(), date: dateInput.value, time: timeInput.value, message: messageInput.value.trim() });
      form.reset();
      return;
    }

    let ok = true;
    const name = nameInput.value.trim();
    const contact = contactInput.value.trim();
    const comment = messageInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const consent = consentInput.checked;

    if (!name) { showError("err-name", "Пожалуйста, укажите ваше имя."); nameInput.classList.add("has-error"); ok = false; }
    else if (name.length < 2) { showError("err-name", "Имя слишком короткое."); nameInput.classList.add("has-error"); ok = false; }

    if (!contact) { showError("err-contact", "Укажите, как с вами связаться (Telegram, телефон или e-mail)."); contactInput.classList.add("has-error"); ok = false; }
    else if (contact.length < 3) { showError("err-contact", "Контакт выглядит слишком коротким."); contactInput.classList.add("has-error"); ok = false; }

    if (!date) { showError("err-date", "Пожалуйста, выберите дату."); ok = false; }
    if (!time) { showError("err-time", "Пожалуйста, выберите время."); ok = false; }
    if (date && time) {
      const slots = getSlotsForDate(date);
      if (!slots.includes(time)) {
        showError("err-time", "Это время недоступно. Пожалуйста, выберите другой слот.");
        ok = false;
      }
    }
    if (!consent) { showError("err-consent", "Нужно согласие на обработку персональных данных."); consentInput.classList.add("has-error"); ok = false; }

    if (!ok) {
      const firstError = form.querySelector(".form-error:not(:empty)");
      if (firstError) {
        const field = firstError.closest(".form-field");
        if (field) field.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const payload = { name, contact, comment, date, time };
    submitBtn.disabled = true;
    submitBtn.querySelector(".btn-submit-text").textContent = "Отправляем...";

    try {
      await submitBooking(payload);
      showSuccess(payload);
      form.reset();
      calendar.clearSelection();
      renderSlots("");
    } catch (err) {
      console.error("Booking submit error:", err);
      const text = buildMessage(payload);
      const tgUrl = "https://t.me/" + TELEGRAM_CONFIG.username + "?text=" + encodeURIComponent(text);
      statusEl.textContent = "Не удалось отправить автоматически. Открою Telegram, чтобы вы могли отправить заявку вручную.";
      window.open(tgUrl, "_blank", "noopener");
      setTimeout(() => {
        showSuccess(payload);
        form.reset();
        calendar.clearSelection();
        renderSlots("");
      }, 600);
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector(".btn-submit-text").textContent = "Записаться";
    }
  });

  function showSuccess(payload) {
    form.style.display = "none";
    successEl.classList.add("is-visible");
    successEl.setAttribute("aria-hidden", "false");

    const parts = [];
    if (payload.name) parts.push("<p><span>Имя:</span> " + escapeHtml(payload.name) + "</p>");
    if (payload.date && payload.time) parts.push("<p><span>Дата и время:</span> " + escapeHtml(formatDateHuman(payload.date)) + ", " + escapeHtml(payload.time) + "</p>");
    if (payload.contact) parts.push("<p><span>Контакт:</span> " + escapeHtml(payload.contact) + "</p>");
    successDetails.innerHTML = parts.join("");
    successEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function resetForm() {
    form.reset();
    clearAllErrors();
    calendar.clearSelection();
    renderSlots("");
    form.style.display = "";
    successEl.classList.remove("is-visible");
    successEl.setAttribute("aria-hidden", "true");
    successDetails.innerHTML = "";
  }

  if (newBookingBtn) {
    newBookingBtn.addEventListener("click", () => {
      resetForm();
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}


/* -------------------- Calendar -------------------- */
class Calendar {
  constructor({ container, monthLabel, grid, prevBtn, nextBtn, dateInput, onSelect }) {
    this.container = container;
    this.monthLabel = monthLabel;
    this.grid = grid;
    this.prevBtn = prevBtn;
    this.nextBtn = nextBtn;
    this.dateInput = dateInput;
    this.onSelect = onSelect;

    const today = startOfDay(new Date());
    this.today = today;
    this.minDate = today;
    this.maxDate = addDays(today, SCHEDULE.bookingWindowDays);
    this.viewYear = today.getFullYear();
    this.viewMonth = today.getMonth();
    this.selected = null;

    this.prevBtn.addEventListener("click", () => this.changeMonth(-1));
    this.nextBtn.addEventListener("click", () => this.changeMonth(1));
  }

  changeMonth(delta) {
    const d = new Date(this.viewYear, this.viewMonth + delta, 1);
    // don't go before min month or after max month
    const minMonth = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), 1);
    const maxMonth = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), 1);
    if (d < minMonth || d > maxMonth) return;
    this.viewYear = d.getFullYear();
    this.viewMonth = d.getMonth();
    this.render();
  }

  clearSelection() {
    this.selected = null;
    this.dateInput.value = "";
    this.render();
  }

  selectDate(dateStr) {
    this.selected = dateStr;
    this.dateInput.value = dateStr;
    this.render();
    if (this.onSelect) this.onSelect(dateStr);
  }

  render() {
    const monthNames = [
      "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
      "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
    ];
    this.monthLabel.textContent = monthNames[this.viewMonth] + " " + this.viewYear;

    const minMonth = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), 1);
    const maxMonth = new Date(this.maxDate.getFullYear(), this.maxDate.getMonth(), 1);
    const viewMonthStart = new Date(this.viewYear, this.viewMonth, 1);
    this.prevBtn.disabled = viewMonthStart <= minMonth;
    this.nextBtn.disabled = viewMonthStart >= maxMonth;

    this.grid.innerHTML = "";
    const firstDay = new Date(this.viewYear, this.viewMonth, 1);
    const lastDay = new Date(this.viewYear, this.viewMonth + 1, 0);

    // Monday-based offset
    let offset = firstDay.getDay() - 1;
    if (offset < 0) offset = 6;

    // previous month fillers
    for (let i = 0; i < offset; i++) {
      const dayNum = new Date(this.viewYear, this.viewMonth, -offset + i + 1).getDate();
      const cell = document.createElement("span");
      cell.className = "cal-day is-outside";
      cell.textContent = String(dayNum);
      cell.setAttribute("aria-hidden", "true");
      this.grid.appendChild(cell);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      const dateObj = new Date(this.viewYear, this.viewMonth, day);
      const dateStr = toISODate(dateObj);
      const available = isDateAvailable(dateStr);
      const isToday = sameDay(dateObj, this.today);
      const isSelected = this.selected === dateStr;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = String(day);
      btn.dataset.date = dateStr;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
      btn.setAttribute("aria-label", formatDateHuman(dateStr) + (available ? "" : ", недоступно"));

      if (isToday) btn.classList.add("is-today");
      if (isSelected) btn.classList.add("is-selected");
      if (available) {
        btn.classList.add("is-available");
      } else {
        btn.classList.add("is-unavailable");
        btn.disabled = true;
        btn.tabIndex = -1;
      }

      if (available) {
        btn.addEventListener("click", () => this.selectDate(dateStr));
      }

      this.grid.appendChild(btn);
    }

    // next month fillers to complete the grid
    const totalCells = offset + lastDay.getDate();
    const remainder = totalCells % 7;
    if (remainder !== 0) {
      const fill = 7 - remainder;
      for (let i = 1; i <= fill; i++) {
        const cell = document.createElement("span");
        cell.className = "cal-day is-outside";
        cell.textContent = String(i);
        cell.setAttribute("aria-hidden", "true");
        this.grid.appendChild(cell);
      }
    }
  }
}

/* -------------------- Slots / dates -------------------- */
function isDateAvailable(dateStr) {
  const date = parseISODate(dateStr);
  if (!date) return false;
  const today = startOfDay(new Date());
  const max = addDays(today, SCHEDULE.bookingWindowDays);
  if (date < today || date > max) return false;

  const dow = date.getDay();
  const dayConfig = SCHEDULE.days[dow];
  if (!dayConfig) return false;

  // also ensure there is at least one slot not in the past
  const slots = getSlotsForDate(dateStr);
  return slots.length > 0;
}

function getSlotsForDate(dateStr) {
  const date = parseISODate(dateStr);
  if (!date) return [];
  const dow = date.getDay();
  const dayConfig = SCHEDULE.days[dow];
  if (!dayConfig) return [];

  const today = startOfDay(new Date());
  const max = addDays(today, SCHEDULE.bookingWindowDays);
  if (date < today || date > max) return [];

  const now = new Date();
  const minLeadMs = (SCHEDULE.minLeadHours || 0) * 60 * 60 * 1000;
  const slots = [];

  dayConfig.ranges.forEach((range) => {
    const [sh, sm, eh, em] = range;
    let minutes = sh * 60 + sm;
    const endMinutes = eh * 60 + em;
    while (minutes <= endMinutes) {
      const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
      const mm = String(minutes % 60).padStart(2, "0");
      const slotTime = hh + ":" + mm;

      // filter out past slots for today (with lead time)
      const slotDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minutes / 60), minutes % 60, 0, 0);
      if (slotDate.getTime() - now.getTime() >= minLeadMs) {
        slots.push(slotTime);
      }
      minutes += SCHEDULE.stepMinutes;
    }
  });

  return slots;
}

function parseISODate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d;
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatDateHuman(dateStr) {
  const d = parseISODate(dateStr);
  if (!d) return dateStr;
  const months = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
  ];
  const weekdays = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
  return d.getDate() + " " + months[d.getMonth()] + " (" + weekdays[d.getDay()] + ")";
}


/* -------------------- Telegram submit -------------------- */
function buildMessage(payload) {
  const lines = [
    "📝 Новая заявка с сайта",
    "",
    "Имя: " + payload.name,
    "Контакт: " + payload.contact,
    "Дата: " + formatDateHuman(payload.date),
    "Время: " + payload.time
  ];
  if (payload.comment) {
    lines.push("Комментарий: " + payload.comment);
  }
  lines.push("");
  lines.push("Источник: лендинг-визитка");
  return lines.join("\n");
}

async function submitBooking(payload) {
  const token = (TELEGRAM_CONFIG.botToken || "").trim();
  const chatId = (TELEGRAM_CONFIG.chatId || "").trim();
  const text = buildMessage(payload);

  if (!token || !chatId) {
    // No bot configured: open Telegram chat as fallback and resolve.
    const tgUrl = "https://t.me/" + TELEGRAM_CONFIG.username + "?text=" + encodeURIComponent(text);
    window.open(tgUrl, "_blank", "noopener");
    return { ok: true, fallback: true };
  }

  const url = "https://api.telegram.org/bot" + token + "/sendMessage";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: text
    })
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error("Telegram API error: " + res.status + " " + body);
  }

  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    throw new Error("Telegram API returned not ok");
  }
  return data;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
