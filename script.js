const STORAGE_KEY = "mtaaclean_mombasa_human_v1";

const defaultSpots = [
  {
    id: 1,
    area: "Tudor Creek",
    title: "Mangrove footpath & boat ramp sweep",
    reason: "Saturday 7:30 AM — Meet near the creek steps to pick up bottles and polythene before high tide.",
    volunteers: 6,
    notes: ["Amina: bringing 4 gunny bags", "Juma: coming with gloves"],
    restored: false
  },
  {
    id: 2,
    area: "Old Town",
    title: "Waterfront alley storm drains",
    reason: "Sunday 8:00 AM — Clear plastic wrappers from the roadside trenches so rainwater flows straight through.",
    volunteers: 4,
    notes: ["Hassan: joining for 40 mins"],
    restored: false
  },
  {
    id: 3,
    area: "Kongowea",
    title: "Market perimeter trench clearance",
    reason: "Saturday 8:00 AM — Gather loose dry waste along the outer market drain before the afternoon rush.",
    volunteers: 5,
    notes: [],
    restored: false
  },
  {
    id: 4,
    area: "Likoni",
    title: "Ferry approach & public shore path",
    reason: "Wednesday 5:00 PM — Quick 30-minute evening pick-up along the shoreline walkway.",
    volunteers: 3,
    notes: [],
    restored: false
  },
  {
    id: 5,
    area: "Nyali",
    title: "Public beach access path",
    reason: "Neighbours cleared 14 bags of washed-up plastic and tangled fishing line.",
    volunteers: 11,
    notes: [],
    restored: true
  }
];

const activeEl = document.getElementById("active-spots-list");
const restoredEl = document.getElementById("restored-list");
const statusEl = document.getElementById("status-message");

// Sign-up modal
const modalEl = document.getElementById("help-modal");
const formEl = document.getElementById("help-form");
const modalAreaEl = document.getElementById("modal-area");
const modalTitleEl = document.getElementById("modal-title");
const modalReasonEl = document.getElementById("modal-reason");
const helperNameEl = document.getElementById("helper-name");
const helperNoteEl = document.getElementById("helper-note");
const cancelModalBtn = document.getElementById("cancel-modal");

// Add spot modal
const addModalEl = document.getElementById("add-modal");
const addFormEl = document.getElementById("add-form");
const openAddModalBtn = document.getElementById("open-add-modal");
const cancelAddModalBtn = document.getElementById("cancel-add-modal");

let selectedArea = "All";
let selectedSpotId = null;

function loadSpots() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return defaultSpots.map((spot) => ({ ...spot, notes: [...spot.notes] }));

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new Error("Invalid saved spots format");
  }
  return parsed;
}

function saveSpots(spots) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(spots));
}

function openHelpModal(spot) {
  selectedSpotId = spot.id;
  modalAreaEl.textContent = spot.area;
  modalTitleEl.textContent = spot.title;
  modalReasonEl.textContent = spot.reason;
  helperNameEl.value = "";
  helperNoteEl.value = "";
  modalEl.showModal();
  helperNameEl.focus();
}

cancelModalBtn.addEventListener("click", () => {
  selectedSpotId = null;
  modalEl.close();
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  if (selectedSpotId === null) return;

  const spots = loadSpots();
  const target = spots.find((item) => item.id === selectedSpotId);
  if (!target) return;

  const name = helperNameEl.value.trim() || "A neighbour";
  const note = helperNoteEl.value.trim();
  const entry = note ? `${name}: ${note}` : `${name} is joining`;

  const updatedSpots = spots.map((item) => {
    if (item.id !== selectedSpotId) return item;
    const existingNotes = Array.isArray(item.notes) ? item.notes : [];
    return {
      ...item,
      volunteers: item.volunteers + 1,
      notes: [...existingNotes, entry]
    };
  });

  try {
    saveSpots(updatedSpots);
    modalEl.close();
    selectedSpotId = null;
    render(`You're counted in for ${target.area}. Saved on this device.`);
  } catch (error) {
    statusEl.textContent = "Could not save your sign-up on this device.";
    console.error(error);
  }
});

