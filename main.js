/* ==========================================================================
   Pooped? · 随你便 — Interactive Product Experience
   Language switcher, theme toggle, live iPhone demo, 3D Throne card showcase
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Language Switcher (EN / 简体中文)
     ------------------------------------------------------------------------ */
  const savedLang = localStorage.getItem("pooped_lang");
  const browserLang = (navigator.language || "en").toLowerCase().startsWith("zh") ? "zh" : "en";
  let currentLang = savedLang || browserLang;

  function applyLang(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    root.setAttribute("data-lang", currentLang);
    root.setAttribute("lang", currentLang === "zh" ? "zh-Hans" : "en");
    localStorage.setItem("pooped_lang", currentLang);

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const isActive = btn.getAttribute("data-set-lang") === currentLang;
      btn.setAttribute("aria-pressed", String(isActive));
    });

    if (window.__updateDynamicDemoText) {
      window.__updateDynamicDemoText();
    }
  }

  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.getAttribute("data-set-lang")));
  });

  /* ------------------------------------------------------------------------
     2. Theme Switcher (System / Light / Dark)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("pooped_theme");

  function effectiveDark() {
    const attr = root.getAttribute("data-theme");
    if (attr === "dark") return true;
    if (attr === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function updateThemeIcon() {
    if (!themeBtn) return;
    const isDark = effectiveDark();
    themeBtn.textContent = isDark ? "☀︎" : "☾";
    themeBtn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  updateThemeIcon();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = effectiveDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("pooped_theme", next);
      updateThemeIcon();
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     4. Coming Soon App Store Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("appstore-modal");
  if (modal) {
    document.querySelectorAll("[data-open-download]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
      });
    });

    const closeModal = () => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    };

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Hero iPhone Demo (Only on index.html)
     ------------------------------------------------------------------------ */
  const tapBtn = document.getElementById("demo-tap-btn");
  if (tapBtn) {
    const quotesEn = [
      "Five minutes of peace on the throne can fix almost any mood.",
      "The best ideas always show up when you have no pen in hand.",
      "Hydrate today, thank yourself tomorrow.",
      "No Wi-Fi needed for a truly legendary break.",
      "Leaving the bathroom two pounds lighter in spirit.",
      "Some people meditate on mountains; others meditate here.",
      "Remember: don't scroll until your legs fall asleep!"
    ];
    const quotesZh = [
      "宝座上五分钟的宁静，能治愈几乎所有坏情绪。",
      "绝妙的灵感，总在你手里没笔的时候突然降临。",
      "今天多喝水，明天感谢自己。",
      "真正的传奇时刻，根本不需要 Wi-Fi。",
      "走出洗手间，灵魂都轻了两斤。",
      "有人在山巅冥想，有人在这里悟道。",
      "温馨提示：别刷手机刷到腿麻哦！"
    ];

    let todayCount = 1;
    let streakDays = 14;
    let quoteIndex = 0;

    const tapStage = document.getElementById("demo-tap-stage");
    const tapRing = document.getElementById("demo-tap-ring");
    const countLabel = document.getElementById("demo-today-count");
    const streakEl = document.getElementById("demo-streak-val");
    const streakPill = document.getElementById("demo-streak-pill");
    const todayDot = document.getElementById("demo-today-dot");
    const quoteText = document.getElementById("demo-quote-text");

    function renderDemoStats() {
      if (countLabel) {
        countLabel.textContent =
          currentLang === "zh"
            ? `今日已打卡 ${todayCount} 次 · 轻点体验`
            : `${todayCount} logged today · Tap to try`;
      }
      if (streakEl) {
        streakEl.textContent = `${streakDays}d`;
      }
      if (todayDot) {
        todayDot.textContent = String(todayCount);
        todayDot.className = "week-dot today " + (todayCount >= 3 ? "l3" : todayCount === 2 ? "l2" : "l1");
      }
      if (quoteText) {
        const list = currentLang === "zh" ? quotesZh : quotesEn;
        quoteText.textContent = `“${list[quoteIndex % list.length]}”`;
      }
    }

    function spawnBurst() {
      const particles = ["✨", "💩", "🌟", "🫧", "👑", "🎉"];
      for (let i = 0; i < 8; i++) {
        const p = document.createElement("span");
        p.className = "burst-particle";
        p.textContent = particles[i % particles.length];
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() * 0.35 - 0.17);
        const dist = 56 + Math.random() * 34;
        p.style.left = "50%";
        p.style.top = "72px";
        p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        p.style.setProperty("--dy", `${Math.sin(angle) * dist - 14}px`);
        p.style.setProperty("--rot", `${Math.round(Math.random() * 60 - 30)}deg`);
        tapStage.appendChild(p);
        setTimeout(() => p.remove(), 880);
      }
    }

    tapBtn.addEventListener("click", () => {
      todayCount = todayCount >= 9 ? 1 : todayCount + 1;
      if (todayCount === 2) streakDays = 15;
      quoteIndex = (quoteIndex + 1) % quotesEn.length;

      tapBtn.classList.add("squish");
      setTimeout(() => tapBtn.classList.remove("squish"), 150);

      if (tapRing) {
        tapRing.classList.remove("animate");
        void tapRing.offsetWidth;
        tapRing.classList.add("animate");
      }
      if (streakPill) {
        streakPill.classList.add("bump");
        setTimeout(() => streakPill.classList.remove("bump"), 260);
      }

      spawnBurst();
      renderDemoStats();
    });

    // Interactive mood pills inside iPhone
    document.querySelectorAll(".mood-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".mood-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
      });
    });

    // Interactive bottom tab bar inside iPhone
    const phoneTitle = document.getElementById("demo-phone-title");
    const paneTitles = {
      today: { en: "Today", zh: "今天" },
      calendar: { en: "Calendar", zh: "日历" },
      awards: { en: "Awards", zh: "成就馆" }
    };
    let activePane = "today";

    function updatePhoneTitle() {
      if (phoneTitle) {
        phoneTitle.textContent = paneTitles[activePane][currentLang];
      }
    }

    document.querySelectorAll(".iphone-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activePane = tab.getAttribute("data-tab");
        document.querySelectorAll(".iphone-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        document.querySelectorAll(".app-pane").forEach((p) => {
          p.classList.toggle("active", p.getAttribute("data-pane") === activePane);
        });
        updatePhoneTitle();
      });
    });

    /* ----------------------------------------------------------------------
       6. 3D Throne Museum Interactive Collectible Card Showcase
       ---------------------------------------------------------------------- */
    const thrones = [
      {
        no: "NO. 15",
        icon: "👑",
        bg: "linear-gradient(145deg, #f9e39e 0%, #d4a03a 52%, #8e6115 100%)",
        editionEn: "SOLID 18K GOLD THRONE",
        editionZh: "18K 纯金宝座",
        titleEn: "Centurion",
        titleZh: "百日如一",
        criteriaEn: "Keep a 100-day streak",
        criteriaZh: "连续便便 100 天",
        defaultStyle: "obsidian"
      },
      {
        no: "NO. 13",
        icon: "🤖",
        bg: "linear-gradient(145deg, #4b5563 0%, #1f2937 55%, #0ea5e9 100%)",
        editionEn: "SMART CYBER BIDET",
        editionZh: "旗舰智能马桶",
        titleEn: "Royal Treatment",
        titleZh: "尊享座驾",
        criteriaEn: "Enjoy 5 Royal sessions",
        criteriaZh: "累计享受 5 次「畅快」体验",
        defaultStyle: "obsidian"
      },
      {
        no: "NO. 08",
        icon: "🌿",
        bg: "linear-gradient(145deg, #d7ebe2 0%, #86b3a0 55%, #4d7c6a 100%)",
        editionEn: "CELADON JADE PORCELAIN",
        editionZh: "青瓷雅座",
        titleEn: "Early Bird",
        titleZh: "早起顺畅",
        criteriaEn: "Log 5 mornings (05:00–08:59)",
        criteriaZh: "清晨 5:00–8:59 累计打卡 5 次",
        defaultStyle: "linen"
      },
      {
        no: "NO. 09",
        icon: "🌙",
        bg: "linear-gradient(145deg, #3b5998 0%, #1d356b 55%, #0f1c3d 100%)",
        editionEn: "MIDNIGHT COBALT PORCELAIN",
        editionZh: "霁蓝青花",
        titleEn: "Midnight Thinker",
        titleZh: "深夜常客",
        criteriaEn: "Log 5 late nights (23:00–04:59)",
        criteriaZh: "深夜 23:00–4:59 累计打卡 5 次",
        defaultStyle: "obsidian"
      },
      {
        no: "NO. 12",
        icon: "🌶️",
        bg: "linear-gradient(145deg, #d94a38 0%, #8c1d18 55%, #231817 100%)",
        editionEn: "CINNABAR & OBSIDIAN",
        editionZh: "朱砂玄玉",
        titleEn: "Spice Survivor",
        titleZh: "火辣勇士",
        criteriaEn: "Survive 3 Spicy sessions",
        criteriaZh: "累计经历 3 次「火辣」考验",
        defaultStyle: "obsidian"
      },
      {
        no: "NO. 14",
        icon: "✨",
        bg: "linear-gradient(145deg, #a66cc7 0%, #683482 55%, #371847 100%)",
        editionEn: "IMPERIAL PLUM PORCELAIN",
        editionZh: "御紫釉瓷",
        titleEn: "Full Spectrum",
        titleZh: "体验收藏家",
        criteriaEn: "Log all 5 vibes at least once",
        criteriaZh: "集齐全部 5 种体验标签",
        defaultStyle: "obsidian"
      },
      {
        no: "NO. 10",
        icon: "⚡",
        bg: "linear-gradient(145deg, #f3f1ed 0%, #d4cec4 58%, #9b9286 100%)",
        editionEn: "CERAMIC SQUAT PAN",
        editionZh: "经典蹲厕",
        titleEn: "Speed Squatter",
        titleZh: "稳扎马步",
        criteriaEn: "Complete 5 Express sessions",
        criteriaZh: "累计体验 5 次「秒杀」时刻",
        defaultStyle: "linen"
      },
      {
        no: "NO. 11",
        icon: "🪵",
        bg: "linear-gradient(145deg, #b5835a 0%, #7c502d 55%, #472b15 100%)",
        editionEn: "RUSTIC PIT OUTHOUSE",
        editionZh: "复古旱厕",
        titleEn: "True Grit",
        titleZh: "硬核铁腚",
        criteriaEn: "Power through 3 Tough sessions",
        criteriaZh: "历经 3 次「费劲」考验",
        defaultStyle: "linen"
      },
      {
        no: "NO. 07",
        icon: "🪶",
        bg: "linear-gradient(145deg, #ffffff 0%, #ece7df 58%, #cfc5b7 100%)",
        editionEn: "CLASSIC WHITE PORCELAIN",
        editionZh: "经典白瓷",
        titleEn: "Toilet Philosopher",
        titleZh: "厕所哲学家",
        criteriaEn: "Write 10 bathroom notes",
        criteriaZh: "写下 10 条粑粑感想",
        defaultStyle: "linen"
      }
    ];

    let selectedThroneIdx = 0;
    let cardStyle = "obsidian";

    const cardEl = document.getElementById("collectible-card");
    const ccNo = document.getElementById("cc-no");
    const ccMedallion = document.getElementById("cc-medallion");
    const ccEdition = document.getElementById("cc-edition");
    const ccTitle = document.getElementById("cc-title");
    const ccCriteria = document.getElementById("cc-criteria");
    const throneGrid = document.getElementById("throne-grid");

    function renderCardStyle() {
      if (!cardEl) return;
      cardEl.classList.toggle("style-obsidian", cardStyle === "obsidian");
      cardEl.classList.toggle("style-linen", cardStyle === "linen");
      document.querySelectorAll("[data-card-style]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-card-style") === cardStyle);
      });
    }

    function renderThroneCard(animate) {
      const t = thrones[selectedThroneIdx];
      if (!t || !cardEl) return;
      if (animate && ccMedallion) {
        ccMedallion.classList.add("swap");
        setTimeout(() => ccMedallion.classList.remove("swap"), 180);
      }
      if (ccNo) ccNo.textContent = t.no;
      if (ccMedallion) {
        ccMedallion.style.background = t.bg;
        ccMedallion.textContent = t.icon;
      }
      if (ccEdition) ccEdition.textContent = currentLang === "zh" ? t.editionZh : t.editionEn;
      if (ccTitle) ccTitle.textContent = currentLang === "zh" ? t.titleZh : t.titleEn;
      if (ccCriteria) ccCriteria.textContent = currentLang === "zh" ? t.criteriaZh : t.criteriaEn;
    }

    function buildThroneGrid() {
      if (!throneGrid) return;
      throneGrid.innerHTML = "";
      thrones.forEach((t, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "throne-btn" + (idx === selectedThroneIdx ? " active" : "");
        btn.innerHTML = `
          <div class="throne-btn-top">
            <div class="throne-swatch" style="background:${t.bg}">${t.icon}</div>
            <span class="throne-no">${t.no}</span>
          </div>
          <div>
            <strong>${currentLang === "zh" ? t.titleZh : t.titleEn}</strong>
            <small>${currentLang === "zh" ? t.editionZh : t.editionEn}</small>
          </div>
        `;
        btn.addEventListener("click", () => {
          selectedThroneIdx = idx;
          cardStyle = t.defaultStyle;
          renderCardStyle();
          renderThroneCard(true);
          throneGrid.querySelectorAll(".throne-btn").forEach((b, i) => {
            b.classList.toggle("active", i === idx);
          });
        });
        throneGrid.appendChild(btn);
      });
    }

    document.querySelectorAll("[data-card-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cardStyle = btn.getAttribute("data-card-style");
        renderCardStyle();
      });
    });

    // 3D Tilt & Holographic Foil Tracking on Collectible Card
    if (cardEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cardEl.addEventListener("pointermove", (e) => {
        const rect = cardEl.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 14;
        const ry = (x - 0.5) * 16;
        cardEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.015)`;
        cardEl.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        cardEl.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      });

      cardEl.addEventListener("pointerleave", () => {
        cardEl.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
        cardEl.style.setProperty("--mx", "50%");
        cardEl.style.setProperty("--my", "35%");
      });
    }

    window.__updateDynamicDemoText = () => {
      renderDemoStats();
      updatePhoneTitle();
      buildThroneGrid();
      renderThroneCard(false);
    };

    renderCardStyle();
  }

  // Apply initial language after hooks are registered
  applyLang(currentLang);
})();
