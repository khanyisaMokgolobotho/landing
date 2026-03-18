const canvas = document.getElementById("particles");
const ctx = canvas ? canvas.getContext("2d") : null;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const countdownElements = {
  days: document.getElementById("countdown-days"),
  hours: document.getElementById("countdown-hours"),
  minutes: document.getElementById("countdown-minutes"),
  seconds: document.getElementById("countdown-seconds"),
  status: document.getElementById("countdown-status")
};

const agendaButtons = Array.from(document.querySelectorAll("[data-track-filter]"));
const agendaCards = Array.from(document.querySelectorAll(".agenda-card"));
const agendaStatus = document.getElementById("agenda-status");
const agendaEmpty = document.getElementById("agenda-empty");

const faqButtons = Array.from(document.querySelectorAll(".faq-question"));

const registrationForm = document.getElementById("registration-form");
const registrationType = document.getElementById("registration-type");
const affiliationLabel = document.getElementById("affiliation-label");
const affiliationInput = document.getElementById("affiliation");
const detailLabel = document.getElementById("detail-label");
const detailField = document.getElementById("detail-field");
const formStatus = document.getElementById("form-status");

const expoStart = new Date("2026-03-26T09:00:00+02:00");
const expoEnd = new Date("2026-03-26T16:30:00+02:00");

let particles = [];
let animationFrameId = null;

function resizeCanvas() {
  if (!canvas) {
    return;
  }

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticles() {
  if (!canvas) {
    return;
  }

  const colors = [
    "rgba(124,58,237,",
    "rgba(6,182,212,",
    "rgba(245,158,11,",
    "rgba(236,72,153,"
  ];
  const total = window.innerWidth < 640 ? 28 : 52;

  particles = Array.from({ length: total }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 0.5,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: Math.random() * 0.38 + 0.1
  }));
}

