/**
 * CourierPro — Courier Management System
 * Pure Frontend (ES6+) with localStorage Persistence & Chart.js
 * Task ID: WD-LOG-006 | Student Code: DAS017680
 */

const STORAGE_KEY = "courierpro_state_v1";

// ==================== DEFAULT SAMPLE DATA ====================
const DEFAULT_STATE = {
  currentUser: null,
  theme: "light",
  users: [
    { id: "USR-1", name: "Admin User", email: "admin@courierpro.in", password: "admin" }
  ],
  personnel: [
    { id: "PER-01", name: "Rahul Sharma", contact: "+91 98765 43210", vehicle: "Tata Ace (MH-01-AB-1234)", assigned_routes: "South Mumbai Express", status: "Active" },
    { id: "PER-02", name: "Vikram Patel", contact: "+91 98201 11223", vehicle: "Hero Splendor (MH-02-CD-5678)", assigned_routes: "Western Suburbs Loop", status: "Active" },
    { id: "PER-03", name: "Ananya Verma", contact: "+91 97654 88990", vehicle: "Mahindra Bolero (MH-03-EF-9012)", assigned_routes: "Navi Mumbai Hub", status: "On Leave" }
  ],
  routes: [
    { id: "RTE-01", name: "South Mumbai Express", stops: ["Colaba Hub", "Fort", "Dadar", "Worli"], assigned_personnel: "Rahul Sharma", status: "Active" },
    { id: "RTE-02", name: "Western Suburbs Loop", stops: ["Bandra", "Santacruz", "Andheri", "Borivali"], assigned_personnel: "Vikram Patel", status: "Active" },
    { id: "RTE-03", name: "Navi Mumbai Hub", stops: ["Vashi", "Nerul", "Belapur", "Panvel"], assigned_personnel: "Ananya Verma", status: "Inactive" }
  ],
  customers: [
    { id: "CUS-01", name: "Aarav Mehta", email: "aarav.mehta@example.com", phone: "+91 98111 22334", address: "14 Marine Drive, Mumbai", preferences: "Morning delivery, SMS alerts" },
    { id: "CUS-02", name: "Sneha Kapoor", email: "sneha.k@example.com", phone: "+91 98222 33445", address: "22 Linking Road, Bandra, Mumbai", preferences: "Call before arrival" },
    { id: "CUS-03", name: "Rohan Desai", email: "rohan.d@example.com", phone: "+91 98333 44556", address: "88 Palm Beach Rd, Vashi", preferences: "Leave at security desk" }
  ],
  bookings: [
    {
      id: "BK-101",
      tracking_number: "CR-2026-001",
      sender: "Aarav Mehta",
      receiver: "Priya Nair",
      weight: 4.5,
      amount: 650,
      agent: "Rahul Sharma",
      status: "In Transit",
      date: "2026-12-18",
      pod: null
    },
    {
      id: "BK-102",
      tracking_number: "CR-2026-002",
      sender: "Sneha Kapoor",
      receiver: "Karan Johar",
      weight: 1.8,
      amount: 320,
      agent: "Vikram Patel",
      status: "Delivered",
      date: "2026-12-19",
      pod: { note: "Signed by recipient at front desk", signature: null }
    },
    {
      id: "BK-103",
      tracking_number: "CR-2026-003",
      sender: "Rohan Desai",
      receiver: "Meera Iyer",
      weight: 7.2,
      amount: 980,
      agent: "Rahul Sharma",
      status: "Out for Delivery",
      date: "2026-12-20",
      pod: null
    },
    {
      id: "BK-104",
      tracking_number: "CR-2026-004",
      sender: "Aarav Mehta",
      receiver: "Siddharth Rao",
      weight: 2.0,
      amount: 280,
      agent: "Vikram Patel",
      status: "Pending",
      date: "2026-12-20",
      pod: null
    }
  ],
  invoices: [
    { id: "INV-2026-01", booking_id: "CR-2026-001", amount: 650, status: "Pending", date: "2026-12-18" },
    { id: "INV-2026-02", booking_id: "CR-2026-002", amount: 320, status: "Paid", date: "2026-12-19" },
    { id: "INV-2026-03", booking_id: "CR-2026-003", amount: 980, status: "Pending", date: "2026-12-20" },
    { id: "INV-2026-04", booking_id: "CR-2026-004", amount: 280, status: "Overdue", date: "2026-12-15" }
  ],
  notifications: [
    { id: "N-1", message: "SMS/Email sent: CR-2026-001 is now In Transit.", time: "10 mins ago" },
    { id: "N-2", message: "SMS/Email sent: CR-2026-002 was Delivered.", time: "2 hours ago" }
  ],
  reviews: [
    { customer: "Aarav Mehta", rating: 5, comment: "Super fast pickup and real-time tracking!" },
    { customer: "Sneha Kapoor", rating: 4, comment: "Polite delivery agent, arrived on time." },
    { customer: "Rohan Desai", rating: 5, comment: "Seamless billing and reliable service." }
  ]
};

