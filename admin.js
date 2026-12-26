
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getFirestore,
  collection,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDe04GOJfIxTYE0pq3PnxN7tYx2eHXAX1M",
  authDomain: "dear-soul-ea89c.firebaseapp.com",
  projectId: "dear-soul-ea89c",
  storageBucket: "dear-soul-ea89c.firebasestorage.app",
  messagingSenderId: "563820510758",
  appId: "1:563820510758:web:94327955622da81082b0e7",
  measurementId: "G-0ZXTZ8JNXD"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const OWNER_UID = "vQdHCvjWMgdnzMOByjNdIPlypRw2";

// Categories
const messageCategories = [
  { key: "littleMessage", title: "A Little Message" },
  { key: "confession", title: "A Confession" },
  { key: "memory", title: "A Memory" },
  { key: "thankYou", title: "A Thank You" },
  { key: "littleWish", title: "A Little Wish" },
  { key: "apology", title: "An Apology" },
  { key: "neverSaid", title: "Something I Never Said" },
  { key: "before2026", title: "Before 2026 Ends..." }
];

let allSubmissions = [];
let activeTab = "overview";
let expandedId = null;
let unsubscribeMessages = null;

let initialSnapshotLoaded = false;
let toastTimer = null;

// Dashboard styles
const dashboardStyles = document.createElement("style");

dashboardStyles.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap');

body {
  background: linear-gradient(135deg,#f7f2ff,#eee5ff);
  font-family: 'DM Sans',sans-serif;
  color: #40334f;
  margin: 0;
  min-height: 100vh;
}

.ds-dashboard {
  max-width: 1100px;
  margin: auto;
  padding: 35px 20px 60px;
}

.ds-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}

.ds-heading h1 {
  font-family: 'Playfair Display',serif;
  font-size: 34px;
  color: #74559c;
  margin: 0 0 7px;
}

.ds-heading p { color:#887b98; margin:0; }

.ds-button {
  border: none;
  border-radius: 12px;
  padding: 11px 18px;
  background: #8868b2;
  color: white;
  cursor: pointer;
  font-size: 14px;
  font-family: inherit;
  transition: .2s;
}

.ds-button:hover {
  background:#704d9e;
  transform:translateY(-1px);
}

.ds-button:disabled {
  opacity:.6;
  cursor:not-allowed;
  transform:none;
}

.ds-button.secondary {
  background:#eee7f8;
  color:#74559c;
}

.ds-button.danger {
  background:#f8e7ed;
  color:#a54d6b;
}

.ds-tabs {
  display:flex;
  gap:10px;
  flex-wrap:wrap;
  margin-bottom:25px;
}

.ds-tab {
  border:1px solid #e4d8f2;
  border-radius:12px;
  padding:12px 20px;
  background:white;
  color:#74559c;
  cursor:pointer;
  font-size:14px;
  font-family:inherit;
}

.ds-tab.active {
  background:#8868b2;
  color:white;
  border-color:#8868b2;
}

.ds-stats {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(190px,1fr));
  gap:16px;
  margin-bottom:25px;
}

.ds-stat {
  background:white;
  border:1px solid #eee6f6;
  border-radius:18px;
  padding:22px;
  box-shadow:0 5px 20px rgba(100,70,130,.05);
}

.ds-stat p {
  color:#92849f;
  margin:0 0 10px;
  font-size:14px;
}

.ds-stat h2 {
  color:#74559c;
  font-size:30px;
  margin:0;
}

.ds-toolbar {
  display:flex;
  gap:12px;
  flex-wrap:wrap;
  margin:20px 0;
}

.ds-input,.ds-select {
  border:1px solid #e5dced;
  background:white;
  border-radius:12px;
  padding:12px 14px;
  font-family:inherit;
  font-size:14px;
  color:#40334f;
  outline:none;
}

.ds-input { flex:1; min-width:190px; }
.ds-select { min-width:160px; }

.ds-card {
  background:white;
  border:1px solid #eee6f6;
  border-radius:18px;
  padding:22px;
  margin-bottom:16px;
  box-shadow:0 5px 20px rgba(100,70,130,.05);
}

