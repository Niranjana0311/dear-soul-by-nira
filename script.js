
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// Your existing Dear Soul Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDe04GOJfIxTYE0pq3Pnx7NtYx2eHXAX1M",
  authDomain: "dear-soul-ea89c.firebaseapp.com",
  projectId: "dear-soul-ea89c",
  storageBucket: "dear-soul-ea89c.firebasestorage.app",
  messagingSenderId: "563820510758",
  appId: "1:563820510758:web:94327955622da81082b0e7",
  measurementId: "G-0ZXTZ8JNXD"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// All nine existing category fields
const categories = [
  "littleMessage",
  "confession",
  "memory",
  "thankYou",
  "littleWish",
  "apology",
  "neverSaid",
  "before2026",
  "letter"
];

const form = document.getElementById("messageForm");
const submitButton = document.getElementById("submitButton");
const submitButtonText = document.getElementById("submitButtonText");
const formStatus = document.getElementById("formStatus");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const successSection = document.getElementById("successSection");
const writingSection = document.querySelector(".writing-section");

// --------------------------------------------------
// CHARACTER COUNTERS
// --------------------------------------------------

categories.forEach(category => {
  const textarea = document.getElementById(category);

  if (!textarea) return;

  const card = textarea.closest(".writing-card");
  const counter = card?.querySelector(".counter");

  function updateCounter() {
    if (counter) {
      counter.textContent =
        `${textarea.value.length} / ${textarea.maxLength}`;
    }
  }

  textarea.addEventListener("input", updateCounter);
  updateCounter();
});

// --------------------------------------------------
// WRITING PROGRESS
// --------------------------------------------------

function updateProgress() {
  const completed = categories.filter(category => {
    const field = document.getElementById(category);
    return field && field.value.trim().length > 0;
  }).length;

  progressText.textContent = `${completed} of 9 completed`;
  progressFill.style.width = `${(completed / 9) * 100}%`;
}

categories.forEach(category => {
  document.getElementById(category)?.addEventListener("input", updateProgress);
});

updateProgress();

// --------------------------------------------------
// FORM SUBMISSION
// --------------------------------------------------

form.addEventListener("submit", async event => {
  event.preventDefault();

  formStatus.textContent = "";
  formStatus.classList.remove("error");

  const senderName = document.getElementById("senderName").value.trim();

  const relationship = document
    .getElementById("relationship")
    .value.trim();

  if (!senderName) {
    showError("Please enter your name before sending your words.");
    document.getElementById("senderName").focus();
    return;
  }

  if (senderName.length > 60) {
    showError("Your name should be within 60 characters.");
    return;
  }

  if (relationship.length > 100) {
    showError("The relationship field should be within 100 characters.");
    return;
  }

  const messages = {};

  for (const category of categories) {
    const field = document.getElementById(category);
    const value = field.value.trim();

    if (!value) {
      showError("There is still a page waiting for your words. Please complete all nine pages.");

      field.focus();
      field.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      return;
    }

    if (value.length > field.maxLength) {
      showError("One of your messages is longer than the allowed limit.");
      field.focus();
      return;
    }

    messages[category] = value;
  }

  submitButton.disabled = true;
  submitButtonText.textContent = "Sending your words...";

  try {
    // IMPORTANT:
    // Keep these exact field names and data structure.
    // Your existing admin dashboard uses them.

    await addDoc(collection(db, "messages"), {
      senderName: senderName,
      relationship: relationship,
      messages: messages,
      createdAt: serverTimestamp(),
      status: "New"
    });

    // Show success screen only after Firebase confirms saving.
    form.reset();

    categories.forEach(category => {
      const field = document.getElementById(category);
      const card = field.closest(".writing-card");
      const counter = card?.querySelector(".counter");

      if (counter) {
        counter.textContent = `0 / ${field.maxLength}`;
      }
    });

    updateProgress();

    writingSection.hidden = true;
    successSection.hidden = false;

    window.scrollTo({
      top: successSection.offsetTop - 40,
      behavior: "smooth"
    });

  } catch (error) {
    console.error("Dear Soul submission error:", error);

    showError(
      "Your words could not be sent just now. Please check your internet connection and try again."
    );

    submitButton.disabled = false;
    submitButtonText.textContent = "Send with love";
  }
});

function showError(message) {
  formStatus.textContent = message;
  formStatus.classList.add("error");
}

// --------------------------------------------------
// ORIGINAL SOFT AMBIENT MUSIC
// No external audio file is required.
// Music starts only when the visitor presses Play.
// --------------------------------------------------

const musicToggle = document.getElementById("musicToggle");
const musicIcon = document.getElementById("musicIcon");
const musicLabel = document.getElementById("musicLabel");

let audioContext = null;
let musicPlaying = false;
let musicTimer = null;
let activeOscillators = [];

const melody = [
  [261.63, 329.63, 392.00],
  [293.66, 349.23, 440.00],
  [246.94, 329.63, 392.00],
  [261.63, 329.63, 440.00],
  [220.00, 293.66, 349.23],
  [246.94, 329.63, 392.00],
  [261.63, 349.23, 440.00],
  [196.00, 293.66, 392.00]
];

let melodyIndex = 0;

function playSoftChord() {
  if (!audioContext || !musicPlaying) return;

  const notes = melody[melodyIndex % melody.length];
  melodyIndex++;

  const now = audioContext.currentTime;

  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);

    const volume = index === 0 ? 0.018 : 0.009;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 3.3);

    activeOscillators.push(oscillator);

    oscillator.onended = () => {
      activeOscillators = activeOscillators.filter(item => item !== oscillator);
      oscillator.disconnect();
      gain.disconnect();
    };
  });
}

async function startMusic() {
  try {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) {
        throw new Error("Audio is not supported in this browser.");
      }

      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    musicPlaying = true;

    playSoftChord();

    musicTimer = window.setInterval(() => {
      if (musicPlaying) {
        playSoftChord();
      }
    }, 2800);

    musicIcon.textContent = "Ⅱ";
    musicLabel.textContent = "Pause the music";
    musicToggle.setAttribute("aria-pressed", "true");

  } catch (error) {
    console.error("Music could not start:", error);
    musicLabel.textContent = "Music unavailable";
  }
}

function stopMusic() {
  musicPlaying = false;

  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }

  activeOscillators.forEach(oscillator => {
    try {
      oscillator.stop();
    } catch (error) {
      // Oscillator may already have stopped.
    }
  });

  activeOscillators = [];

  musicIcon.textContent = "♫";
  musicLabel.textContent = "Play a little music";
  musicToggle.setAttribute("aria-pressed", "false");
}

musicToggle.addEventListener("click", async () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    await startMusic();
  }
});

// Stop audio when the visitor leaves the page.
window.addEventListener("pagehide", stopMusic);

// --------------------------------------------------
// BACK TO TOP BUTTON
// --------------------------------------------------

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 500) {
    backToTop.classList.add("visible");
  } else {
    backToTop.classList.remove("visible");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// --------------------------------------------------
// ACCESSIBILITY: ESCAPE KEY AND FOCUS
// --------------------------------------------------

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && musicPlaying) {
    stopMusic();
  }
});

console.log("Dear Soul visitor website is ready ♡");
