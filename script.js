// StayEase — LocalStorage Hostel Management System
const STORAGE_KEY = "stayease_hms_data_v1";

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function currentMonthStr() {
  return new Date().toISOString().slice(0, 7);
}

function seedData() {
  const month = currentMonthStr();
  return {
    rooms: [
      { id: "r1", number: "R-101", type: "Shared (Non-AC)", capacity: 3, rent: 3000 },
      { id: "r2", number: "R-102", type: "Shared (AC)", capacity: 2, rent: 5500 },
      { id: "r3", number: "R-201", type: "Single", capacity: 1, rent: 4500 }
    ],
    residents: [
      { id: "res1", code: "HST-101", name: "Ariful Islam", dept: "CSE", phone: "01711-111111", roomId: "r1", checkIn: todayStr() },
      { id: "res2", code: "HST-102", name: "Mehedi Hasan", dept: "EEE", phone: "01812-222222", roomId: "r1", checkIn: todayStr() },
      { id: "res3", code: "HST-103", name: "Mahmudul Haque", dept: "BBA", phone: "01913-333333", roomId: null, checkIn: null }
    ],
    payments: [
      { id: "p1", residentId: "res1", roomId: "r1", month, amount: 3000, status: "Paid" },
      { id: "p2", residentId: "res2", roomId: "r1", month, amount: 3000, status: "Pending" }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedData();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.rooms) && Array.isArray(parsed.residents) && Array.isArray(parsed.payments)) {
      return parsed;
    }
    return seedData();
  } catch {
    return seedData();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function getRoomOccupied(roomId) {
  return state.residents.filter((r) => r.roomId === roomId).length;
}

function switchTab(tab) {
  document.querySelectorAll(".tab-section").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  document.getElementById("tab-" + tab)?.classList.add("active");
  document.querySelector(`.nav-btn[data-tab="${tab}"]`)?.classList.add("active");

  const titles = {
    dashboard: "Dashboard",
    rooms: "Rooms Management",
    residents: "Residents Management",
    allocations: "Check-In / Check-Out",
    payments: "Rent & Fees Ledger"
  };
  document.getElementById("pageTitle").textContent = titles[tab] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
}

function renderAll() {
  renderDashboard();
  renderRooms();
  renderResidents();
  renderAllocationSelectors();
  renderActiveAllocations();
  renderPayments();
}

function renderDashboard() {
  const totalBeds = state.rooms.reduce((sum, r) => sum + Number(r.capacity), 0);
  const occupiedBeds = state.residents.filter((r) => Boolean(r.roomId)).length;
  const availableBeds = Math.max(0, totalBeds - occupiedBeds);
  const collected = state.payments.filter((p) => p.status === "Paid").reduce((s, p) => s + Number(p.amount), 0);
  const pending = state.payments.filter((p) => p.status === "Pending").reduce((s, p) => s + Number(p.amount), 0);

  document.getElementById("statTotalBeds").textContent = totalBeds;
  document.getElementById("statTotalRooms").textContent = `${state.rooms.length} rooms`;
  document.getElementById("statOccupiedBeds").textContent = occupiedBeds;
  document.getElementById("statAvailableBeds").textContent = `${availableBeds} available`;
  document.getElementById("statActiveResidents").textContent = occupiedBeds;
  document.getElementById("statCollectedRent").textContent = `৳${collected.toLocaleString()}`;
  document.getElementById("statPendingRent").textContent = `৳${pending.toLocaleString()} pending`;

  const tbody = document.getElementById("recentPaymentsBody");
  const recent = [...state.payments].reverse().slice(0, 5);
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">No rent records yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map((p) => {
    const res = state.residents.find((x) => x.id === p.residentId);
    const room = state.rooms.find((x) => x.id === p.roomId);
    return `
      <tr>
        <td>${res ? res.name : "Deleted Resident"}</td>
        <td>${room ? room.number : "—"}</td>
        <td>${p.month}</td>
        <td>৳${Number(p.amount).toLocaleString()}</td>
        <td><span class="badge badge-${p.status.toLowerCase()}">${p.status}</span></td>
      </tr>
    `;
  }).join("");
}

