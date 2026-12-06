const defaultAuctions = [
  {
    id: 1,
    title: "iPhone 16",
    description: "Brand new - 2 month used iphone 16",
    highestBid: 300000.0,
    seller: "Tanmay Pathak",
    highestBidder: "Rohan Verma",
    endTime: Date.now() + (2 * 3600 + 54 * 60 + 18) * 1000
  },
  {
    id: 2,
    title: "Sony WH-1000XM5 Headphones",
    description: "Noise cancelling wireless headphones with carrying case",
    highestBid: 18500.0,
    seller: "Tanmay Pathak",
    highestBidder: "Ananya Sharma",
    endTime: Date.now() + (4 * 3600 + 15 * 60) * 1000
  },
  {
    id: 3,
    title: "Mechanical Gaming Keyboard",
    description: "Hot-swappable RGB mechanical keyboard, tactile switches",
    highestBid: 4200.0,
    seller: "Tanmay Pathak",
    highestBidder: "None yet",
    endTime: Date.now() + (1 * 3600 + 40 * 60) * 1000
  }
];

let auctions = JSON.parse(localStorage.getItem("live_auctions_v1")) || defaultAuctions;
let currentUser = JSON.parse(localStorage.getItem("live_auction_user")) || {
  name: "Tanmay Pathak",
  email: "tanmay.pathak@example.com"
};
let userBids = JSON.parse(localStorage.getItem("live_auction_bids")) || [];

function saveState() {
  localStorage.setItem("live_auctions_v1", JSON.stringify(auctions));
  localStorage.setItem("live_auction_user", JSON.stringify(currentUser));
  localStorage.setItem("live_auction_bids", JSON.stringify(userBids));
}

function updateAuthUI() {
  const banner = document.getElementById("userBanner");
  const authLink = document.getElementById("authNavLink");
  if (currentUser) {
    banner.textContent = `Logged in as: ${currentUser.name} (${currentUser.email})`;
    authLink.textContent = "Logout";
  } else {
    banner.textContent = "Not logged in — log in to create auctions or place bids.";
    authLink.textContent = "Login";
  }
}

function showSection(sectionName) {
  const sections = ["homeSection", "auctionsSection", "createSection", "dashboardSection", "loginSection"];
  sections.forEach(id => document.getElementById(id).classList.add("hidden"));

  if (sectionName === "home") {
    document.getElementById("homeSection").classList.remove("hidden");
    document.getElementById("auctionsSection").classList.remove("hidden");
  } else if (sectionName === "auctions") {
    document.getElementById("auctionsSection").classList.remove("hidden");
  } else if (sectionName === "create") {
    document.getElementById("createSection").classList.remove("hidden");
  } else if (sectionName === "dashboard") {
    renderDashboard();
    document.getElementById("dashboardSection").classList.remove("hidden");
  } else if (sectionName === "login") {
    document.getElementById("loginSection").classList.remove("hidden");
  }
}

function handleAuthNav() {
  if (currentUser) {
    currentUser = null;
    saveState();
    updateAuthUI();
    showSection("login");
  } else {
    showSection("login");
  }
}

