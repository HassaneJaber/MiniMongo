const API = "http://localhost:5000/api";

/* ================= TOAST ================= */
function showToast(msg, type = "success") {
  const c = document.getElementById("toastContainer");
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerText = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

/* ================= FLEXIBLE SEARCH ================= */
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");

async function searchPackages() {
  const destination = document.getElementById("searchDestination").value.trim();
  const tag = document.getElementById("searchTag").value.trim();
  const seasonal = document.getElementById("searchSeasonal").checked;

  let query = [];

  if (destination) query.push(`destination=${encodeURIComponent(destination)}`);
  if (tag) query.push(`tag=${encodeURIComponent(tag)}`);
  if (seasonal) query.push(`seasonalOffer=true`);

  const url = query.length
    ? `${API}/packages?${query.join("&")}`
    : `${API}/packages`;

  const res = await fetch(url);
  const data = await res.json();
  renderPackages(data);
}

searchBtn.onclick = searchPackages;

clearSearchBtn.onclick = () => {
  document.getElementById("searchDestination").value = "";
  document.getElementById("searchTag").value = "";
  document.getElementById("searchSeasonal").checked = false;
  loadPackages();
};

/* ================= PACKAGES ================= */
const packagesList = document.getElementById("packagesList");
const loadPackagesBtn = document.getElementById("loadPackages");
const packageForm = document.getElementById("packageForm");
const cancelBtn = document.getElementById("cancelBtn");
const submitBtn = document.getElementById("submitBtn");
const pkgIdInput = document.getElementById("pkgId");

function renderPackages(data) {
  packagesList.innerHTML = "";

  if (!data.length) {
    packagesList.innerHTML = "<p>No packages found.</p>";
    return;
  }

  data.forEach(p => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <strong>${p.title}</strong><br/>
      ${p.destination} • $${p.price} • ${p.days} day(s)<br/>
      ${p.seasonalOffer ? `<small>🌟 Seasonal Offer</small><br/>` : ""}
      ${p.tags ? `<small>Tags: ${p.tags.join(", ")}</small><br/>` : ""}
      ${p.extras ? `<small>Extras: ${JSON.stringify(p.extras)}</small><br/>` : ""}
      <small>ID: ${p._id}</small><br/>
      <button onclick="editPackage('${p._id}')">Edit</button>
      <button class="danger" onclick="deletePackage('${p._id}')">Delete</button>
    `;
    packagesList.appendChild(div);
  });

  loadBookingPackages();
}

async function loadPackages() {
  const res = await fetch(`${API}/packages`);
  const data = await res.json();
  renderPackages(data);
}

loadPackagesBtn.onclick = loadPackages;

async function deletePackage(id) {
  await fetch(`${API}/packages/${id}`, { method: "DELETE" });
  showToast("Package deleted");
  loadPackages();
}

async function editPackage(id) {
  const res = await fetch(`${API}/packages/${id}`);
  const p = await res.json();

  pkgIdInput.value = p._id;
  title.value = p.title;
  destination.value = p.destination;
  price.value = p.price;
  days.value = p.days;
  description.value = p.description;
  seasonalOfferCheckbox.checked = p.seasonalOffer || false;

  hotelStars.value = p.extras?.hotelStars || "";
  guideLanguage.value = p.extras?.guideLanguage || "";

  submitBtn.innerText = "Update";
  cancelBtn.classList.remove("hidden");
}

cancelBtn.onclick = () => {
  packageForm.reset();
  pkgIdInput.value = "";
  submitBtn.innerText = "Create";
  cancelBtn.classList.add("hidden");
};

packageForm.onsubmit = async (e) => {
  e.preventDefault();

  const extras = {};
  if (hotelStars.value) extras.hotelStars = Number(hotelStars.value);
  if (guideLanguage.value) extras.guideLanguage = guideLanguage.value;

  const body = {
    title: title.value,
    destination: destination.value,
    price: Number(price.value),
    days: Number(days.value),
    description: description.value,
    seasonalOffer: seasonalOfferCheckbox.checked,
    ...(Object.keys(extras).length ? { extras } : {})
  };

  const id = pkgIdInput.value;
  const method = id ? "PUT" : "POST";
  const url = id ? `${API}/packages/${id}` : `${API}/packages`;

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  showToast(id ? "Package updated" : "Package created");
  packageForm.reset();
  submitBtn.innerText = "Create";
  cancelBtn.classList.add("hidden");
  loadPackages();
};

/* ================= BOOKINGS ================= */
const bookingsList = document.getElementById("bookingsList");
const bookingFilter = document.getElementById("bookingFilter");
const loadBookingsBtn = document.getElementById("loadBookings");

async function loadBookings() {
  const res = await fetch(`${API}/bookings`);
  let data = await res.json();

  if (bookingFilter.value !== "all") {
    data = data.filter(b => b.status === bookingFilter.value);
  }

  bookingsList.innerHTML = "";

  if (!data.length) {
    bookingsList.innerHTML = "<p>No bookings yet.</p>";
    return;
  }

  data.forEach(b => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <strong>${b.package.title}</strong><br/>
      User: ${b.user.name}<br/>
      Date: ${new Date(b.travelDate).toLocaleDateString()}<br/>
      People: ${b.peopleCount}<br/>
      <span class="badge ${b.status}">${b.status}</span><br/>
      <button onclick="setStatus('${b._id}','approved')">Approve</button>
      <button onclick="setStatus('${b._id}','rejected')">Reject</button>
      <button class="danger" onclick="deleteBooking('${b._id}')">Delete</button>
    `;
    bookingsList.appendChild(div);
  });
}

