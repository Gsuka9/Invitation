const WHATSAPP_NUMBER = "255695042280";

const panels = {
  invitation: document.querySelector("#invitation"),
  plans: document.querySelector("#plans")
};

const plansPanel = document.querySelector("#plans");
const timeInput = document.querySelector("#visit-time");
const ownIdeaInput = document.querySelector("#own-idea");
const replyLink = document.querySelector("#whatsapp-reply");
const replyStatus = document.querySelector("#reply-status");
const declineButton = document.querySelector("#decline-invite");
const declineButtonHome = declineButton.parentElement;
const declinePrompt = document.querySelector("#decline-prompt");
const declinePrompts = [
  "Oh no! Are you sure you can't make it?",
  "I have some rumors that you'd like to hear. Najua wewe ni mmbea",
  "Trust me, this umbea is worth knowing. You don't want to miss it!",
  "I promise it will be fun! Would you like to come over?",
  "Last chance, Faith: would you like to spend Christmas together?"
];
const declinePositions = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 0, y: 0 },
  { x: 0.5, y: 0.5 }
];
let declineAttempts = 0;

function showPanel(nextPanel, focusTarget) {
  Object.values(panels).forEach((panel) => {
    panel.hidden = panel !== nextPanel;
    panel.classList.remove("is-arriving");
  });

  nextPanel.classList.add("is-arriving");
  nextPanel.addEventListener("animationend", () => {
    nextPanel.classList.remove("is-arriving");
  }, { once: true });

  window.scrollTo({ top: 0, behavior: "smooth" });
  focusTarget.focus();
}

function makeWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function selectedActivities() {
  return Array.from(plansPanel.querySelectorAll('input[name="activities"]:checked'))
    .map((input) => input.value);
}

function updateReplyLink() {
  const activities = selectedActivities();
  const time = timeInput.value;
  const ownIdea = ownIdeaInput.value.trim();

  if (activities.length === 0 && ownIdea.length === 0 && !time) {
    replyLink.removeAttribute("href");
    replyLink.setAttribute("aria-disabled", "true");
    replyLink.tabIndex = -1;
    replyStatus.textContent = "Choose a time, activity, or add your own idea to prepare a reply.";
    return;
  }

  const message = [
    "Hi! I'd love to come over for Christmas on December 25.",
    activities.length ? `These plans sound fun: ${activities.join(", ")}.` : "",
    ownIdea ? `My idea: ${ownIdea}.` : "",
    time ? `I can come at ${time}.` : "Let's choose a time that works for us."
  ].filter(Boolean).join("\n");

  replyLink.href = makeWhatsAppUrl(message);
  replyLink.setAttribute("aria-disabled", "false");
  replyLink.tabIndex = 0;
  replyStatus.textContent = "Your message is ready. WhatsApp will open with your choices filled in.";
}

document.querySelector("#accept-invite").addEventListener("click", () => {
  showPanel(panels.plans, document.querySelector("#plans-title"));
});

declineButton.addEventListener("click", () => {
  if (declineAttempts === declinePrompts.length) {
    declineButtonHome.append(declineButton);
    declineButton.classList.remove("is-dodging");
    declineButton.style.removeProperty("left");
    declineButton.style.removeProperty("top");
    showPanel(panels.plans, document.querySelector("#plans-title"));
    return;
  }

  declineAttempts += 1;
  declinePrompt.textContent = declinePrompts[declineAttempts - 1];
  if (declineAttempts === 1) {
    document.body.append(declineButton);
  }

  if (declineAttempts === declinePrompts.length) {
    declineButton.textContent = "Yes";
    declineButton.classList.remove("button-no");
    declineButton.classList.add("button-yes");
  }

  const position = declinePositions[declineAttempts - 1];
  declineButton.classList.add("is-dodging");
  const margin = 12;
  declineButton.style.left = `${margin}px`;
  declineButton.style.top = `${margin}px`;
  const { width, height } = declineButton.getBoundingClientRect();
  const left = margin + (window.innerWidth - width - 2 * margin) * position.x;
  const top = margin + (window.innerHeight - height - 2 * margin) * position.y;
  declineButton.style.left = `${left}px`;
  declineButton.style.top = `${top}px`;
});

plansPanel.addEventListener("input", updateReplyLink);
plansPanel.addEventListener("change", updateReplyLink);

replyLink.addEventListener("click", (event) => {
  if (replyLink.getAttribute("aria-disabled") === "true") {
    event.preventDefault();
    replyStatus.textContent = "Choose a time, activity, or add your own idea first.";
    document.querySelector("#activity-gingerbread").focus();
  }
});

updateReplyLink();