function renderRooms() {
  const search = document.getElementById("roomSearch").value.toLowerCase();
  const filtered = state.rooms.filter(
    (r) => r.number.toLowerCase().includes(search) || r.type.toLowerCase().includes(search)
  );
  const tbody = document.getElementById("roomsTableBody");
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No rooms found.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((r) => {
    const occ = getRoomOccupied(r.id);
    const avail = Math.max(0, r.capacity - occ);
    return `
      <tr>
        <td><strong>${r.number}</strong></td>
        <td>${r.type}</td>
        <td>${r.capacity}</td>
        <td>${occ}</td>
        <td>${avail}</td>
        <td>৳${Number(r.rent).toLocaleString()}</td>
        <td class="actions-cell">
          <button class="btn btn-sm btn-outline" onclick="editRoom('${r.id}')">Edit</button>
          <button class="btn btn-sm btn-danger-outline" onclick="deleteRoom('${r.id}')">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderResidents() {
  const search = document.getElementById("residentSearch").value.toLowerCase();
  const filtered = state.residents.filter(
    (r) =>
      r.name.toLowerCase().includes(search) ||
      r.code.toLowerCase().includes(search) ||
      r.dept.toLowerCase().includes(search) ||
      r.phone.toLowerCase().includes(search)
  );
  const tbody = document.getElementById("residentsTableBody");
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No residents found.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((r) => {
    const room = state.rooms.find((x) => x.id === r.roomId);
    const status = r.roomId ? "Checked-In" : "Unassigned";
    const badgeCls = r.roomId ? "badge-checked-in" : "badge-unassigned";
    return `
      <tr>
        <td>${r.code}</td>
        <td><strong>${r.name}</strong></td>
        <td>${r.dept}</td>
        <td>${r.phone}</td>
        <td>${room ? room.number : "—"}</td>
        <td><span class="badge ${badgeCls}">${status}</span></td>
        <td class="actions-cell">
          <button class="btn btn-sm btn-outline" onclick="editResident('${r.id}')">Edit</button>
          <button class="btn btn-sm btn-danger-outline" onclick="deleteResident('${r.id}')">Delete</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderAllocationSelectors() {
  const resSel = document.getElementById("assignResidentSelect");
  const roomSel = document.getElementById("assignRoomSelect");

  const unassigned = state.residents.filter((r) => !r.roomId);
  resSel.innerHTML = unassigned.map((r) => `<option value="${r.id}">${r.code} — ${r.name}</option>`).join("")
    || `<option value="">No unassigned residents</option>`;

  const availableRooms = state.rooms.filter((rm) => getRoomOccupied(rm.id) < rm.capacity);
  roomSel.innerHTML = availableRooms.map((rm) => {
    const left = rm.capacity - getRoomOccupied(rm.id);
    return `<option value="${rm.id}">${rm.number} (${rm.type}, ${left} bed left)</option>`;
  }).join("") || `<option value="">No rooms with available beds</option>`;
}

function renderActiveAllocations() {
  const tbody = document.getElementById("activeAllocationsBody");
  const active = state.residents.filter((r) => Boolean(r.roomId));
  if (!active.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-cell">No checked-in residents.</td></tr>`;
    return;
  }
  tbody.innerHTML = active.map((r) => {
    const room = state.rooms.find((x) => x.id === r.roomId);
    return `
      <tr>
        <td><strong>${r.name}</strong></td>
        <td>${room ? room.number : "—"}</td>
        <td>${r.checkIn || "—"}</td>
        <td><button class="btn btn-sm btn-danger-outline" onclick="checkOutResident('${r.id}')">Check-Out</button></td>
      </tr>
    `;
  }).join("");
}

function renderPayments() {
  const sel = document.getElementById("paymentResidentSelect");
  sel.innerHTML = state.residents.map((r) => `<option value="${r.id}">${r.code} — ${r.name}</option>`).join("")
    || `<option value="">No residents</option>`;

  const tbody = document.getElementById("paymentsTableBody");
  if (!state.payments.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">No rent records.</td></tr>`;
    return;
  }
  tbody.innerHTML = [...state.payments].reverse().map((p) => {
    const res = state.residents.find((x) => x.id === p.residentId);
    const room = state.rooms.find((x) => x.id === p.roomId);
    return `
      <tr>
        <td>${res ? res.name : "Deleted Resident"}</td>
        <td>${room ? room.number : "—"}</td>
        <td>${p.month}</td>
        <td>৳${Number(p.amount).toLocaleString()}</td>
        <td><span class="badge badge-${p.status.toLowerCase()}">${p.status}</span></td>
        <td>
          ${p.status === "Pending"
            ? `<button class="btn btn-sm btn-primary" onclick="markPaid('${p.id}')">Mark Paid</button>`
            : `<span style="color:var(--muted);font-size:0.82rem;">Settled</span>`}
        </td>
      </tr>
    `;
  }).join("");
}

// CRUD & Actions
window.editRoom = (id) => {
  const r = state.rooms.find((x) => x.id === id);
  if (!r) return;
  document.getElementById("roomModalTitle").textContent = "Edit Room";
  document.getElementById("roomIdInput").value = r.id;
  document.getElementById("roomNumberInput").value = r.number;
  document.getElementById("roomTypeInput").value = r.type;
  document.getElementById("roomCapacityInput").value = r.capacity;
  document.getElementById("roomRentInput").value = r.rent;
  document.getElementById("roomModal").classList.add("open");
};

window.deleteRoom = (id) => {
  if (getRoomOccupied(id) > 0) {
    showToast("Cannot delete a room that has residents.");
    return;
  }
  if (!confirm("Delete this room?")) return;
  state.rooms = state.rooms.filter((r) => r.id !== id);
  saveState();
  renderAll();
  showToast("Room deleted.");
};

window.editResident = (id) => {
  const r = state.residents.find((x) => x.id === id);
  if (!r) return;
  document.getElementById("residentModalTitle").textContent = "Edit Resident";
  document.getElementById("residentDocIdInput").value = r.id;
  document.getElementById("residentCodeInput").value = r.code;
  document.getElementById("residentDeptInput").value = r.dept;
  document.getElementById("residentNameInput").value = r.name;
  document.getElementById("residentPhoneInput").value = r.phone;
  document.getElementById("residentModal").classList.add("open");
};

window.deleteResident = (id) => {
  const r = state.residents.find((x) => x.id === id);
  if (r?.roomId) {
    showToast("Check out the resident before deleting.");
    return;
  }
  if (!confirm("Delete this resident?")) return;
  state.residents = state.residents.filter((x) => x.id !== id);
  saveState();
  renderAll();
  showToast("Resident deleted.");
};

window.checkOutResident = (id) => {
  const r = state.residents.find((x) => x.id === id);
  if (!r) return;
  r.roomId = null;
  r.checkIn = null;
  saveState();
  renderAll();
  showToast("Resident checked out.");
};

window.markPaid = (id) => {
  const p = state.payments.find((x) => x.id === id);
  if (!p) return;
  p.status = "Paid";
  saveState();
  renderAll();
  showToast("Rent marked as Paid.");
};

// Events
document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.goto)));
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => document.getElementById(b.dataset.close).classList.remove("open")));
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

