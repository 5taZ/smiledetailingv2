(() => {
  const STORAGE_KEY = "smiledetailing_luxury_prices_v1";
  const cfg = window.STUDIO_CONFIG;

  function loadOverrides() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { zones: {}, services: {} };
    } catch {
      return { zones: {}, services: {} };
    }
  }

  let overrides = loadOverrides();

  const WEEKDAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const MONTHS = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
  ];
  const today = new Date();
  const calendarDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    return {
      id: `${d.getDate()}.${d.getMonth() + 1}`,
      weekday: WEEKDAYS[d.getDay()],
      dayNum: d.getDate(),
      label: `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`,
      booked: i < 2,
    };
  });

  const state = {
    carClassId: "crossover",
    filmId: "tpu",
    selectedDateId: calendarDays[2].id,
    selectedZones: new Set(["front-bumper", "headlights", "hood", "front-fenders", "mirrors-pillars"]),
    selectedServices: new Set(),
  };

  // DOM refs
  const classPillsEl = document.getElementById("classPills");
  const servicesGalleryEl = document.getElementById("servicesGallery");
  const presetRowEl = document.getElementById("presetRow");
  const finishRowEl = document.getElementById("finishRow");
  const studioStageEl = document.getElementById("studioStage");
  const hudClassPillEl = document.getElementById("hudClassPill");
  const hudFinishPillEl = document.getElementById("hudFinishPill");
  const hotspotsLayerEl = document.getElementById("hotspotsLayer");
  const zoneChipsGridEl = document.getElementById("zoneChipsGrid");

  const dockCountEl = document.getElementById("dockCount");
  const dockLinesEl = document.getElementById("dockLines");
  const dockDiscountEl = document.getElementById("dockDiscount");
  const dockDiscountValEl = document.getElementById("dockDiscountVal");
  const calMonthLabelEl = document.getElementById("calMonthLabel");
  const calGridEl = document.getElementById("calGrid");
  const coverageNumEl = document.getElementById("coverageNum");
  const coverageFillEl = document.getElementById("coverageFill");
  const dockDateEl = document.getElementById("dockDate");
  const dockDaysEl = document.getElementById("dockDays");
  const dockMicronsEl = document.getElementById("dockMicrons");
  const checkoutTotalEl = document.getElementById("checkoutTotal");

  const mobileBarSubEl = document.getElementById("mobileBarSub");
  const mobileBarTotalEl = document.getElementById("mobileBarTotal");

  const carModelInput = document.getElementById("carModelInput");
  const phoneInput = document.getElementById("phoneInput");
  const consentCheck = document.getElementById("consentCheck");
  const formErrorEl = document.getElementById("formError");
  const bookingForm = document.getElementById("bookingForm");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3000);
  }

  function formatBYN(n) {
    return `${Math.round(n).toLocaleString("ru-RU")} BYN`;
  }

  function getCarClass() {
    return cfg.carClasses.find((c) => c.id === state.carClassId) || cfg.carClasses[1];
  }

  function getFilm() {
    return cfg.filmTypes.find((f) => f.id === state.filmId) || cfg.filmTypes[1];
  }

  function getZoneBase(z) {
    const ov = overrides.zones?.[z.id];
    return typeof ov === "number" && ov > 0 ? ov : z.basePrice;
  }

  function getServiceBase(s) {
    const ov = overrides.services?.[s.id];
    return typeof ov === "number" && ov > 0 ? ov : s.basePrice;
  }

  function calcZonePrice(z) {
    return Math.round((getZoneBase(z) * getCarClass().multiplier * getFilm().multiplier) / 10) * 10;
  }

  function calcServicePrice(s) {
    return Math.round((getServiceBase(s) * getCarClass().multiplier) / 10) * 10;
  }

  function formatDays(d) {
    if (d <= 0) return "—";
    if (d <= 0.5) return "3–5 часов";
    if (d <= 1.2) return "1 день";
    if (d <= 2.2) return "1–2 дня";
    if (d <= 3.5) return "2–3 дня";
    return "3–5 дней";
  }

  function getSelectedDateLabel() {
    const f = calendarDays.find((d) => d.id === state.selectedDateId);
    return f ? f.label : "По согласованию";
  }

  function computeEstimate() {
    const items = [];
    let ppfSubtotal = 0;
    let totalDays = 0;
    let coverage = 0;

    cfg.hotspots.forEach((z) => {
      if (state.selectedZones.has(z.id)) {
        const price = calcZonePrice(z);
        ppfSubtotal += price;
        totalDays += z.days;
        coverage += z.weight;
        items.push({ label: `PPF · ${z.label}`, price });
      }
    });

    const isFull = state.selectedZones.size === cfg.hotspots.length;
    const discount = isFull ? Math.round((ppfSubtotal * cfg.fullBodyDiscount) / 10) * 10 : 0;

    let svcSubtotal = 0;
    cfg.services
      .filter((s) => !s.isPpfLink)
      .forEach((s) => {
        if (state.selectedServices.has(s.id)) {
          const price = calcServicePrice(s);
          svcSubtotal += price;
          totalDays += s.days;
          items.push({ label: s.shortLabel, price });
        }
      });

    return {
      items,
      discount,
      total: ppfSubtotal - discount + svcSubtotal,
      totalDays,
      coveragePct: Math.min(100, coverage),
    };
  }

  function renderClassPills() {
    classPillsEl.innerHTML = cfg.carClasses
      .map(
        (c) => `
        <button type="button" class="class-pill" data-class="${c.id}" aria-pressed="${state.carClassId === c.id}">
          ${c.label}
        </button>`
      )
      .join("");
  }

  function renderServicesGallery() {
    servicesGalleryEl.innerHTML = cfg.services
      .map((s) => {
        const selected = !s.isPpfLink && state.selectedServices.has(s.id);
        const btnText = s.isPpfLink
          ? "Выбрать зоны ↓"
          : selected
            ? "В смете ✓"
            : "В расчёт +";
        return `
          <article class="atelier-card ${selected ? "is-selected" : ""}">
            <div class="atelier-media">
              <img src="${s.image}" alt="${s.imageAlt}" loading="lazy" />
            </div>
            <div class="atelier-body">
              <div>
                <div class="atelier-top">
                  <h3 class="atelier-title">${s.title}</h3>
                  <span class="atelier-dur">${s.duration}</span>
                </div>
                <p class="atelier-desc">${s.summary}</p>
              </div>
              <div class="atelier-foot">
                <div class="atelier-price">
                  от ${formatBYN(calcServicePrice(s))}
                  ${s.verified ? "<small>Прайс Smiledetailing</small>" : ""}
                </div>
                <button
                  type="button"
                  class="btn ${selected ? "btn-champagne" : "btn-outline"} btn-sm"
                  data-gallery-svc="${s.id}"
                >
                  ${btnText}
                </button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function isPresetActive(p) {
    return (
      p.zones.length === state.selectedZones.size &&
      p.services.length === state.selectedServices.size &&
      p.zones.every((id) => state.selectedZones.has(id)) &&
      p.services.every((id) => state.selectedServices.has(id))
    );
  }

  function renderConfigurator() {
    const carClass = getCarClass();
    const film = getFilm();

    presetRowEl.innerHTML =
      cfg.presets
        .map(
          (p) => `
          <button type="button" class="chip-btn ${isPresetActive(p) ? "is-active" : ""}" data-preset="${p.id}">
            ${p.label}
          </button>`
        )
        .join("") + '<button type="button" class="chip-btn" data-preset="clear">Сбросить</button>';

    finishRowEl.innerHTML = cfg.filmTypes
      .map(
        (f) => `
        <button type="button" class="chip-btn" data-film="${f.id}" aria-pressed="${state.filmId === f.id}">
          ${f.label}
        </button>`
      )
      .join("");

    studioStageEl.className = `studio-stage ${film.finishClass}`;
    hudClassPillEl.innerHTML = `Класс: <strong>${carClass.short}</strong>`;
    hudFinishPillEl.innerHTML = `Покрытие: <strong>${film.label}</strong>`;

    hotspotsLayerEl.innerHTML = cfg.hotspots
      .map((z) => {
        const selected = state.selectedZones.has(z.id);
        const sideClass = z.side === "left" ? "hotspot-left" : "hotspot-right";
        return `
          <button
            type="button"
            class="hotspot ${sideClass} ${selected ? "is-selected" : ""}"
            style="left: ${z.x}%; top: ${z.y}%"
            data-zone="${z.id}"
            aria-pressed="${selected}"
            aria-label="${z.label} — ${formatBYN(calcZonePrice(z))}"
          >
            <span class="hotspot-dot"></span>
            <span class="hotspot-tag">${z.shortTag} · ${formatBYN(calcZonePrice(z))}</span>
          </button>`;
      })
      .join("");

    zoneChipsGridEl.innerHTML = cfg.hotspots
      .map((z) => {
        const selected = state.selectedZones.has(z.id);
        return `
          <button type="button" class="zone-chip ${selected ? "is-selected" : ""}" data-zone="${z.id}" aria-pressed="${selected}">
            <span class="zone-chip-name">${z.label}</span>
            <span class="zone-chip-price">${formatBYN(calcZonePrice(z))}</span>
          </button>`;
      })
      .join("");
  }

  function renderDock() {
    const est = computeEstimate();
    const film = getFilm();

    dockCountEl.textContent = `${est.items.length} поз.`;
    if (est.items.length === 0) {
      dockLinesEl.innerHTML =
        '<div style="font-size:0.86rem;color:var(--ink-muted)">Выберите зоны оклейки на автомобиле или услуги в галерее выше.</div>';
    } else {
      dockLinesEl.innerHTML = est.items
        .map(
          (it) => `
          <div class="dock-line">
            <span>${it.label}</span>
            <span>${formatBYN(it.price)}</span>
          </div>`
        )
        .join("");
    }

    if (est.discount > 0) {
      dockDiscountEl.hidden = false;
      dockDiscountValEl.textContent = `−${formatBYN(est.discount)}`;
    } else {
      dockDiscountEl.hidden = true;
    }

    calMonthLabelEl.textContent = `${MONTHS[today.getMonth()]} ${today.getFullYear()}`;
    calGridEl.innerHTML = calendarDays
      .map(
        (d) => `
        <button
          type="button"
          class="cal-day ${d.booked ? "is-booked" : ""} ${state.selectedDateId === d.id ? "is-selected" : ""}"
          data-cal-day="${d.id}"
          ${d.booked ? "disabled" : ""}
        >
          <span class="cal-day-w">${d.weekday}</span>
          <span class="cal-day-n">${d.dayNum}</span>
        </button>`
      )
      .join("");

    coverageNumEl.textContent = `${est.coveragePct}%`;
    coverageFillEl.style.width = `${est.coveragePct}%`;
    dockDateEl.textContent = getSelectedDateLabel();
    dockDaysEl.textContent = formatDays(est.totalDays);
    dockMicronsEl.textContent = `${film.microns} мкм`;

    checkoutTotalEl.textContent = formatBYN(est.total);
    mobileBarTotalEl.textContent = formatBYN(est.total);
    mobileBarSubEl.textContent =
      est.items.length > 0 ? `Позиций: ${est.items.length} · ${getSelectedDateLabel()}` : "Соберите расчёт";
  }

  function renderAll() {
    renderClassPills();
    renderServicesGallery();
    renderConfigurator();
    renderDock();
  }

  // Events
  classPillsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-class]");
    if (!btn) return;
    state.carClassId = btn.dataset.class;
    renderAll();
  });

  servicesGalleryEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-gallery-svc]");
    if (!btn) return;
    const id = btn.dataset.gallerySvc;
    if (id === "ppf") {
      document.getElementById("configurator").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (state.selectedServices.has(id)) {
      state.selectedServices.delete(id);
      showToast("Услуга убрана из сметы");
    } else {
      state.selectedServices.add(id);
      showToast("Услуга добавлена в смету");
    }
    renderAll();
  });

  presetRowEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preset]");
    if (!btn) return;
    const id = btn.dataset.preset;
    if (id === "clear") {
      state.selectedZones.clear();
      state.selectedServices.clear();
    } else {
      const p = cfg.presets.find((item) => item.id === id);
      if (!p) return;
      state.selectedZones = new Set(p.zones);
      state.selectedServices = new Set(p.services);
    }
    renderAll();
  });

  finishRowEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-film]");
    if (!btn) return;
    state.filmId = btn.dataset.film;
    renderAll();
  });

  function toggleZone(zoneId) {
    if (state.selectedZones.has(zoneId)) state.selectedZones.delete(zoneId);
    else state.selectedZones.add(zoneId);
    renderConfigurator();
    renderDock();
  }

  hotspotsLayerEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zone]");
    if (btn) toggleZone(btn.dataset.zone);
  });

  zoneChipsGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zone]");
    if (btn) toggleZone(btn.dataset.zone);
  });

  calGridEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cal-day]");
    if (!btn || btn.disabled) return;
    state.selectedDateId = btn.dataset.calDay;
    renderDock();
    showToast(`Дата визита выбрана: ${getSelectedDateLabel()}`);
  });

  document.getElementById("quickAddPolishBtn").addEventListener("click", () => {
    state.selectedServices.add("polishing");
    renderAll();
    document.getElementById("checkoutDock").scrollIntoView({ behavior: "smooth" });
    showToast("Полировка добавлена в смету");
  });

  const inspectStage = document.getElementById("inspectStage");
  inspectStage.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-inspect]");
    if (!tab) return;
    inspectStage.dataset.view = tab.dataset.inspect;
    inspectStage.querySelectorAll("[data-inspect]").forEach((btn) => {
      const active = btn.dataset.inspect === tab.dataset.inspect;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  });

  function formatBYPhone(raw) {
    let d = raw.replace(/\D/g, "");
    if (d.startsWith("80")) d = "375" + d.slice(2);
    else if (d.length > 0 && !d.startsWith("375") && !d.startsWith("37") && d.length <= 9) d = "375" + d;
    d = d.slice(0, 12);
    if (!d) return "";
    let out = "+" + d.slice(0, 3);
    if (d.length > 3) out += " (" + d.slice(3, 5);
    if (d.length >= 5) out += ") " + d.slice(5, 8);
    if (d.length > 8) out += "-" + d.slice(8, 10);
    if (d.length > 10) out += "-" + d.slice(10, 12);
    return out;
  }

  phoneInput.addEventListener("input", () => {
    phoneInput.value = formatBYPhone(phoneInput.value);
    if (formErrorEl.textContent) formErrorEl.textContent = "";
  });

  function buildSummary() {
    const est = computeEstimate();
    const lines = [
      `Заявка ${cfg.brand} (${cfg.city})`,
      `Авто: ${carModelInput.value.trim() || "не указано"} (${getCarClass().short})`,
      `Телефон: ${phoneInput.value.trim() || "не указан"}`,
      `Желаемая дата: ${getSelectedDateLabel()}`,
    ];
    if (state.selectedZones.size > 0) lines.push(`Плёнка: ${getFilm().label}`);
    lines.push("Выбрано:");
    if (est.items.length === 0) lines.push("— Консультация и осмотр");
    else est.items.forEach((it) => lines.push(`— ${it.label}: ${formatBYN(it.price)}`));
    if (est.discount > 0) lines.push(`Скидка (весь кузов): −${formatBYN(est.discount)}`);
    lines.push(`Ориентир: ${formatBYN(est.total)} (${formatDays(est.totalDays)})`);
    return lines.join("\n");
  }

  function validateForm() {
    formErrorEl.textContent = "";
    const digits = phoneInput.value.replace(/\D/g, "");
    if (digits.length < 12) {
      formErrorEl.textContent = "Введите полный номер в формате +375 (XX) XXX-XX-XX.";
      phoneInput.focus();
      return false;
    }
    if (!consentCheck.checked) {
      formErrorEl.textContent = "Подтвердите согласие на обработку данных (Закон РБ № 99-З).";
      return false;
    }
    return true;
  }

  function copyText(text) {
    return navigator.clipboard?.writeText ? navigator.clipboard.writeText(text).catch(() => {}) : Promise.resolve();
  }

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const text = buildSummary();
    copyText(text);
    window.open(`https://t.me/${cfg.telegramHandle}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    showToast("Смета скопирована · открыт чат Telegram");
  });

  document.getElementById("sendViberBtn").addEventListener("click", () => {
    if (!validateForm()) return;
    const text = buildSummary();
    copyText(text);
    window.location.href = `viber://forward?text=${encodeURIComponent(text)}`;
    showToast("Смета скопирована · открываем Viber");
  });

  document.getElementById("copySummaryBtn").addEventListener("click", () => {
    copyText(buildSummary()).then(() => showToast("Смета в BYN скопирована"));
  });

  function openOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeOverlay(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    const id = e.target.closest("[data-close]")?.getAttribute("data-close");
    if (id) closeOverlay(id);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeOverlay("ownerDrawer");
      closeOverlay("privacyModal");
    }
  });

  document.getElementById("openPrivacyBtn").addEventListener("click", () => openOverlay("privacyModal"));
  document.getElementById("openPrivacyFooterBtn").addEventListener("click", () => openOverlay("privacyModal"));

  const ownerDrawerBody = document.getElementById("ownerDrawerBody");
  function buildOwnerForm() {
    const svcRows = cfg.services
      .filter((s) => !s.isPpfLink)
      .map(
        (s) => `
        <label class="price-edit-row">
          <span>${s.shortLabel}</span>
          <input type="number" min="10" step="10" class="price-edit-input" data-edit-svc="${s.id}" value="${getServiceBase(s)}" />
        </label>`
      )
      .join("");
    const zoneRows = cfg.hotspots
      .map(
        (z) => `
        <label class="price-edit-row">
          <span>${z.label}</span>
          <input type="number" min="10" step="10" class="price-edit-input" data-edit-zone="${z.id}" value="${getZoneBase(z)}" />
        </label>`
      )
      .join("");
    ownerDrawerBody.innerHTML = `
      <p style="font-size:0.84rem;color:var(--ink-secondary);line-height:1.5">
        Базовые цены для класса «Седан» в BYN. Изменения мгновенно пересчитывают галерею услуг и 3D-конфигуратор.
      </p>
      <div class="price-edit-group"><h3>Услуги ателье (BYN)</h3>${svcRows}</div>
      <div class="price-edit-group"><h3>Зоны оклейки TPU 200 мкм (BYN)</h3>${zoneRows}</div>
    `;
  }

  document.getElementById("openOwnerDrawerBtn").addEventListener("click", () => {
    buildOwnerForm();
    openOverlay("ownerDrawer");
  });

  document.getElementById("saveOwnerPricesBtn").addEventListener("click", () => {
    const next = { zones: {}, services: {} };
    ownerDrawerBody.querySelectorAll("[data-edit-svc]").forEach((i) => {
      const v = Number(i.value);
      if (v > 0) next.services[i.dataset.editSvc] = v;
    });
    ownerDrawerBody.querySelectorAll("[data-edit-zone]").forEach((i) => {
      const v = Number(i.value);
      if (v > 0) next.zones[i.dataset.editZone] = v;
    });
    overrides = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // ignore
    }
    renderAll();
    closeOverlay("ownerDrawer");
    showToast("Прайс обновлён · конфигуратор пересчитан");
  });

  document.getElementById("resetOwnerPricesBtn").addEventListener("click", () => {
    overrides = { zones: {}, services: {} };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    buildOwnerForm();
    renderAll();
    showToast("Базовый прайс восстановлен");
  });

  renderAll();
})();