function stopParticles() {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function drawParticles() {
  if (!ctx || !canvas || reducedMotionQuery.matches) {
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0) particle.x = canvas.width;
    if (particle.x > canvas.width) particle.x = 0;
    if (particle.y < 0) particle.y = canvas.height;
    if (particle.y > canvas.height) particle.y = 0;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = particle.color + particle.alpha + ")";
    ctx.fill();
  });

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 120) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(124,58,237,${0.07 * (1 - distance / 120)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  animationFrameId = window.requestAnimationFrame(drawParticles);
}

function startParticles() {
  if (!ctx || !canvas || reducedMotionQuery.matches) {
    stopParticles();
    return;
  }

  stopParticles();
  resizeCanvas();
  createParticles();
  drawParticles();
}

function updateCountdown() {
  if (!countdownElements.days) {
    return;
  }

  const now = new Date();
  let diff = expoStart.getTime() - now.getTime();
  let statusMessage = "Registration is open for learners, schools, partners, and sponsors.";

  if (now >= expoStart && now <= expoEnd) {
    diff = 0;
    statusMessage = "The expo is happening today.";
  } else if (now > expoEnd) {
    diff = 0;
    statusMessage = "The 26 March 2026 expo date has passed. Use the form to stay connected for the next update.";
  }

  const totalSeconds = Math.max(0, Math.floor(diff / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  countdownElements.days.textContent = String(days).padStart(2, "0");
  countdownElements.hours.textContent = String(hours).padStart(2, "0");
  countdownElements.minutes.textContent = String(minutes).padStart(2, "0");
  countdownElements.seconds.textContent = String(seconds).padStart(2, "0");
  countdownElements.status.textContent = statusMessage;
}

function applyAgendaFilter(track) {
  let visibleCount = 0;

  agendaButtons.forEach((button) => {
    const isActive = button.dataset.trackFilter === track;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  agendaCards.forEach((card) => {
    const tracks = (card.dataset.tracks || "").split(" ").filter(Boolean);
    const matches = track === "all" || tracks.includes(track);

    card.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    }
  });

  if (agendaEmpty) {
    agendaEmpty.hidden = visibleCount !== 0;
  }

  if (agendaStatus) {
    agendaStatus.textContent =
      track === "all"
        ? "Showing all agenda items."
        : `Showing ${visibleCount} ${track} session${visibleCount === 1 ? "" : "s"}.`;
  }
}

function setFaqState(button, expanded) {
  const panel = document.getElementById(button.getAttribute("aria-controls"));

  button.setAttribute("aria-expanded", String(expanded));
  if (panel) {
    panel.hidden = !expanded;
  }
}

function updateRegistrationLabels() {
  if (!registrationType || !affiliationLabel || !affiliationInput || !detailLabel || !detailField) {
    return;
  }

  const config = {
    learner: {
      affiliationLabel: "School",
      affiliationPlaceholder: "Your school name",
      detailLabel: "Grade",
      detailPlaceholder: "Grade 12, Grade 11, or similar"
    },
    school: {
      affiliationLabel: "School",
      affiliationPlaceholder: "School name",
      detailLabel: "Role",
      detailPlaceholder: "Teacher, counsellor, principal, or organiser"
    },
    partner: {
      affiliationLabel: "Organisation",
      affiliationPlaceholder: "Organisation name",
      detailLabel: "Role",
      detailPlaceholder: "Your role in the organisation"
    },
    sponsor: {
      affiliationLabel: "Company",
      affiliationPlaceholder: "Company name",
      detailLabel: "Role",
      detailPlaceholder: "Marketing lead, CSR lead, or similar"
    },
    default: {
      affiliationLabel: "School or Organisation",
      affiliationPlaceholder: "Your school or organisation",
      detailLabel: "Grade or Role",
      detailPlaceholder: "Grade 12 learner or your role"
    }
  };

  const activeConfig = config[registrationType.value] || config.default;

  affiliationLabel.textContent = activeConfig.affiliationLabel;
  affiliationInput.placeholder = activeConfig.affiliationPlaceholder;
  detailLabel.textContent = activeConfig.detailLabel;
  detailField.placeholder = activeConfig.detailPlaceholder;
}

if (canvas && ctx) {
  startParticles();
  window.addEventListener("resize", startParticles);

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", startParticles);
  } else if (typeof reducedMotionQuery.addListener === "function") {
    reducedMotionQuery.addListener(startParticles);
  }
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

agendaButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyAgendaFilter(button.dataset.trackFilter || "all");
  });
});
applyAgendaFilter("all");

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    faqButtons.forEach((otherButton) => {
      if (otherButton !== button) {
        setFaqState(otherButton, false);
      }
    });

    setFaqState(button, !isExpanded);
  });
});

if (registrationType) {
  registrationType.addEventListener("change", updateRegistrationLabels);
  updateRegistrationLabels();
}

if (registrationForm && formStatus) {
  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.className = "form-status";

    if (!registrationForm.checkValidity()) {
      formStatus.textContent = "Please complete the required fields before submitting your registration interest.";
      formStatus.classList.add("error");
      registrationForm.reportValidity();
      return;
    }

    const formData = new FormData(registrationForm);
    const fullName = String(formData.get("fullName") || "").trim();
    const type = String(formData.get("registrationType") || "").trim();
    const firstName = fullName.split(/\s+/)[0] || "there";
    const typeLabels = {
      learner: "learner",
      school: "school group",
      partner: "partner",
      sponsor: "sponsor"
    };

    try {
      const currentEntries = JSON.parse(localStorage.getItem("ga-rankuwa-career-tech-expo-interest") || "[]");
      currentEntries.push({
        fullName,
        email: String(formData.get("email") || "").trim(),
        registrationType: type,
        savedAt: new Date().toISOString()
      });
      localStorage.setItem("ga-rankuwa-career-tech-expo-interest", JSON.stringify(currentEntries));
    } catch (error) {
      // Local storage may be unavailable in some browsers; the UX should still continue.
    }

    formStatus.textContent = `Thanks, ${firstName}. Your ${typeLabels[type] || "registration"} interest has been captured.`;
    formStatus.classList.add("success");
    registrationForm.reset();
    updateRegistrationLabels();
  });
}
