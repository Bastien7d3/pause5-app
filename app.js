(() => {
  const BRAND_CONTENT = {
    samsung: {
      diagTitle: "App info",
      diagOther: "Désinstaller les mises à jour",
      diagAllow: "Allow restricted settings",
      step2Desc:
        "Ouvrez <strong>Pause5</strong> → touchez <strong>Activer</strong> sur <em>Accès aux données d’utilisation</em> → touchez une fois la ligne grisée <strong>Allow permission</strong> (puis OK). Ensuite, faites un appui long sur l’icône Pause5 → <strong>ⓘ (App info)</strong> → menu <strong>⋮</strong> en haut à droite → <strong>Allow restricted settings</strong>.",
      step2Tip:
        "Astuce Samsung One UI : les 3 points ⋮ n’apparaissent qu’après avoir touché une première fois le switch grisé. Pensez aussi à vérifier que « Auto Blocker » n’est pas activé.",
      step4Desc:
        "Dans la fiche <strong>App info</strong> de Pause5 → <strong>Batterie</strong> → sélectionnez <strong>Non restreinte (Unrestricted)</strong> pour éviter que One UI ne coupe la surveillance en arrière-plan."
    },
    pixel: {
      diagTitle: "Infos sur l’appli",
      diagOther: "Forcer l’arrêt",
      diagAllow: "Autoriser les paramètres restreints",
      step2Desc:
        "Appuyez sur <strong>Ouvrir Fiche App (⋮)</strong> directement depuis Pause5 (ou <em>Paramètres → Applis → Pause5</em>), puis touchez les <strong>3 points ⋮</strong> en haut à droite → <strong>Autoriser les paramètres restreints</strong> et validez avec votre empreinte ou code PIN.",
      step2Tip:
        "Si l’option n’apparaît pas encore, touchez une fois le switch grisé dans « Accès aux données d’utilisation » puis revenez dans la fiche appli.",
      step4Desc:
        "Dans <em>Infos sur l’appli → Utilisation de la batterie de l’appli</em>, sélectionnez <strong>Non restreinte</strong> pour garder le chrono de 5 minutes fiable."
    },
    xiaomi: {
      diagTitle: "Infos sur l’appli",
      diagOther: "Autres autorisations",
      diagAllow: "Autoriser les paramètres restreints",
      step2Desc:
        "Dans Pause5, touchez <strong>Ouvrir Fiche App (⋮)</strong> (ou <em>Paramètres → Applications → Gérer les applis → Pause5</em>). Selon la marque, activez <strong>Autoriser les paramètres restreints</strong> en haut via <strong>⋮</strong> ou tout en bas de la page.",
      step2Tip:
        "Sur Xiaomi / HyperOS, activez aussi « Démarrage automatique » et « Afficher les fenêtres pop-up en arrière-plan » si le blocage met du temps à apparaître.",
      step4Desc:
        "Dans <em>Économiseur de batterie</em> de la fiche Pause5, choisissez <strong>Aucune restriction</strong> pour éviter l’arrêt automatique du service."
    }
  };

  // Theme handling
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const THEME_KEY = "pause5_site_theme";

  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-theme", mode);
      themeLabel.textContent = mode === "dark" ? "Sombre" : "Clair";
    } else {
      root.removeAttribute("data-theme");
      themeLabel.textContent = "Auto";
    }
  }

  let currentTheme = localStorage.getItem(THEME_KEY) || "auto";
  applyTheme(currentTheme);

  themeBtn.addEventListener("click", () => {
    const order = ["auto", "light", "dark"];
    currentTheme = order[(order.indexOf(currentTheme) + 1) % order.length];
    localStorage.setItem(THEME_KEY, currentTheme);
    applyTheme(currentTheme);
  });

  // Gentle iOS detection notice
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    document.getElementById("ios-notice").classList.add("visible");
  }

  // Brand segmented control
  const tabs = document.querySelectorAll(".seg-btn[data-brand]");
  const diagTitle = document.getElementById("diag-header-title");
  const diagOther = document.getElementById("diag-item-other");
  const diagAllow = document.getElementById("diag-item-allow");
  const step2Desc = document.getElementById("step-2-desc");
  const step2Tip = document.getElementById("step-2-tip");
  const step4Desc = document.getElementById("step-4-desc");
  const BRAND_KEY = "pause5_site_brand";

  function setBrand(brand) {
    const data = BRAND_CONTENT[brand] || BRAND_CONTENT.samsung;
    tabs.forEach((btn) => {
      btn.setAttribute("aria-selected", btn.dataset.brand === brand ? "true" : "false");
    });
    diagTitle.textContent = data.diagTitle;
    diagOther.textContent = data.diagOther;
    diagAllow.textContent = data.diagAllow;
    step2Desc.innerHTML = data.step2Desc;
    step2Tip.textContent = data.step2Tip;
    step4Desc.innerHTML = data.step4Desc;
    localStorage.setItem(BRAND_KEY, brand);
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => setBrand(btn.dataset.brand));
  });

  setBrand(localStorage.getItem(BRAND_KEY) || "samsung");

  // Interactive checklist persisted in localStorage
  const STEPS_KEY = "pause5_site_steps_v1";
  const stepRows = document.querySelectorAll(".step-row[data-step]");
  const progressFill = document.getElementById("progress-fill");
  const progressLabel = document.getElementById("progress-label");

  let checkedSteps = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STEPS_KEY) || "[]");
    if (Array.isArray(saved)) checkedSteps = new Set(saved);
  } catch {
    checkedSteps = new Set();
  }

  function renderChecklist() {
    stepRows.forEach((row) => {
      const id = row.dataset.step;
      const done = checkedSteps.has(id);
      row.classList.toggle("done", done);
      row.setAttribute("aria-checked", done ? "true" : "false");
    });
    const count = checkedSteps.size;
    progressFill.style.width = `${(count / stepRows.length) * 100}%`;
    progressLabel.textContent = count === stepRows.length ? "4 / 4 · Prêt !" : `${count} / ${stepRows.length}`;
  }

  function toggleStep(row) {
    const id = row.dataset.step;
    if (checkedSteps.has(id)) {
      checkedSteps.delete(id);
    } else {
      checkedSteps.add(id);
    }
    localStorage.setItem(STEPS_KEY, JSON.stringify([...checkedSteps]));
    renderChecklist();
  }

  stepRows.forEach((row) => {
    row.addEventListener("click", () => toggleStep(row));
    row.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleStep(row);
      }
    });
  });

  renderChecklist();

  // Interactive 3-second hold-to-override simulator
  const HOLD_MS = 3000;
  let remaining = 1;
  let overrides = 0;
  let holdTimer = null;
  let holdStart = 0;
  let lastSecondPulse = 0;

  const simPill = document.getElementById("sim-pill");
  const simPillText = document.getElementById("sim-pill-text");
  const simIcon = document.getElementById("sim-icon");
  const simCopy = document.getElementById("sim-copy");
  const simTokens = document.getElementById("sim-tokens");
  const simOverrides = document.getElementById("sim-overrides");
  const btnToken = document.getElementById("sim-btn-token");
  const btnHold = document.getElementById("sim-btn-hold");
  const holdFill = document.getElementById("sim-hold-fill");
  const holdLabel = document.getElementById("sim-hold-label");
  const simFeedback = document.getElementById("sim-feedback");

  function vibrate(ms) {
    if (typeof navigator.vibrate === "function") {
      try { navigator.vibrate(ms); } catch { /* ignore */ }
    }
  }

  function renderSim() {
    const isOverride = remaining === 0;
    simPill.classList.toggle("override", isOverride);
    simIcon.classList.toggle("override", isOverride);
    simPillText.textContent = isOverride ? "Quota épuisé" : "En pause";
    simCopy.textContent = isOverride
      ? "Vous avez épuisé vos jetons de 5 minutes pour aujourd’hui."
      : "Prenez un instant avant d’ouvrir une fenêtre de 5 minutes.";
    simTokens.textContent = `${remaining} / 1`;
    simTokens.classList.toggle("warn", isOverride);
    simOverrides.textContent = `${overrides}`;
    simOverrides.classList.toggle("warn", overrides > 0);
    simOverrides.classList.toggle("neutral", overrides === 0);
    btnToken.hidden = isOverride;
    btnHold.hidden = !isOverride;
  }

  document.getElementById("sim-btn-close").addEventListener("click", () => {
    simFeedback.textContent = "Fermé → retour immédiat à l’écran d’accueil.";
  });

  btnToken.addEventListener("click", () => {
    if (remaining > 0) {
      remaining -= 1;
      vibrate(15);
      simFeedback.textContent = "Jeton de 5 min utilisé. Solde à 0 : essayez maintenant l’appui long de 3 s.";
      renderSim();
    }
  });

  function resetHoldVisual() {
    holdFill.style.width = "0%";
    holdLabel.textContent = "Maintenir 3 s pour Override (+5 min)";
    btnHold.classList.remove("holding", "light-text");
  }

  function startHold(e) {
    e.preventDefault();
    if (holdTimer) return;
    holdStart = performance.now();
    lastSecondPulse = 0;
    btnHold.classList.add("holding");
    vibrate(12);

    holdTimer = setInterval(() => {
      const elapsed = performance.now() - holdStart;
      const pct = Math.min(100, (elapsed / HOLD_MS) * 100);
      const secLeft = Math.max(0, (HOLD_MS - elapsed) / 1000).toFixed(1).replace(".", ",");
      holdFill.style.width = `${pct}%`;
      holdLabel.textContent = `Maintenir encore ${secLeft} s…`;
      if (pct > 52) btnHold.classList.add("light-text");

      const elapsedSec = Math.floor(elapsed / 1000);
      if (elapsedSec > lastSecondPulse && elapsedSec < 3) {
        lastSecondPulse = elapsedSec;
        vibrate(10);
      }

      if (elapsed >= HOLD_MS) {
        clearInterval(holdTimer);
        holdTimer = null;
        overrides += 1;
        vibrate(45);
        holdLabel.textContent = "Override accordé !";
        simFeedback.textContent = `Override n°${overrides} enregistré (+5 min comptabilisées dans le suivi).`;
        renderSim();
        setTimeout(resetHoldVisual, 750);
      }
    }, 20);
  }

  function cancelHold() {
    if (!holdTimer) return;
    clearInterval(holdTimer);
    holdTimer = null;
    resetHoldVisual();
    simFeedback.textContent = "Override annulé (relâché avant 3 secondes).";
  }

  btnHold.addEventListener("pointerdown", startHold);
  btnHold.addEventListener("pointerup", cancelHold);
  btnHold.addEventListener("pointerleave", cancelHold);
  btnHold.addEventListener("pointercancel", cancelHold);

  document.getElementById("sim-reset").addEventListener("click", () => {
    remaining = 1;
    overrides = 0;
    resetHoldVisual();
    simFeedback.textContent = "Aperçu réinitialisé.";
    renderSim();
  });

  renderSim();

  // Copy SHA-256
  const copyBtn = document.getElementById("btn-copy-sha");
  const shaText = document.getElementById("sha256-text").textContent.trim();
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shaText);
      copyBtn.textContent = "Copié";
      setTimeout(() => { copyBtn.textContent = "Copier"; }, 1800);
    } catch {
      copyBtn.textContent = "Erreur";
    }
  });
})();