function openAddResidentModal() {
  document.getElementById("residentModalTitle").textContent = "Add Resident";
  document.getElementById("residentForm").reset();
  document.getElementById("residentDocIdInput").value = "";
  document.getElementById("residentModal").classList.add("open");
}
document.getElementById("quickAddResidentBtn").addEventListener("click", openAddResidentModal);
document.getElementById("openAddResidentModal").addEventListener("click", openAddResidentModal);

document.getElementById("openAddRoomModal").addEventListener("click", () => {
  document.getElementById("roomModalTitle").textContent = "Add Room";
  document.getElementById("roomForm").reset();
  document.getElementById("roomIdInput").value = "";
  document.getElementById("roomModal").classList.add("open");
});

document.getElementById("roomForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("roomIdInput").value;
  const number = document.getElementById("roomNumberInput").value.trim();
  const type = document.getElementById("roomTypeInput").value.trim();
  const capacity = Math.max(1, Number(document.getElementById("roomCapacityInput").value));
  const rent = Math.max(0, Number(document.getElementById("roomRentInput").value));

  if (id) {
    const r = state.rooms.find((x) => x.id === id);
    if (capacity < getRoomOccupied(id)) {
      showToast("Capacity cannot be less than occupied beds.");
      return;
    }
    Object.assign(r, { number, type, capacity, rent });
    showToast("Room updated.");
  } else {
    state.rooms.push({ id: "r" + Date.now(), number, type, capacity, rent });
    showToast("Room added.");
  }
  saveState();
  renderAll();
  document.getElementById("roomModal").classList.remove("open");
});