let state = loadState();
let charts = {};
let activeTrackingNumber = null;

// ==================== STATE PERSISTENCE ====================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return structuredClone(DEFAULT_STATE);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ==================== UTILITIES ====================
function statusBadge(status) {
  const slug = status.toLowerCase().replace(/\s+/g, "-");
  return `<span class="badge badge-${slug}">${status}</span>`;
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fa-solid fa-bell"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function pushNotification(message) {
  state.notifications.unshift({
    id: "N-" + Date.now(),
    message,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();
  renderNotifications();
  showToast(message);
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme || "light");
  initAuth();
  initNavigation();
  initModals();
  initSignaturePad();
  initEventListeners();

  if (state.currentUser) {
    showApp();
  }
});

// ==================== AUTHENTICATION ====================
function initAuth() {
  const tabs = document.querySelectorAll(".auth-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".auth-form").forEach(f => f.classList.remove("active"));
      document.getElementById(`${tab.dataset.authTab}-form`).classList.add("active");
    });
  });

  document.getElementById("demo-login-btn").addEventListener("click", () => {
    state.currentUser = { name: "Admin User", email: "admin@courierpro.in" };
    saveState();
    showApp();
    showToast("Logged in as Demo Admin");
  });

  document.getElementById("login-form").addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const user = state.users.find(u => u.email === email && u.password === password);
    if (!user) {
      showToast("Invalid credentials. Try Demo Login!");
      return;
    }
    state.currentUser = { name: user.name, email: user.email };
    saveState();
    showApp();
  });

  document.getElementById("register-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    state.users.push({ id: "USR-" + Date.now(), name, email, password });
    state.currentUser = { name, email };
    saveState();
    showApp();
    showToast(`Welcome, ${name}!`);
  });

  document.getElementById("logout-btn").addEventListener("click", () => {
    state.currentUser = null;
    saveState();
    document.getElementById("app-shell").classList.add("hidden");
    document.getElementById("auth-overlay").classList.remove("hidden");
  });
}

function showApp() {
  document.getElementById("auth-overlay").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.getElementById("user-name-display").textContent = state.currentUser.name;
  document.getElementById("user-avatar").textContent = state.currentUser.name.charAt(0).toUpperCase();
  renderAll();
}

// ==================== NAVIGATION & THEME ====================
function initNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => switchSection(item.dataset.section));
  });

  document.querySelectorAll("[data-goto]").forEach(btn => {
    btn.addEventListener("click", () => switchSection(btn.dataset.goto));
  });

  document.getElementById("sidebar-collapse-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("collapsed");
  });

  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    sidebar.classList.add("open");
    backdrop.classList.add("active");
  });
  backdrop.addEventListener("click", () => {
    sidebar.classList.remove("open");
    backdrop.classList.remove("active");
  });

  document.getElementById("theme-toggle-btn").addEventListener("click", () => {
    const next = state.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    state.theme = next;
    saveState();
    renderCharts();
  });
}

function switchSection(sectionId) {
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.section === sectionId));
  document.querySelectorAll(".page-section").forEach(s => s.classList.toggle("active", s.id === `section-${sectionId}`));
  const activeNav = document.querySelector(`.nav-item[data-section="${sectionId}"] span`);
  document.getElementById("page-title").textContent = activeNav ? activeNav.textContent : "CourierPro";
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-backdrop").classList.remove("active");
  if (sectionId === "dashboard" || sectionId === "reports") renderCharts();
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const icon = document.querySelector("#theme-toggle-btn i");
  if (icon) icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
}

// ==================== RENDER ALL ====================
function renderAll() {
  renderDashboard();
  renderBookings();
  renderPersonnel();
  renderRoutes();
  renderInvoices();
  renderCustomers();
  renderReports();
  renderNotifications();
  renderCharts();
}