.ds-card-top {
  display:flex;
  justify-content:space-between;
  gap:15px;
  flex-wrap:wrap;
  align-items:flex-start;
}

.ds-card h3 {
  color:#74559c;
  margin:0 0 7px;
  font-size:19px;
}

.ds-muted {
  color:#92849f;
  font-size:13px;
  margin:5px 0;
}

.ds-status {
  display:inline-block;
  padding:6px 12px;
  border-radius:20px;
  background:#f1eafa;
  color:#7959a4;
  font-size:12px;
}

.ds-status.new {
  background:#fff1dc;
  color:#a36b24;
}

.ds-actions {
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-top:16px;
}

.ds-message {
  background:#faf7fd;
  border:1px solid #f0e9f7;
  border-radius:13px;
  padding:16px;
  margin-top:12px;
}

.ds-message h4 {
  color:#7959a4;
  margin:0 0 8px;
  font-size:15px;
}

.ds-message p {
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  line-height:1.7;
  margin:0;
  color:#554a61;
}

.ds-empty {
  text-align:center;
  padding:50px 20px;
  color:#92849f;
  background:white;
  border-radius:18px;
}

.ds-empty h3 {
  font-family:'Playfair Display',serif;
  color:#74559c;
}

.ds-login {
  max-width:420px;
  margin:80px auto;
  padding:30px;
  background:white;
  border-radius:20px;
  box-shadow:0 8px 30px rgba(100,70,130,.08);
}

.ds-login h2 {
  font-family:'Playfair Display',serif;
  color:#74559c;
}

.ds-login input {
  display:block;
  width:100%;
  box-sizing:border-box;
  margin:14px 0;
}