openAddModalBtn.addEventListener("click", () => {
  addFormEl.reset();
  addModalEl.showModal();
});

cancelAddModalBtn.addEventListener("click", () => {
  addModalEl.close();
});

addFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const area = document.getElementById("new-area").value;
  const title = document.getElementById("new-title").value.trim();
  const reason = document.getElementById("new-reason").value.trim();

  if (!title || !reason) return;

  const spots = loadSpots();
  const newSpot = {
    id: Date.now(),
    area,
    title,
    reason,
    volunteers: 1,
    notes: ["Posted by a neighbour"],
    restored: false
  };

  try {
    saveSpots([newSpot, ...spots]);
    addModalEl.close();
    selectedArea = "All";
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.area === "All");
    });
    render(`Added "${title}" in ${area} to the noticeboard.`);
  } catch (error) {
    statusEl.textContent = "Could not save your new spot on this device.";
    console.error(error);
  }
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((tab) => tab.classList.remove("active"));
    btn.classList.add("active");
    selectedArea = btn.dataset.area;
    render();
  });
});

function render(announcement = "") {
  let spots;
  try {
    spots = loadSpots();
  } catch (error) {
    statusEl.textContent = "Could not load saved spots. Clear site data to reset.";
    console.error(error);
    return;
  }

  activeEl.replaceChildren();
  restoredEl.replaceChildren();
  statusEl.textContent = announcement;

  const openSpots = spots.filter((s) => s && !s.restored);
  const clearedSpots = spots.filter((s) => s && s.restored);

  const visibleSpots =
    selectedArea === "All"
      ? openSpots
      : openSpots.filter((s) => s.area === selectedArea);

  visibleSpots.forEach((spot) => {
    const card = document.createElement("article");
    card.className = "spot-card";

    const top = document.createElement("div");
    top.className = "spot-top";

    const tag = document.createElement("span");
    tag.className = "spot-tag";
    tag.textContent = spot.area;

    const title = document.createElement("h3");
    title.textContent = spot.title;

    const reason = document.createElement("p");
    reason.className = "spot-reason";
    reason.textContent = spot.reason;

    top.append(tag, title, reason);

    if (Array.isArray(spot.notes) && spot.notes.length > 0) {
      const notesBox = document.createElement("p");
      notesBox.className = "neighbor-notes";
      notesBox.textContent = `Showing up: ${spot.notes.slice(-3).join(" • ")}`;
      top.appendChild(notesBox);
    }

    const bottom = document.createElement("div");
    bottom.className = "spot-bottom";

    const count = document.createElement("span");
    count.className = "people-count";
    count.textContent = `${spot.volunteers} ${spot.volunteers === 1 ? "neighbour" : "neighbours"} signed up`;

    const buttons = document.createElement("div");
    buttons.className = "card-buttons";

    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "help-btn";
    helpBtn.textContent = "I can help";
    helpBtn.addEventListener("click", () => openHelpModal(spot));

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "done-btn";
    doneBtn.textContent = "Mark cleared";
    doneBtn.addEventListener("click", () => {
      const updated = spots.map((item) =>
        item.id === spot.id ? { ...item, restored: true } : item
      );
      saveSpots(updated);
      render(`${spot.area} moved to Places we have already cleared.`);
    });

    buttons.append(helpBtn, doneBtn);
    bottom.append(count, buttons);
    card.append(top, bottom);
    activeEl.appendChild(card);
  });

  if (visibleSpots.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = `No open spots listed for ${selectedArea} right now. Use "Share a spot that needs care" above to add one.`;
    activeEl.appendChild(emptyMsg);
  }

  if (clearedSpots.length === 0) {
    const li = document.createElement("li");
    li.className = "empty-state";
    li.textContent = "No cleared spots logged yet.";
    restoredEl.appendChild(li);
  } else {
    clearedSpots.forEach((spot) => {
      const li = document.createElement("li");
      li.textContent = `${spot.area}: ${spot.title} (${spot.volunteers} neighbours pitched in)`;
      restoredEl.appendChild(li);
    });
  }
}

render();