// ==================== 1. DASHBOARD ====================
function renderDashboard() {
  const total = state.bookings.length;
  const transit = state.bookings.filter(b => b.status === "In Transit").length;
  const out = state.bookings.filter(b => b.status === "Out for Delivery").length;
  const delivered = state.bookings.filter(b => b.status === "Delivered").length;
  const revenue = state.bookings.filter(b => b.status !== "Cancelled").reduce((s, b) => s + Number(b.amount), 0);

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-transit").textContent = transit;
  document.getElementById("kpi-out").textContent = out;
  document.getElementById("kpi-delivered").textContent = delivered;
  document.getElementById("kpi-revenue").textContent = `₹${revenue.toLocaleString()}`;

  const tbody = document.getElementById("dashboard-recent-tbody");
  tbody.innerHTML = state.bookings.slice(0, 5).map(b => `
    <tr>
      <td><strong>${b.tracking_number}</strong></td>
      <td>${b.sender}</td>
      <td>${b.receiver}</td>
      <td>${b.weight} kg</td>
      <td>₹${b.amount}</td>
      <td>${statusBadge(b.status)}</td>
      <td>
        <button class="icon-btn" title="Track" onclick="quickTrack('${b.tracking_number}')">
          <i class="fa-solid fa-location-crosshairs"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

// ==================== 2. BOOKINGS CRUD ====================
function renderBookings() {
  const q = document.getElementById("booking-search").value.toLowerCase();
  const statusFilter = document.getElementById("booking-status-filter").value;

  const filtered = state.bookings.filter(b => {
    const matchText = [b.tracking_number, b.sender, b.receiver, b.agent].some(v => (v || "").toLowerCase().includes(q));
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchText && matchStatus;
  });

  const tbody = document.getElementById("bookings-tbody");
  tbody.innerHTML = filtered.map(b => `
    <tr>
      <td><strong>${b.tracking_number}</strong></td>
      <td>${b.sender}</td>
      <td>${b.receiver}</td>
      <td>${b.weight}</td>
      <td>${b.agent || "Unassigned"}</td>
      <td>₹${b.amount}</td>
      <td>${b.date}</td>
      <td>${statusBadge(b.status)}</td>
      <td>
        <button class="icon-btn" title="Track" onclick="quickTrack('${b.tracking_number}')"><i class="fa-solid fa-location-dot"></i></button>
        <button class="icon-btn" title="Edit" onclick="editBooking('${b.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="icon-btn" title="Delete" onclick="deleteBooking('${b.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join("");
}

function openBookingModal(booking = null) {
  const agentSelect = document.getElementById("booking-agent");
  agentSelect.innerHTML = `<option value="">Unassigned</option>` +
    state.personnel.map(p => `<option value="${p.name}">${p.name}</option>`).join("");

  document.getElementById("booking-modal-title").textContent = booking ? "Edit Booking" : "New Booking";
  document.getElementById("booking-id").value = booking ? booking.id : "";
  document.getElementById("booking-sender").value = booking ? booking.sender : "";
  document.getElementById("booking-receiver").value = booking ? booking.receiver : "";
  document.getElementById("booking-weight").value = booking ? booking.weight : "";
  document.getElementById("booking-amount").value = booking ? booking.amount : "";
  document.getElementById("booking-agent").value = booking ? (booking.agent || "") : "";
  document.getElementById("booking-status").value = booking ? booking.status : "Pending";
  document.getElementById("auto-invoice-wrap").classList.toggle("hidden", Boolean(booking));
  openModal("booking-modal");
}

window.editBooking = id => {
  const b = state.bookings.find(x => x.id === id);
  if (b) openBookingModal(b);
};

window.deleteBooking = id => {
  if (!confirm("Delete this booking?")) return;
  state.bookings = state.bookings.filter(b => b.id !== id);
  saveState();
  renderAll();
  showToast("Booking deleted");
};

// ==================== 3. SHIPMENT TRACKING & POD ====================
window.quickTrack = trackingNumber => {
  switchSection("tracking");
  document.getElementById("tracking-input").value = trackingNumber;
  renderTrackingResult(trackingNumber);
};

function renderTrackingResult(trackingNumber) {
  const b = state.bookings.find(x => x.tracking_number.toLowerCase() === trackingNumber.trim().toLowerCase());
  const card = document.getElementById("tracking-result-card");
  if (!b) {
    card.classList.add("hidden");
    showToast("Tracking number not found");
    return;
  }
  activeTrackingNumber = b.tracking_number;
  card.classList.remove("hidden");

  document.getElementById("track-number-display").textContent = b.tracking_number;
  document.getElementById("track-status-badge").innerHTML = statusBadge(b.status);
  document.getElementById("track-sender").textContent = b.sender;
  document.getElementById("track-receiver").textContent = b.receiver;
  document.getElementById("track-weight-amount").textContent = `${b.weight} kg • ₹${b.amount}`;
  document.getElementById("track-agent").textContent = b.agent || "Unassigned";
  document.getElementById("track-status-select").value = b.status;

  const steps = ["Pending", "In Transit", "Out for Delivery", "Delivered"];
  const currentIdx = steps.indexOf(b.status);
  const timeline = document.getElementById("tracking-timeline");

  if (b.status === "Cancelled") {
    timeline.innerHTML = `
      <div class="timeline-step cancelled">
        <div class="timeline-dot"><i class="fa-solid fa-xmark"></i></div>
        <span class="timeline-label">Shipment Cancelled</span>
      </div>`;
  } else {
    timeline.innerHTML = steps.map((step, i) => `
      <div class="timeline-step ${i <= currentIdx ? "done" : ""}">
        <div class="timeline-dot"><i class="fa-solid ${i <= currentIdx ? "fa-check" : "fa-circle"}"></i></div>
        <span class="timeline-label">${step}</span>
      </div>
    `).join("");
  }

  const podSection = document.getElementById("pod-section");
  const podPreview = document.getElementById("pod-saved-preview");
  if (b.status === "Delivered") {
    if (b.pod) {
      podSection.classList.add("hidden");
      podPreview.classList.remove("hidden");
      document.getElementById("pod-saved-note").textContent = b.pod.note || "Delivered";
      const img = document.getElementById("pod-saved-img");
      if (b.pod.signature) {
        img.src = b.pod.signature;
        img.classList.remove("hidden");
      } else {
        img.classList.add("hidden");
      }
    } else {
      podSection.classList.remove("hidden");
      podPreview.classList.add("hidden");
    }
  } else {
    podSection.classList.add("hidden");
    podPreview.classList.add("hidden");
  }
}

function initSignaturePad() {
  const canvas = document.getElementById("signature-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;

  const getPos = e => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const start = e => {
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const move = e => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0F172A";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const stop = () => { drawing = false; };

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", stop);
  canvas.addEventListener("touchstart", start, { passive: true });
  canvas.addEventListener("touchmove", move, { passive: true });
  window.addEventListener("touchend", stop);

  document.getElementById("clear-sig-btn").addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
}

// ==================== 4. PERSONNEL ====================
function renderPersonnel() {
  const q = document.getElementById("personnel-search").value.toLowerCase();
  const filtered = state.personnel.filter(p =>
    [p.name, p.contact, p.vehicle, p.assigned_routes].some(v => (v || "").toLowerCase().includes(q))
  );

  document.getElementById("personnel-tbody").innerHTML = filtered.map(p => {
    const activeCount = state.bookings.filter(b => b.agent === p.name && b.status !== "Delivered" && b.status !== "Cancelled").length;
    return `
      <tr>
        <td>${p.id}</td>
        <td><strong>${p.name}</strong></td>
        <td>${p.contact}</td>
        <td>${p.vehicle}</td>
        <td>${p.assigned_routes || "—"}</td>
        <td>${activeCount}</td>
        <td>${statusBadge(p.status === "Active" ? "Active" : "Inactive")}</td>
        <td>
          <button class="icon-btn" onclick="editPersonnel('${p.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn" onclick="deletePersonnel('${p.id}')"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `;
  }).join("");
}

window.editPersonnel = id => {
  const p = state.personnel.find(x => x.id === id);
  if (!p) return;
  document.getElementById("personnel-modal-title").textContent = "Edit Personnel";
  document.getElementById("personnel-id").value = p.id;
  document.getElementById("personnel-name").value = p.name;
  document.getElementById("personnel-contact").value = p.contact;
  document.getElementById("personnel-vehicle").value = p.vehicle;
  document.getElementById("personnel-routes").value = p.assigned_routes;
  document.getElementById("personnel-status").value = p.status;
  openModal("personnel-modal");
};

window.deletePersonnel = id => {
  if (!confirm("Remove this delivery agent?")) return;
  state.personnel = state.personnel.filter(p => p.id !== id);
  saveState();
  renderAll();
};

// ==================== 5. ROUTES ====================
function renderRoutes() {
  const q = document.getElementById("route-search").value.toLowerCase();
  const filtered = state.routes.filter(r =>
    r.name.toLowerCase().includes(q) || r.stops.join(",").toLowerCase().includes(q)
  );

  document.getElementById("routes-grid").innerHTML = filtered.map(r => `
    <div class="route-card">
      <div class="card-header">
        <h3>${r.name}</h3>
        ${statusBadge(r.status)}
      </div>
      <p class="muted-text"><i class="fa-solid fa-user"></i> Agent: <strong>${r.assigned_personnel || "Unassigned"}</strong></p>
      <div class="route-stops">
        ${r.stops.map(s => `<span class="stop-chip">${s}</span>`).join("")}
      </div>
      <div style="display:flex; gap:0.5rem; justify-content:flex-end;">
        <button class="btn btn-sm btn-outline" onclick="editRoute('${r.id}')">Edit</button>
        <button class="btn btn-sm btn-outline" onclick="deleteRoute('${r.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

window.editRoute = id => {
  const r = state.routes.find(x => x.id === id);
  if (!r) return;
  populateRouteAgents();
  document.getElementById("route-modal-title").textContent = "Edit Route";
  document.getElementById("route-id").value = r.id;
  document.getElementById("route-name").value = r.name;
  document.getElementById("route-stops").value = r.stops.join(", ");
  document.getElementById("route-agent").value = r.assigned_personnel || "";
  document.getElementById("route-status").value = r.status;
  openModal("route-modal");
};

window.deleteRoute = id => {
  if (!confirm("Delete this route?")) return;
  state.routes = state.routes.filter(r => r.id !== id);
  saveState();
  renderRoutes();
};

function populateRouteAgents() {
  document.getElementById("route-agent").innerHTML =
    `<option value="">Unassigned</option>` +
    state.personnel.map(p => `<option value="${p.name}">${p.name}</option>`).join("");
}

// ==================== 6. BILLING & INVOICING ====================
function renderInvoices() {
  const filter = document.getElementById("invoice-status-filter").value;
  const filtered = state.invoices.filter(i => filter === "ALL" || i.status === filter);

  document.getElementById("invoices-tbody").innerHTML = filtered.map(inv => `
    <tr>
      <td><strong>${inv.id}</strong></td>
      <td>${inv.booking_id}</td>
      <td>₹${inv.amount}</td>
      <td>${inv.date}</td>
      <td>${statusBadge(inv.status)}</td>
      <td>
        ${inv.status !== "Paid" ? `<button class="btn btn-sm btn-primary" onclick="openPaymentModal('${inv.id}')">Pay Now</button>` : ""}
        <button class="icon-btn" title="Print Invoice" onclick="window.print()"><i class="fa-solid fa-print"></i></button>
      </td>
    </tr>
  `).join("");
}

window.openPaymentModal = id => {
  const inv = state.invoices.find(i => i.id === id);
  if (!inv) return;
  document.getElementById("pay-invoice-id").value = inv.id;
  document.getElementById("pay-invoice-label").textContent = inv.id;
  document.getElementById("pay-amount-label").textContent = `₹${inv.amount}`;
  openModal("payment-modal");
};

// ==================== 7. CUSTOMERS ====================
function renderCustomers() {
  const q = document.getElementById("customer-search").value.toLowerCase();
  const filtered = state.customers.filter(c =>
    [c.name, c.email, c.phone, c.address].some(v => (v || "").toLowerCase().includes(q))
  );

  document.getElementById("customers-tbody").innerHTML = filtered.map(c => `
    <tr>
      <td><button class="btn-link" onclick="viewCustomerDetail('${c.id}')">${c.name}</button></td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${c.address}</td>
      <td>${c.preferences || "—"}</td>
      <td>
        <button class="icon-btn" onclick="editCustomer('${c.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="icon-btn" onclick="deleteCustomer('${c.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join("");
}

window.viewCustomerDetail = id => {
  const c = state.customers.find(x => x.id === id);
  if (!c) return;
  document.getElementById("cust-detail-name").textContent = c.name;
  document.getElementById("cust-detail-info").innerHTML = `
    <p><strong>Email:</strong> ${c.email} • <strong>Phone:</strong> ${c.phone}</p>
    <p><strong>Address:</strong> ${c.address} • <strong>Preferences:</strong> ${c.preferences || "None"}</p>
  `;
  const history = state.bookings.filter(b => b.sender.toLowerCase() === c.name.toLowerCase());
  document.getElementById("cust-history-tbody").innerHTML = history.length
    ? history.map(b => `<tr><td>${b.tracking_number}</td><td>${b.receiver}</td><td>₹${b.amount}</td><td>${b.date}</td><td>${statusBadge(b.status)}</td></tr>`).join("")
    : `<tr><td colspan="5" class="muted-text">No bookings found for this customer.</td></tr>`;

  const reviews = state.reviews.filter(r => r.customer.toLowerCase() === c.name.toLowerCase());
  document.getElementById("cust-reviews-list").innerHTML = reviews.length
    ? reviews.map(r => `<div class="review-item"><div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div><p>${r.comment}</p></div>`).join("")
    : `<p class="muted-text">No reviews yet.</p>`;

  openModal("customer-detail-modal");
};

window.editCustomer = id => {
  const c = state.customers.find(x => x.id === id);
  if (!c) return;
  document.getElementById("customer-modal-title").textContent = "Edit Customer";
  document.getElementById("customer-id").value = c.id;
  document.getElementById("customer-name").value = c.name;
  document.getElementById("customer-email").value = c.email;
  document.getElementById("customer-phone").value = c.phone;
  document.getElementById("customer-address").value = c.address;
  document.getElementById("customer-prefs").value = c.preferences;
  openModal("customer-modal");
};

window.deleteCustomer = id => {
  if (!confirm("Delete this customer?")) return;
  state.customers = state.customers.filter(c => c.id !== id);
  saveState();
  renderCustomers();
};

// ==================== 8. REPORTS & CHARTS ====================
function renderReports() {
  document.getElementById("reports-agent-tbody").innerHTML = state.personnel.map(p => {
    const assigned = state.bookings.filter(b => b.agent === p.name);
    const delivered = assigned.filter(b => b.status === "Delivered").length;
    const inProg = assigned.filter(b => b.status !== "Delivered" && b.status !== "Cancelled").length;
    return `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.vehicle}</td>
        <td>${assigned.length}</td>
        <td>${delivered}</td>
        <td>${inProg}</td>
        <td>${statusBadge(p.status === "Active" ? "Active" : "Inactive")}</td>
      </tr>
    `;
  }).join("");
}

function renderCharts() {
  if (typeof Chart === "undefined") return;
  const textColor = state.theme === "dark" ? "#F8FAFC" : "#0F172A";
  const statuses = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Cancelled"];
  const counts = statuses.map(s => state.bookings.filter(b => b.status === s).length);
  const revByStatus = statuses.map(s => state.bookings.filter(b => b.status === s).reduce((a, b) => a + Number(b.amount), 0));

  destroyChart("dashStatus");
  charts.dashStatus = new Chart(document.getElementById("dashboard-status-chart"), {
    type: "doughnut",
    data: {
      labels: statuses,
      datasets: [{ data: counts, backgroundColor: ["#F59E0B", "#3B82F6", "#8B5CF6", "#16A34A", "#EF4444"] }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: textColor } } } }
  });

  destroyChart("dashVol");
  charts.dashVol = new Chart(document.getElementById("dashboard-volume-chart"), {
    type: "bar",
    data: {
      labels: statuses,
      datasets: [{ label: "Revenue (₹)", data: revByStatus, backgroundColor: "#E11D48", borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: { x: { ticks: { color: textColor } }, y: { ticks: { color: textColor } } },
      plugins: { legend: { labels: { color: textColor } } }
    }
  });

  destroyChart("repRev");
  charts.repRev = new Chart(document.getElementById("reports-revenue-chart"), {
    type: "bar",
    data: {
      labels: statuses,
      datasets: [{ label: "Revenue Breakdown (₹)", data: revByStatus, backgroundColor: "#E11D48", borderRadius: 6 }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  const agentNames = state.personnel.map(p => p.name);
  const agentDelivered = agentNames.map(n => state.bookings.filter(b => b.agent === n && b.status === "Delivered").length);
  destroyChart("repAgent");
  charts.repAgent = new Chart(document.getElementById("reports-agent-chart"), {
    type: "bar",
    data: {
      labels: agentNames,
      datasets: [{ label: "Delivered Shipments", data: agentDelivered, backgroundColor: "#16A34A", borderRadius: 6 }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

function destroyChart(key) {
  if (charts[key]) {
    charts[key].destroy();
    charts[key] = null;
  }
}

// ==================== NOTIFICATIONS ====================
function renderNotifications() {
  const badge = document.getElementById("notif-badge");
  const list = document.getElementById("notif-list");
  badge.textContent = state.notifications.length;
  badge.classList.toggle("hidden", state.notifications.length === 0);
  list.innerHTML = state.notifications.length
    ? state.notifications.map(n => `<li>${n.message}<span class="notif-time">${n.time}</span></li>`).join("")
    : `<li class="muted-text">No notifications</li>`;
}

// ==================== MODALS & EVENT LISTENERS ====================
function initModals() {
  document.querySelectorAll(".modal-close").forEach(btn => {
    btn.addEventListener("click", closeAllModals);
  });
}

function openModal(id) {
  document.getElementById("modal-backdrop").classList.remove("hidden");
  document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

function closeAllModals() {
  document.getElementById("modal-backdrop").classList.add("hidden");
  document.querySelectorAll(".modal").forEach(m => m.classList.add("hidden"));
}

function initEventListeners() {
  // Notifications bell
  document.getElementById("notif-bell-btn").addEventListener("click", () => {
    document.getElementById("notif-panel").classList.toggle("hidden");
  });
  document.getElementById("clear-notifs-btn").addEventListener("click", () => {
    state.notifications = [];
    saveState();
    renderNotifications();
  });

  // Global quick search
  document.getElementById("global-search").addEventListener("input", e => {
    const val = e.target.value.trim();
    if (!val) return;
    document.getElementById("booking-search").value = val;
    renderBookings();
  });

  // Bookings
  document.getElementById("add-booking-btn").addEventListener("click", () => openBookingModal());
  document.getElementById("booking-search").addEventListener("input", renderBookings);
  document.getElementById("booking-status-filter").addEventListener("change", renderBookings);

  document.getElementById("booking-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("booking-id").value;
    const sender = document.getElementById("booking-sender").value.trim();
    const receiver = document.getElementById("booking-receiver").value.trim();
    const weight = parseFloat(document.getElementById("booking-weight").value);
    const amount = parseFloat(document.getElementById("booking-amount").value);
    const agent = document.getElementById("booking-agent").value;
    const status = document.getElementById("booking-status").value;

    if (id) {
      const idx = state.bookings.findIndex(b => b.id === id);
      if (idx > -1) {
        const prevStatus = state.bookings[idx].status;
        state.bookings[idx] = { ...state.bookings[idx], sender, receiver, weight, amount, agent, status };
        if (prevStatus !== status) {
          pushNotification(`SMS/Email sent: ${state.bookings[idx].tracking_number} status changed to ${status}.`);
        }
      }
    } else {
      const num = String(state.bookings.length + 1).padStart(3, "0");
      const tracking_number = `CR-2026-${num}`;
      const date = new Date().toISOString().slice(0, 10);
      state.bookings.unshift({ id: "BK-" + Date.now(), tracking_number, sender, receiver, weight, amount, agent, status, date, pod: null });
      if (document.getElementById("booking-auto-invoice").checked) {
        state.invoices.unshift({ id: `INV-2026-${state.invoices.length + 1}`, booking_id: tracking_number, amount, status: "Pending", date });
      }
      pushNotification(`New booking ${tracking_number} created. SMS/Email sent to ${sender}.`);
    }
    saveState();
    closeAllModals();
    renderAll();
  });

  // Tracking
  document.getElementById("tracking-search-form").addEventListener("submit", e => {
    e.preventDefault();
    renderTrackingResult(document.getElementById("tracking-input").value);
  });

  document.getElementById("track-update-btn").addEventListener("click", () => {
    const b = state.bookings.find(x => x.tracking_number === activeTrackingNumber);
    if (!b) return;
    const newStatus = document.getElementById("track-status-select").value;
    b.status = newStatus;
    saveState();
    pushNotification(`SMS/Email sent: ${b.tracking_number} is now ${newStatus}.`);
    renderTrackingResult(b.tracking_number);
    renderAll();
  });

  document.getElementById("save-pod-btn").addEventListener("click", () => {
    const b = state.bookings.find(x => x.tracking_number === activeTrackingNumber);
    if (!b) return;
    const canvas = document.getElementById("signature-canvas");
    b.pod = {
      note: document.getElementById("pod-note").value.trim() || "Confirmed delivered",
      signature: canvas.toDataURL("image/png")
    };
    saveState();
    pushNotification(`Proof of Delivery saved for ${b.tracking_number}.`);
    renderTrackingResult(b.tracking_number);
  });

  // Personnel
  document.getElementById("add-personnel-btn").addEventListener("click", () => {
    document.getElementById("personnel-modal-title").textContent = "Add Personnel";
    document.getElementById("personnel-form").reset();
    document.getElementById("personnel-id").value = "";
    openModal("personnel-modal");
  });
  document.getElementById("personnel-search").addEventListener("input", renderPersonnel);
  document.getElementById("personnel-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("personnel-id").value;
    const payload = {
      id: id || "PER-" + String(state.personnel.length + 1).padStart(2, "0"),
      name: document.getElementById("personnel-name").value.trim(),
      contact: document.getElementById("personnel-contact").value.trim(),
      vehicle: document.getElementById("personnel-vehicle").value.trim(),
      assigned_routes: document.getElementById("personnel-routes").value.trim(),
      status: document.getElementById("personnel-status").value
    };
    if (id) {
      const idx = state.personnel.findIndex(p => p.id === id);
      if (idx > -1) state.personnel[idx] = payload;
    } else {
      state.personnel.push(payload);
    }
    saveState();
    closeAllModals();
    renderAll();
  });

  // Routes
  document.getElementById("add-route-btn").addEventListener("click", () => {
    populateRouteAgents();
    document.getElementById("route-modal-title").textContent = "Create Route";
    document.getElementById("route-form").reset();
    document.getElementById("route-id").value = "";
    openModal("route-modal");
  });
  document.getElementById("route-search").addEventListener("input", renderRoutes);
  document.getElementById("route-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("route-id").value;
    const payload = {
      id: id || "RTE-" + String(state.routes.length + 1).padStart(2, "0"),
      name: document.getElementById("route-name").value.trim(),
      stops: document.getElementById("route-stops").value.split(",").map(s => s.trim()).filter(Boolean),
      assigned_personnel: document.getElementById("route-agent").value,
      status: document.getElementById("route-status").value
    };
    if (id) {
      const idx = state.routes.findIndex(r => r.id === id);
      if (idx > -1) state.routes[idx] = payload;
    } else {
      state.routes.push(payload);
    }
    saveState();
    closeAllModals();
    renderRoutes();
  });

  // Billing & Payment
  document.getElementById("invoice-status-filter").addEventListener("change", renderInvoices);
  document.getElementById("generate-invoice-btn").addEventListener("click", () => {
    document.getElementById("inv-booking-select").innerHTML = state.bookings.map(
      b => `<option value="${b.tracking_number}">${b.tracking_number} — ${b.sender} (₹${b.amount})</option>`
    ).join("");
    openModal("invoice-modal");
  });
  document.getElementById("invoice-form").addEventListener("submit", e => {
    e.preventDefault();
    const trk = document.getElementById("inv-booking-select").value;
    const b = state.bookings.find(x => x.tracking_number === trk);
    if (!b) return;
    state.invoices.unshift({
      id: `INV-2026-${state.invoices.length + 1}`,
      booking_id: b.tracking_number,
      amount: b.amount,
      status: document.getElementById("inv-status-select").value,
      date: new Date().toISOString().slice(0, 10)
    });
    saveState();
    closeAllModals();
    renderInvoices();
    showToast("Invoice generated");
  });
  document.getElementById("payment-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("pay-invoice-id").value;
    const inv = state.invoices.find(i => i.id === id);
    if (inv) {
      inv.status = "Paid";
      saveState();
      closeAllModals();
      renderInvoices();
      pushNotification(`Payment received for ${inv.id} (₹${inv.amount}).`);
    }
  });

  // Customers
  document.getElementById("add-customer-btn").addEventListener("click", () => {
    document.getElementById("customer-modal-title").textContent = "Add Customer";
    document.getElementById("customer-form").reset();
    document.getElementById("customer-id").value = "";
    openModal("customer-modal");
  });
  document.getElementById("customer-search").addEventListener("input", renderCustomers);
  document.getElementById("customer-form").addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("customer-id").value;
    const payload = {
      id: id || "CUS-" + String(state.customers.length + 1).padStart(2, "0"),
      name: document.getElementById("customer-name").value.trim(),
      email: document.getElementById("customer-email").value.trim(),
      phone: document.getElementById("customer-phone").value.trim(),
      address: document.getElementById("customer-address").value.trim(),
      preferences: document.getElementById("customer-prefs").value.trim()
    };
    if (id) {
      const idx = state.customers.findIndex(c => c.id === id);
      if (idx > -1) state.customers[idx] = payload;
    } else {
      state.customers.push(payload);
    }
    saveState();
    closeAllModals();
    renderCustomers();
  });

  // Reports: CSV Export & Print
  document.getElementById("export-csv-btn").addEventListener("click", () => {
    const headers = ["Tracking Number", "Sender", "Receiver", "Weight(kg)", "Agent", "Amount(INR)", "Date", "Status"];
    const rows = state.bookings.map(b => [b.tracking_number, b.sender, b.receiver, b.weight, b.agent, b.amount, b.date, b.status]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `courierpro-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV report downloaded");
  });

  document.getElementById("print-report-btn").addEventListener("click", () => window.print());
}