loadBookingsBtn.onclick = loadBookings;
bookingFilter.onchange = loadBookings;

async function setStatus(id, status) {
  await fetch(`${API}/bookings/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  showToast(`Booking ${status}`);
  loadBookings();
  loadBookingStats();
}

async function deleteBooking(id) {
  await fetch(`${API}/bookings/${id}`, { method: "DELETE" });
  showToast("Booking deleted");
  loadBookings();
  loadBookingStats();
}

/* ================= CREATE BOOKING ================= */
const bookingForm = document.getElementById("bookingForm");
const bookingUser = document.getElementById("bookingUser");
const bookingPackage = document.getElementById("bookingPackage");

async function loadUsers() {
  const res = await fetch(`${API}/users`);
  const users = await res.json();

  bookingUser.innerHTML = `<option value="">Select user</option>`;
  users.forEach(u => {
    bookingUser.innerHTML += `<option value="${u._id}">${u.name}</option>`;
  });
}

async function loadBookingPackages() {
  const res = await fetch(`${API}/packages`);
  const pkgs = await res.json();

  bookingPackage.innerHTML = `<option value="">Select package</option>`;
  pkgs.forEach(p => {
    bookingPackage.innerHTML += `<option value="${p._id}">${p.title}</option>`;
  });
}

bookingForm.onsubmit = async (e) => {
  e.preventDefault();

  const body = {
    user: bookingUser.value,
    package: bookingPackage.value,
    travelDate: travelDate.value,
    peopleCount: Number(peopleCount.value)
  };

  await fetch(`${API}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  showToast("Booking created");
  bookingForm.reset();
  loadBookings();
  loadBookingStats();
};

/* ================= AGGREGATION ================= */
const bookingStatsDiv = document.getElementById("bookingStats");

async function loadBookingStats() {
  const res = await fetch(`${API}/bookings/stats`);
  const stats = await res.json();

  if (!stats.length) {
    bookingStatsDiv.innerHTML = "<p>No statistics yet.</p>";
    return;
  }

  bookingStatsDiv.innerHTML = stats
    .map(s => `<p><strong>${s._id}</strong>: ${s.count}</p>`)
    .join("");
}

/* ================= INIT ================= */
loadPackages();
loadBookings();
loadUsers();
loadBookingStats();