.ds-error { color:#b04460; font-size:13px; }

.ds-tab-badge {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:19px;
  height:19px;
  padding:0 5px;
  margin-left:7px;
  border-radius:20px;
  background:#f4d9e8;
  color:#a34f78;
  font-size:11px;
  font-weight:700;
  vertical-align:middle;
}

.ds-tab.active .ds-tab-badge {
  background:white;
  color:#8868b2;
}

/* Letter reader */
.ds-letter-overlay {
  position:fixed;
  inset:0;
  z-index:9999;
  background:rgba(43,29,60,.65);
  backdrop-filter:blur(7px);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:18px;
  overflow-y:auto;
  animation:overlayFade .4s ease;
}

@keyframes overlayFade {
  from { opacity:0; }
  to { opacity:1; }
}

.ds-letter-paper {
  width:100%;
  max-width:760px;
  min-height:500px;
  box-sizing:border-box;
  background:
    radial-gradient(circle at 10% 10%,rgba(210,185,235,.16),transparent 25%),
    radial-gradient(circle at 90% 90%,rgba(210,185,235,.16),transparent 25%),
    repeating-linear-gradient(0deg,transparent,transparent 31px,rgba(180,150,205,.045) 32px),
    linear-gradient(145deg,#fffaff,#f8f1ff);
  border:1px solid #e9dcf5;
  border-radius:22px;
  padding:45px;
  position:relative;
  box-shadow:0 20px 70px rgba(25,12,40,.2);
  animation:letterAppear .7s ease both;
  overflow:hidden;
}

@keyframes letterAppear {
  from { opacity:0; transform:translateY(25px) scale(.97); }
  to { opacity:1; transform:translateY(0) scale(1); }
}

.ds-letter-paper::before {
  content:"✿";
  position:absolute;
  top:18px;
  left:22px;
  color:#c4a9dc;
  font-size:28px;
  opacity:.65;
}

.ds-letter-paper::after {
  content:"❀";
  position:absolute;
  bottom:15px;
  right:22px;
  color:#c4a9dc;
  font-size:32px;
  opacity:.6;
}

.ds-letter-close {
  position:absolute;
  top:18px;
  right:20px;
  border:none;
  background:#eee4f8;
  color:#74559c;
  border-radius:50%;
  width:38px;
  height:38px;
  font-size:21px;
  cursor:pointer;
  z-index:2;
}

.ds-letter-close:hover {
  background:#dfcbed;
  transform:rotate(90deg);
}

.ds-letter-title {
  text-align:center;
  font-family:'Playfair Display',serif;
  color:#8968ad;
  font-size:32px;
  margin:20px 0 8px;
}

.ds-letter-subtitle {
  text-align:center;
  color:#a091b0;
  font-size:13px;
  margin-bottom:30px;
}

.ds-letter-divider {
  width:65px;
  height:2px;
  background:#d9c5eb;
  margin:25px auto;
}

.ds-letter-content {
  font-family:'Caveat',cursive;
  font-size:27px;
  line-height:1.8;
  color:#574766;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  margin-top:35px;
}

.ds-letter-footer {
  text-align:center;
  color:#a18bb5;
  margin-top:45px;
  font-family:'Playfair Display',serif;
  font-style:italic;
}

/* Delete confirmation */
.ds-delete-overlay {
  position:fixed;
  inset:0;
  z-index:10000;
  background:rgba(43,29,60,.55);
  backdrop-filter:blur(6px);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
  animation:overlayFade .25s ease;
}

.ds-delete-box {
  width:100%;
  max-width:420px;
  background:linear-gradient(145deg,#fffaff,#f5edff);
  border:1px solid #e8d9f5;
  border-radius:24px;
  padding:35px 28px;
  text-align:center;
  box-shadow:0 20px 60px rgba(40,20,60,.2);
  animation:letterAppear .3s ease;
}

.ds-delete-icon { font-size:42px; margin-bottom:12px; }

.ds-delete-box h2 {
  font-family:'Playfair Display',serif;
  color:#74559c;
  margin:0 0 12px;
  font-size:25px;
}

.ds-delete-box p {
  color:#887b98;
  font-size:14px;
  line-height:1.8;
  margin-bottom:25px;
}

.ds-delete-actions {
  display:flex;
  justify-content:center;
  gap:10px;
  flex-wrap:wrap;
}

.ds-delete-actions button { min-width:125px; }
.ds-delete-cancel { background:#eee7f8; color:#74559c; }
.ds-delete-confirm { background:#b85d7b; color:white; }
.ds-delete-confirm:hover { background:#984561; }

/* New submission notification */
.ds-toast {
  position:fixed;
  right:22px;
  bottom:22px;
  z-index:11000;
  width:min(340px,calc(100vw - 44px));
  box-sizing:border-box;
  padding:18px 20px;
  background:linear-gradient(135deg,#fffaff,#f1e8ff);
  border:1px solid #dfcbed;
  border-radius:18px;
  box-shadow:0 12px 35px rgba(75,45,105,.2);
  color:#574766;
  animation:toastAppear .4s ease both;
}

.ds-toast h3 {
  color:#74559c;
  font-family:'Playfair Display',serif;
  font-size:17px;
  margin:0 0 7px;
}

.ds-toast p {
  font-size:13px;
  line-height:1.6;
  margin:0;
}

.ds-toast button {
  margin-top:12px;
  border:none;
  border-radius:9px;
  padding:8px 13px;
  background:#8868b2;
  color:white;
  cursor:pointer;
}

.ds-toast-close {
  position:absolute;
  top:9px;
  right:12px;
  border:none;
  background:transparent;
  color:#8868b2;
  font-size:20px;
  cursor:pointer;
}

@keyframes toastAppear {
  from { opacity:0; transform:translateY(20px); }
  to { opacity:1; transform:translateY(0); }
}

@media(max-width:600px) {
  .ds-dashboard { padding:25px 14px; }
  .ds-heading h1 { font-size:28px; }
  .ds-card { padding:17px; }
  .ds-letter-paper { padding:35px 22px; min-height:400px; }
  .ds-letter-title { font-size:25px; }
  .ds-letter-content { font-size:23px; }
}
`;

document.head.appendChild(dashboardStyles);

// Safe display of visitor-submitted text
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function getDate(timestamp) {
  if (!timestamp) return "Date unavailable";

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function hasContent(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function hasMessages(submission) {
  return messageCategories.some(category =>
    hasContent(submission.messages?.[category.key])
  );
}

function hasLetter(submission) {
  return hasContent(submission.messages?.letter);
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const status = document.getElementById("loginStatus");

    status.textContent = "Logging in...";

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (result.user.uid !== OWNER_UID) {
        await signOut(auth);
        status.textContent =
          "You are not authorised to access this inbox.";
      }
    } catch (error) {
      status.textContent =
        "Login failed. Please check your email and password.";
      console.error(error);
    }
  });
}

// Authentication check
onAuthStateChanged(auth, user => {
  if (user && user.uid === OWNER_UID) {
    startRealtimeMessages();
  } else {
    stopRealtimeMessages();

    if (user) {
      signOut(auth);
    }
  }
});

// Stop the live listener
function stopRealtimeMessages() {
  if (unsubscribeMessages) {
    unsubscribeMessages();
    unsubscribeMessages = null;
  }

  initialSnapshotLoaded = false;
  clearTimeout(toastTimer);
}

// REAL-TIME FIRESTORE LISTENER
function startRealtimeMessages() {

  stopRealtimeMessages();

  const messagesQuery = query(
    collection(db, "messages"),
    orderBy("createdAt", "desc")
  );

  unsubscribeMessages = onSnapshot(
    messagesQuery,

    snapshot => {

      const newSubmissions = [];

      // Ignore existing documents during the first snapshot
      if (initialSnapshotLoaded) {

        snapshot.docChanges().forEach(change => {

          if (change.type === "added") {
            newSubmissions.push({
              id: change.doc.id,
              ...change.doc.data()
            });
          }

        });

      }

      initialSnapshotLoaded = true;

      // Update submissions
      allSubmissions = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      renderDashboard();

      // Notify about newly added submissions
      if (newSubmissions.length > 0) {
        const latestSubmission =
          newSubmissions[newSubmissions.length - 1];

        showNewSubmissionToast(latestSubmission);
      }

    },

    error => {

      console.error("Live inbox error:", error);

      const area = document.getElementById("contentArea");

      if (area) {
        area.innerHTML = `
          <div class="ds-empty">
            <h3>Unable to update your inbox 💜</h3>
            <p>Please check your internet connection and refresh.</p>
          </div>
        `;
      }

    }
  );

}

// New submission notification
function showNewSubmissionToast(submission) {

  document.getElementById("newSubmissionToast")?.remove();

  clearTimeout(toastTimer);

  const toast = document.createElement("div");

  toast.id = "newSubmissionToast";
  toast.className = "ds-toast";

  toast.innerHTML = `
    <button class="ds-toast-close" aria-label="Close">
      &times;
    </button>

    <h3>💌 A little message has arrived!</h3>

    <p>
      <strong>${escapeHTML(submission.senderName || "Someone special")}</strong>
      has left a little piece of their heart in Dear Soul. ♡
    </p>

    <button id="viewNewSubmission">
      View Submission ♡
    </button>
  `;

  document.body.appendChild(toast);

  toast.querySelector("#viewNewSubmission").addEventListener(
    "click",
    () => {

      activeTab = "messages";
      expandedId = null;

      toast.remove();
      renderDashboard();

    }
  );

  toast.querySelector(".ds-toast-close").addEventListener(
    "click",
    () => {
      clearTimeout(toastTimer);
      toast.remove();
    }
  );

  toastTimer = setTimeout(() => {
    toast.remove();
  }, 5000);

}

// Dashboard layout
function renderDashboard() {

  const total = allSubmissions.length;

  const unread = allSubmissions.filter(
    item => item.status === "New"
  ).length;

  const read = allSubmissions.filter(
    item => item.status === "Read"
  ).length;

  const messageCount = allSubmissions.filter(hasMessages).length;
  const letterCount = allSubmissions.filter(hasLetter).length;

  const unreadMessageCount = allSubmissions.filter(item =>
    item.status === "New" && hasMessages(item)
  ).length;

  document.body.innerHTML = `
    <main class="ds-dashboard">

      <header class="ds-header">
        <div class="ds-heading">
          <h1>Dear Soul ♡</h1>
          <p>Your private little inbox</p>
        </div>

        <button class="ds-button secondary" id="logoutButton">
          Logout
        </button>
      </header>

      <section class="ds-stats">

        <div class="ds-stat">
          <p>Total Submissions</p>
          <h2>${total}</h2>
        </div>

        <div class="ds-stat">
          <p>New Messages</p>
          <h2>${unread}</h2>
        </div>

        <div class="ds-stat">
          <p>Read Submissions</p>
          <h2>${read}</h2>
        </div>

        <div class="ds-stat">
          <p>Letters Received</p>
          <h2>${letterCount}</h2>
        </div>

      </section>

      <nav class="ds-tabs">

        <button class="ds-tab ${activeTab === "overview" ? "active" : ""}"
          data-tab="overview">
          Overview
        </button>

        <button class="ds-tab ${activeTab === "messages" ? "active" : ""}"
          data-tab="messages">
          Messages (${messageCount})
          ${unreadMessageCount > 0
            ? `<span class="ds-tab-badge">${unreadMessageCount} New</span>`
            : ""}
        </button>

        <button class="ds-tab ${activeTab === "letters" ? "active" : ""}"
          data-tab="letters">
          Letters (${letterCount})
        </button>

      </nav>

      <section id="contentArea"></section>

    </main>
  `;

  document.getElementById("logoutButton").addEventListener(
    "click",
    async () => {
      stopRealtimeMessages();
      await signOut(auth);
      window.location.reload();
    }
  );

  document.querySelectorAll(".ds-tab").forEach(button => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      expandedId = null;
      renderDashboard();
    });
  });

  renderContent();
}

// Render selected tab
function renderContent() {

  const area = document.getElementById("contentArea");

  if (activeTab === "overview") {

    area.innerHTML = `
      <div class="ds-empty">
        <h3>Welcome to your private space 💜</h3>
        <p>You have received ${allSubmissions.length} submission(s).</p>
        <p>Open Messages to read the first eight categories.</p>
        <p>Open Letters to read the personal letters sent to you.</p>
      </div>
    `;

    return;
  }

  if (activeTab === "messages") {
    renderMessageSection(area);
  } else {
    renderLetterSection(area);
  }

}

// Messages section
function renderMessageSection(area) {

  area.innerHTML = `
    <h2>Little Messages 💌</h2>
    <p class="ds-muted">
      All messages from the first eight categories.
    </p>

    <div class="ds-toolbar">

      <input class="ds-input"
        id="searchInput"
        placeholder="Search by sender name...">

      <select class="ds-select" id="categoryFilter">
        <option value="all">All Categories</option>
        ${messageCategories.map(category =>
          `<option value="${category.key}">${escapeHTML(category.title)}</option>`
        ).join("")}
      </select>

      <select class="ds-select" id="statusFilter">
        <option value="all">All Status</option>
        <option value="New">New</option>
        <option value="Read">Read</option>
      </select>

    </div>

    <div id="submissionList"></div>
  `;

  document.getElementById("searchInput").addEventListener(
    "input", renderMessageCards
  );

  document.getElementById("categoryFilter").addEventListener(
    "change", renderMessageCards
  );

  document.getElementById("statusFilter").addEventListener(
    "change", renderMessageCards
  );

  renderMessageCards();
}

function renderMessageCards() {

  const list = document.getElementById("submissionList");
  if (!list) return;

  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filtered = allSubmissions.filter(item => {

    const matchesName = (item.senderName || "")
      .toLowerCase().includes(search);

    const matchesStatus =
      status === "all" || item.status === status;

    const matchesCategory = category === "all"
      ? hasMessages(item)
      : hasContent(item.messages?.[category]);

    return matchesName && matchesStatus && matchesCategory;

  });

  if (filtered.length === 0) {

    list.innerHTML = `
      <div class="ds-empty">
        <h3>No messages found ♡</h3>
        <p>Try changing your search or filter.</p>
      </div>
    `;

    return;
  }

  list.innerHTML = filtered.map(item => {

    const isExpanded = expandedId === item.id;

    const visibleCategories = category === "all"
      ? messageCategories
      : messageCategories.filter(c => c.key === category);

    const answers = visibleCategories
      .filter(c => hasContent(item.messages?.[c.key]))
      .map(c => `
        <div class="ds-message">
          <h4>${escapeHTML(c.title)}</h4>
          <p>${escapeHTML(item.messages[c.key])}</p>
        </div>
      `).join("");

    return `
      <article class="ds-card">

        <div class="ds-card-top">
          <div>
            <h3>${escapeHTML(item.senderName || "No name")}</h3>

            <p class="ds-muted">
              What am I to you?
              ${escapeHTML(item.relationship || "Not specified")}
            </p>

            <p class="ds-muted">
              Received: ${getDate(item.createdAt)}
            </p>
          </div>

          <span class="ds-status ${item.status === "New" ? "new" : ""}">
            ${escapeHTML(item.status || "New")}
          </span>
        </div>

        ${isExpanded ? answers : ""}

        <div class="ds-actions">

          <button class="ds-button secondary" data-open="${item.id}">
            ${isExpanded ? "Close Messages" : "Open Messages"}
          </button>

          ${item.status !== "Read" ? `
            <button class="ds-button" data-read="${item.id}">
              Mark as Read
            </button>
          ` : ""}

          <button class="ds-button danger" data-delete="${item.id}">
            Delete Submission
          </button>

        </div>

      </article>
    `;

  }).join("");

  attachCardActions(list);
}

// Letters section
function renderLetterSection(area) {

  area.innerHTML = `
    <h2>Letters to You 💜</h2>
    <p class="ds-muted">
      A special place for every letter written to you.
    </p>

    <div class="ds-toolbar">

      <input class="ds-input"
        id="letterSearch"
        placeholder="Search by sender name...">

      <select class="ds-select" id="letterStatus">
        <option value="all">All Status</option>
        <option value="New">New</option>
        <option value="Read">Read</option>
      </select>

    </div>

    <div id="letterList"></div>
  `;

  document.getElementById("letterSearch").addEventListener(
    "input", renderLetterCards
  );

  document.getElementById("letterStatus").addEventListener(
    "change", renderLetterCards
  );

  renderLetterCards();
}

function renderLetterCards() {

  const list = document.getElementById("letterList");
  if (!list) return;

  const search = document.getElementById("letterSearch")
    .value.toLowerCase();

  const status = document.getElementById("letterStatus").value;

  const filtered = allSubmissions.filter(item =>
    hasLetter(item) &&
    (item.senderName || "").toLowerCase().includes(search) &&
    (status === "all" || item.status === status)
  );

  if (filtered.length === 0) {

    list.innerHTML = `
      <div class="ds-empty">
        <h3>No letters yet 💌</h3>
        <p>Your letters will appear here when someone sends them.</p>
      </div>
    `;

    return;
  }

  list.innerHTML = filtered.map(item => `
    <article class="ds-card">

      <div class="ds-card-top">
        <div>
          <h3>${escapeHTML(item.senderName || "No name")}</h3>

          <p class="ds-muted">
            What am I to you?
            ${escapeHTML(item.relationship || "Not specified")}
          </p>

          <p class="ds-muted">
            Received: ${getDate(item.createdAt)}
          </p>
        </div>

        <span class="ds-status ${item.status === "New" ? "new" : ""}">
          ${escapeHTML(item.status || "New")}
        </span>
      </div>

      <div class="ds-actions">

        <button class="ds-button secondary" data-open="${item.id}">
          Open Letter
        </button>

        ${item.status !== "Read" ? `
          <button class="ds-button" data-read="${item.id}">
            Mark as Read
          </button>
        ` : ""}

        <button class="ds-button danger" data-delete="${item.id}">
          Delete Submission
        </button>

      </div>

    </article>
  `).join("");

  attachCardActions(list);
}

// Card button actions
function attachCardActions(container) {

  container.querySelectorAll("[data-open]").forEach(button => {

    button.addEventListener("click", () => {

      const id = button.dataset.open;

      if (activeTab === "letters") {
        renderLetterModal(id);
      } else {
        expandedId = expandedId === id ? null : id;
        renderContent();
      }

    });

  });

  container.querySelectorAll("[data-read]").forEach(button => {

    button.addEventListener("click", async () => {
      await changeStatus(button.dataset.read);
    });

  });

  container.querySelectorAll("[data-delete]").forEach(button => {

    button.addEventListener("click", async () => {
      await deleteSubmission(button.dataset.delete);
    });

  });

}

// Mark as Read
async function changeStatus(id) {

  try {

    await updateDoc(doc(db, "messages", id), {
      status: "Read"
    });

  } catch (error) {

    alert("Could not update the status. Please try again.");
    console.error(error);

  }

}

// Delete confirmation popup
async function deleteSubmission(id) {

  document.getElementById("deleteConfirmModal")?.remove();

  const overlay = document.createElement("div");

  overlay.id = "deleteConfirmModal";
  overlay.className = "ds-delete-overlay";

  overlay.innerHTML = `
    <div class="ds-delete-box">

      <div class="ds-delete-icon">🥺💜</div>

      <h2>Are you sure?</h2>

      <p>
        This will permanently delete this entire submission,
        including all the messages and the letter received
        from this person.<br><br>
        Once deleted, it cannot be recovered.
      </p>

      <div class="ds-delete-actions">

        <button class="ds-button ds-delete-cancel" id="cancelDelete">
          Keep Submission
        </button>

        <button class="ds-button ds-delete-confirm" id="confirmDelete">
          Yes, Delete
        </button>

      </div>

    </div>
  `;

  document.body.appendChild(overlay);

  document.getElementById("cancelDelete").addEventListener("click", () => {
    overlay.remove();
  });

  overlay.addEventListener("click", event => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });

  document.getElementById("confirmDelete").addEventListener(
    "click",
    async () => {

      const confirmButton = document.getElementById("confirmDelete");

      confirmButton.disabled = true;
      confirmButton.textContent = "Deleting...";

      try {

        await deleteDoc(doc(db, "messages", id));

        overlay.remove();
        expandedId = null;

      } catch (error) {

        overlay.remove();

        alert("Could not delete the submission. Please try again.");
        console.error(error);

      }

    }
  );

}

// Full-screen letter reader
function renderLetterModal(id) {

  const item = allSubmissions.find(
    submission => submission.id === id
  );

  if (!item || !hasLetter(item)) return;

  document.getElementById("letterModal")?.remove();

  const modal = document.createElement("div");

  modal.id = "letterModal";
  modal.className = "ds-letter-overlay";

  modal.innerHTML = `
    <div class="ds-letter-paper">

      <button class="ds-letter-close" id="closeLetter">
        &times;
      </button>

      <div style="text-align:center;font-size:30px;margin-top:12px;">
        💌
      </div>

      <h2 class="ds-letter-title">A Letter to You ♡</h2>

      <p class="ds-letter-subtitle">
        A little piece of someone's heart, written for you.
      </p>

      <div class="ds-letter-divider"></div>

      <h3 style="text-align:center;color:#74559c;">
        ${escapeHTML(item.senderName || "Someone special")}
      </h3>

      <p class="ds-muted" style="text-align:center;">
        ${escapeHTML(item.relationship || "Not specified")}
      </p>

      <p class="ds-muted" style="text-align:center;">
        Received on ${getDate(item.createdAt)}
      </p>

      <div class="ds-letter-divider"></div>

      <div class="ds-letter-content">
        ${escapeHTML(item.messages.letter)}
      </div>

      <div class="ds-letter-footer">
        With love, Dear Soul ♡
      </div>

    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("closeLetter").addEventListener("click", () => {
    modal.remove();
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.remove();
    }
  });

}