document.getElementById("residentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("residentDocIdInput").value;
  const code = document.getElementById("residentCodeInput").value.trim();
  const dept = document.getElementById("residentDeptInput").value.trim();
  const name = document.getElementById("residentNameInput").value.trim();
  const phone = document.getElementById("residentPhoneInput").value.trim();

  if (id) {
    const r = state.residents.find((x) => x.id === id);
    Object.assign(r, { code, dept, name, phone });
    showToast("Resident updated.");
  } else {
    state.residents.push({ id: "res" + Date.now(), code, dept, name, phone, roomId: null, checkIn: null });
    showToast("Resident added.");
  }
  saveState();
  renderAll();
  document.getElementById("residentModal").classList.remove("open");
});

document.getElementById("assignForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const residentId = document.getElementById("assignResidentSelect").value;
  const roomId = document.getElementById("assignRoomSelect").value;
  const checkIn = document.getElementById("checkInDateInput").value;

  const res = state.residents.find((r) => r.id === residentId);
  const room = state.rooms.find((rm) => rm.id === roomId);
  if (!res || !room) return;
  if (getRoomOccupied(roomId) >= room.capacity) {
    showToast("Room is full.");
    return;
  }
  res.roomId = roomId;
  res.checkIn = checkIn;
  saveState();
  renderAll();
  showToast(`${res.name} checked into ${room.number}.`);
});

document.getElementById("paymentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const residentId = document.getElementById("paymentResidentSelect").value;
  const month = document.getElementById("paymentMonthInput").value;
  const amount = Math.max(0, Number(document.getElementById("paymentAmountInput").value));
  const res = state.residents.find((r) => r.id === residentId);
  if (!res) return;

  state.payments.push({
    id: "p" + Date.now(),
    residentId,
    roomId: res.roomId || null,
    month,
    amount,
    status: "Pending"
  });
  e.target.reset();
  document.getElementById("paymentMonthInput").value = currentMonthStr();
  saveState();
  renderAll();
  showToast("Rent bill added.");
});

document.getElementById("roomSearch").addEventListener("input", renderRooms);
document.getElementById("residentSearch").addEventListener("input", renderResidents);

document.getElementById("themeToggle").addEventListener("click", () => {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next);
  document.getElementById("themeToggle").textContent = next === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  if (!confirm("Reset all data back to demo records?")) return;
  state = seedData();
  saveState();
  renderAll();
  showToast("Demo data restored.");
});

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "stayease-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importJsonInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (Array.isArray(parsed.rooms) && Array.isArray(parsed.residents) && Array.isArray(parsed.payments)) {
        state = parsed;
        saveState();
        renderAll();
        showToast("Backup imported successfully.");
      } else {
        showToast("Invalid JSON structure.");
      }
    } catch {
      showToast("Failed to parse JSON file.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

document.getElementById("checkInDateInput").value = todayStr();
document.getElementById("paymentMonthInput").value = currentMonthStr();
renderAll();