function formatRemaining(ms) {
  if (ms <= 0) return "Auction Ended";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}h ${m}m ${s}s`;
}

function renderAuctions() {
  const grid = document.getElementById("auctionGrid");
  grid.innerHTML = "";

  auctions.forEach(item => {
    const remaining = item.endTime - Date.now();
    const isEnded = remaining <= 0;

    const card = document.createElement("div");
    card.className = "auction-card";
    card.innerHTML = `
      <div>
        <h3>${item.title}</h3>
        <p class="auction-desc">${item.description}</p>
        <div class="auction-price">₹ ${Number(item.highestBid).toFixed(1)}</div>
        <div class="auction-meta">Seller: ${item.seller}</div>
        <div class="auction-meta">Highest Bidder: ${item.highestBidder}</div>
        <div class="auction-timer" id="timer-${item.id}">Ends in: ${formatRemaining(remaining)}</div>
      </div>
      <div class="bid-controls">
        <input type="number" id="bidInput-${item.id}" placeholder="Min ₹${item.highestBid + 100}" min="${item.highestBid + 1}" ${isEnded ? "disabled" : ""} />
        <button class="btn-dark" onclick="placeBid(${item.id})" ${isEnded ? "disabled" : ""}>Place Bid</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function placeBid(auctionId) {
  if (!currentUser) {
    alert("Please log in first to place a bid.");
    showSection("login");
    return;
  }
  const item = auctions.find(a => a.id === auctionId);
  if (!item) return;

  if (Date.now() >= item.endTime) {
    alert("This auction has already ended.");
    return;
  }

  const input = document.getElementById(`bidInput-${auctionId}`);
  const bidAmount = parseFloat(input.value);

  if (isNaN(bidAmount) || bidAmount <= item.highestBid) {
    alert(`Bid must be higher than current highest bid (₹ ${item.highestBid.toFixed(1)}).`);
    return;
  }

  item.highestBid = bidAmount;
  item.highestBidder = currentUser.name;
  userBids.unshift({
    title: item.title,
    amount: bidAmount,
    time: new Date().toLocaleTimeString()
  });

  saveState();
  renderAuctions();
  alert(`Bid of ₹ ${bidAmount.toFixed(1)} placed successfully on ${item.title}!`);
}

function createAuction(event) {
  event.preventDefault();
  if (!currentUser) {
    alert("Please log in first to create an auction.");
    showSection("login");
    return;
  }

  const title = document.getElementById("itemTitle").value.trim();
  const description = document.getElementById("itemDesc").value.trim();
  const startingPrice = parseFloat(document.getElementById("itemPrice").value);
  const endTimeVal = document.getElementById("itemEndTime").value;

  const endTimestamp = endTimeVal ? new Date(endTimeVal).getTime() : Date.now() + 3 * 3600 * 1000;
  if (endTimestamp <= Date.now()) {
    alert("Please select a future end time.");
    return;
  }

  auctions.unshift({
    id: Date.now(),
    title,
    description,
    highestBid: startingPrice,
    seller: currentUser.name,
    highestBidder: "None yet",
    endTime: endTimestamp
  });

  saveState();
  document.getElementById("createAuctionForm").reset();
  renderAuctions();
  showSection("home");
}

function loginUser(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const nameFromEmail = email.split("@")[0].replace(/[._]/g, " ");
  currentUser = {
    name: currentUser && currentUser.email === email ? currentUser.name : (nameFromEmail || "Tanmay Pathak"),
    email
  };
  saveState();
  updateAuthUI();
  showSection("home");
}

function registerUser(event) {
  event.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  currentUser = { name, email };
  saveState();
  updateAuthUI();
  alert(`Welcome, ${name}! Registration successful.`);
  showSection("home");
}

function renderDashboard() {
  const box = document.getElementById("dashboardContent");
  if (!currentUser) {
    box.innerHTML = "<p>Please log in to view your dashboard.</p>";
    return;
  }
  const myAuctions = auctions.filter(a => a.seller === currentUser.name);
  box.innerHTML = `
    <p><strong>Account:</strong> ${currentUser.name} (${currentUser.email})</p>
    <p style="margin-top:8px;"><strong>Active Auctions Listed:</strong> ${myAuctions.length}</p>
    <p style="margin-top:8px;"><strong>Recent Bids Placed:</strong> ${userBids.length}</p>
    <ul style="margin-top:10px; padding-left:20px;">
      ${userBids.length ? userBids.map(b => `<li>Bid ₹${b.amount.toFixed(1)} on <strong>${b.title}</strong> at ${b.time}</li>`).join("") : "<li>No bids placed yet in this session.</li>"}
    </ul>
  `;
}

setInterval(() => {
  auctions.forEach(item => {
    const el = document.getElementById(`timer-${item.id}`);
    if (el) {
      el.textContent = `Ends in: ${formatRemaining(item.endTime - Date.now())}`;
    }
  });
}, 1000);

updateAuthUI();
renderAuctions();
showSection("home");
