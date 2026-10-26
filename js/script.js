

// This checks if the user just arrived. 
// If they haven't been "redirected" by the landing page, send them there.
if (!document.referrer.includes("pages/landing.html") && !sessionStorage.getItem('loaded')) {
    window.location.href = "pages/landing.html";
}
// Mark as loaded so they don't get stuck in a loop
sessionStorage.setItem('loaded', 'true');
// --- TRIAL LIMIT LOGIC ---
// --- UPDATED TRIAL LIMIT LOGIC ---
let featureUsageCount = 0;

function checkTrial() {
    const currentUser = localStorage.getItem("drift-current-user");
    // Guest gets 3, Signed-in user gets 1000
    const allowedTries = currentUser ? 3 : 3;

    featureUsageCount++;

    if (featureUsageCount > allowedTries) {
        const modal = document.getElementById('trial-modal');
        if (modal) {
            const modalTitle = modal.querySelector('h2');
            const modalText = modal.querySelector('p');
            const actionBtn = modal.querySelector('.btn-cta');

            if (currentUser) {
                // CASE: SIGNED IN USER EXHAUSTED THEIR 1000 CLICKS
                modalTitle.innerText = "Trial Completed";
                modalText.innerHTML = "Your 7-day extended trial has ended.<br><b>Upgrade to DRIFT Pro</b> to extend the use or <b>download our app.</b>";
                actionBtn.innerText = "Upgrade to Pro";
                actionBtn.onclick = function () {
                    // Redirect to your payment or pro info page
                    window.location.href = "pages/pro.html";
                };
            } else {
                // CASE: GUEST USER EXHAUSTED THEIR 3 CLICKS
                modalTitle.innerText = "Trial Limit Reached";
                modalText.innerHTML = "You've reached the limit of the web preview. <br><b>Sign in for a 30-day extended trial.</b>";
                actionBtn.innerText = "Sign In to Extend Trial";
                actionBtn.onclick = function () {
                    window.location.href = "pages/login.html";
                };
            }

            modal.style.display = 'flex';
        }
        return false;
    }
    return true;
}

function handleSafeRoute() {
    if (!checkTrial()) return;
    calculateHeroRoute();
}

function handleReport() {
    if (!checkTrial()) return;
    openReportModal();
}

// Helper to bridge the "Sign In" button in the modal to your existing Auth modal
function openAuthModal() {
    document.getElementById('trial-modal').style.display = 'none';
    // Assuming your login modal ID is 'loginModal'
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.style.display = 'block';
    } else {
        // Fallback if you use a unified auth function
        showAuth();
    }
}

// Smooth Reveal Logic
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('section, .trust-bar').forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(40px)";
    el.style.transition = "all 0.9s cubic-bezier(0.16, 1, 0.3, 1)";
    observer.observe(el);
});

// Update active link on scroll
window.addEventListener('scroll', () => {
    let current = "";
    const sections = document.querySelectorAll("section, header");
    const navItems = document.querySelectorAll(".nav-links a");

    sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 100) {
            current = section.getAttribute("id");
            if (!current) current = "top";
        }
    });

    navItems.forEach((a) => {
        a.classList.remove("nav-item-active");
        if (a.getAttribute("href").includes(current)) {
            a.classList.add("nav-item-active");
        }
    });
});

// 1. Navigation Simulation (Updated with Trial Check)
function simulateRoute() {
    if (!checkTrial()) return; // Added check

    const status = document.getElementById('route-status');
    const start = document.getElementById('demo-start').value;
    const end = document.getElementById('demo-end').value;

    if (!end) {
        status.innerHTML = "<span style='color: var(--danger)'>Please enter a destination.</span>";
        return;
    }

    status.innerHTML = "<i class='fa-solid fa-circle-notch fa-spin'></i> Analyzing flood reports...";
    setTimeout(() => {
        status.innerHTML = `<strong>Route Found:</strong> Safe path from ${start} to ${end} established via elevated main roads.`;
        status.style.color = "var(--success)";
    }, 1500);
}

function checkRisk() {
    if (!checkTrial()) return;

    const areaInput = document.getElementById('area-check');
    const area = areaInput.value.toLowerCase();
    const display = document.getElementById('risk-display');
    const gauge = document.getElementById('water-gauge');
    const floodOverlay = document.getElementById('flood-overlay');

    if (!area) return;

    display.style.display = "block";

    // Check for high-risk barangays
    if (area.includes("pantal") || area.includes("lucao") || area.includes("bacayao")) {
        display.innerHTML = "⚠️ CRITICAL FLOOD RISK";
        display.style.background = "rgba(239, 68, 68, 0.2)";
        display.style.color = "var(--danger)";

        if (gauge) {
            gauge.style.width = "95%";
            gauge.style.background = "var(--danger)";
        }

        // Water rises
        document.body.classList.add('rain-active');
        if (floodOverlay) floodOverlay.classList.add('active');

        // NEW: ONLY the water drops after 5 seconds
        setTimeout(() => {
            if (floodOverlay) floodOverlay.classList.remove('active');
            document.body.classList.remove('rain-active');
            // Note: The text and gauge stay at "Critical" so the user still sees the warning
        }, 4000);

    } else {
        // Normal Levels (Manual Reset)
        display.innerHTML = "✅ NORMAL LEVELS";
        display.style.background = "rgba(16, 185, 129, 0.2)";
        display.style.color = "var(--success)";

        if (gauge) {
            gauge.style.width = "20%";
            gauge.style.background = "var(--primary)";
        }

        document.body.classList.remove('rain-active');
        if (floodOverlay) floodOverlay.classList.remove('active');
    }
}

// 3. Export Simulation (Updated with Trial Check)
function simulateExport() {
    if (!checkTrial()) return; // Added check

    const btn = document.getElementById('export-btn');
    btn.style.borderColor = "var(--primary)";
    btn.style.color = "var(--primary)";
    btn.innerHTML = "<i class='fa-solid fa-spinner fa-spin'></i> Syncing Local DB...";

    setTimeout(() => {
        btn.innerHTML = "<i class='fa-solid fa-check-double'></i> local_reports.csv Ready";
        alert("Simulation: 20 Flood Reports for Daguapan have been cached for offline use.");
    }, 2000);
}

function triggerMockAlert() {
    const notify = document.getElementById('mock-notification');
    notify.style.transform = "translateY(100px)";
    notify.style.opacity = "0";

    setTimeout(() => {
        notify.style.transform = "translateY(0)";
        notify.style.opacity = "1";
    }, 100);

    setTimeout(() => {
        notify.style.transform = "translateY(100px)";
        notify.style.opacity = "0";
    }, 6000);
}

// Architects Modal
function showCreators() {
    if (document.getElementById('creator-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'creator-modal';
    modal.style = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(7, 10, 15, 0.98); z-index: 9999;
            display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(20px); animation: fadeIn 0.4s ease forwards;
        `;

    modal.innerHTML = `
        <div style="background: #1e293b; padding: 3rem 2rem; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); text-align: center; max-width: 500px; position: relative; box-shadow: 0 25px 50px rgba(0,0,0,0.5); font-family: 'Inter', sans-serif;">
            <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: 20px; right: 20px; background: none; border: none; color: white; cursor: pointer; font-size: 1.5rem; opacity: 0.5;">&times;</button>
            <i class="fa-solid fa-shield-halved" style="font-size: 3rem; color: #3b82f6; margin-bottom: 1rem;"></i>
            <h2 style="color: white; margin-bottom: 0.5rem; font-weight: 800;">System Architects</h2>
            <p style="color: #94a3b8; font-size: 0.8rem; margin-bottom: 2rem;">PHINMA University of Pangasinan<br>CITE • Class of 2026</p>
            <div class="modal-team-grid" style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                <a href="pages/team/jordan.html" class="team-member-link">
                    <div class="team-circle" style="border-color: #60a5fa;"><img src="./assets/images/team/jordan.jpg" alt="Jordan"></div>
                    <span class="role-badge" style="background: rgba(96, 165, 250, 0.1); color: #60a5fa; border: 1px solid #60a5fa;">Web Dev</span>
                    <span class="member-name">Jordan</span>
                </a>
                <a href="pages/team/stephanie.html" class="team-member-link">
                    <div class="team-circle" style="border-color: #f472b6;"><img src="./assets/images/team/stephanie.png" alt="Stephanie"></div>
                    <span class="role-badge" style="background: rgba(244, 114, 182, 0.1); color: #f472b6; border: 1px solid #f472b6;">UI/UX</span>
                    <span class="member-name">Stephanie</span>
                </a>
                <a href="pages/team/troy.html" class="team-member-link">
                    <div class="team-circle" style="border-color: #fbbf24;"><img src="./assets/images/team/troy.png" alt="Troy"></div>
                    <span class="role-badge" style="background: rgba(251, 191, 36, 0.1); color: #fbbf24; border: 1px solid #fbbf24;">PM</span>
                    <span class="member-name">Troy</span>
                </a>
                <a href="pages/team/john.html" class="team-member-link">
                    <div class="team-circle" style="border-color: #34d399;"><img src="./assets/images/team/john.png" alt="John"></div>
                    <span class="role-badge" style="background: rgba(52, 211, 153, 0.1); color: #34d399; border: 1px solid #34d399;">Tester</span>
                    <span class="member-name">John</span>
                </a>
                <a href="pages/team/ace.html" class="team-member-link">
                    <div class="team-circle" style="border-color: #a78bfa;"><img src="./assets/images/team/ace.png" alt="Ace"></div>
                    <span class="role-badge" style="background: rgba(167, 139, 250, 0.1); color: #a78bfa; border: 1px solid #a78bfa;">Ducument</span>
                    <span class="member-name">Ace</span>
                </a>
            </div>
            <p style="margin-top: 2.5rem; font-size: 0.6rem; color: #475569; letter-spacing: 2px; font-weight: 700;">TAP TO VIEW PORTFOLIO</p>
        </div>
        `;
    document.body.appendChild(modal);
}

// Modal Animation Styles
const modalStyle = document.createElement('style');
modalStyle.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
    `;
document.head.appendChild(modalStyle);


// Initialize Mock Data if empty
if (!localStorage.getItem('user-reports')) {
    localStorage.setItem('user-reports', JSON.stringify([
        { id: 1, location: "Main St", level: "High", status: "Active" },
        { id: 2, location: "Coastal Rd", level: "Low", status: "Resolved" }
    ]));
}

document.addEventListener("DOMContentLoaded", () => {
    renderAuth();
});

// --- Updated Auth Rendering ---
function renderAuth() {
    const authContainer = document.getElementById('nav-auth-container');
    const currentUser = localStorage.getItem("drift-current-user");
    const userPhoto = localStorage.getItem("drift-user-photo");
    const username = localStorage.getItem("drift-username") || "User";

    if (currentUser) {
        const profileDisplay = userPhoto
            ? `<img src="${userPhoto}" class="profile-btn-img">`
            : `<i class="fa-solid fa-circle-user"></i>`;

        authContainer.innerHTML = `
            <div class="profile-dropdown">
                <button class="profile-btn" onclick="toggleDropdown()">
                    ${profileDisplay}
                    <span>${username}</span>
                </button>
                <div id="profileMenu" class="dropdown-content">
                    <a href="javascript:void(0)" onclick="openAccount()"><i class="fa-solid fa-user"></i> My Account</a>
                    <a href="javascript:void(0)" onclick="openReports()"><i class="fa-solid fa-clipboard-list"></i> My Reports</a> 
                    <a href="javascript:void(0)" onclick="showCreators()"><i class="fa-solid fa-user"></i> My Team</a> 
                    <button onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i> Log Out</button>
                </div>
            </div>
        `;
    } else {
        // fallback (IMPORTANT)
        authContainer.innerHTML = `
            <a href="pages/login.html" class="btn-cta" style="border-radius:30px;">Sign In</a>
        `;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    renderAuth();
});

function logout() {
    localStorage.removeItem("drift-current-user");
    location.reload();
}

// --- New Helper: Remove Photo ---
function removePhoto() {
    // Reset preview to placeholder
    document.getElementById('acc-img-preview').src = "https://via.placeholder.com/100";
    // Clear the file input so the same file can be re-selected later
    document.getElementById('profile-upload').value = "";
    // Hide the remove button
    document.getElementById('btn-remove-photo').style.display = "none";
}

// --- Updated Image Preview Logic ---
function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('acc-img-preview').src = e.target.result;
            // Show remove button once a photo is selected
            document.getElementById('btn-remove-photo').style.display = "inline-block";
        }
        reader.readAsDataURL(input.files[0]);
    }
}

// --- Updated Account Logic ---
function openAccount() {
    document.getElementById('acc-email').value = localStorage.getItem("drift-current-user");
    document.getElementById('acc-name').value = localStorage.getItem("drift-username") || "User";

    const savedPhoto = localStorage.getItem("drift-user-photo");
    const previewImg = document.getElementById('acc-img-preview');
    const removeBtn = document.getElementById('btn-remove-photo');

    if (savedPhoto) {
        previewImg.src = savedPhoto;
        removeBtn.style.display = "inline-block"; // Show button if photo exists
    } else {
        previewImg.src = "https://via.placeholder.com/100";
        removeBtn.style.display = "none";
    }

    document.getElementById('accountModal').style.display = 'block';
}

function saveAccount() {
    const newName = document.getElementById('acc-name').value;
    const photoData = document.getElementById('acc-img-preview').src;

    localStorage.setItem("drift-username", newName);

    if (photoData.includes('via.placeholder.com')) {
        localStorage.removeItem("drift-user-photo");
    } else {
        localStorage.setItem("drift-user-photo", photoData);
    }

    alert("Profile Updated!");
    closeModals();

    // 🔥 instant UI update
    renderAuth();
}

function toggleDropdown() { document.getElementById("profileMenu").classList.toggle("show"); }

window.onclick = function (event) {
    if (!event.target.closest('.profile-dropdown')) {
        const menu = document.getElementById("profileMenu");
        if (menu) menu.classList.remove("show");
    }
}

// --- ACCOUNT LOGIC ---




// --- REPORTS LOGIC (CRUD) ---
// --- REPORTS LOGIC (CRUD) ---
document.getElementById('contactForm').addEventListener('submit', function (e) {
    e.preventDefault();

    // 1. Capture the specific values from your HTML IDs
    const inquiryType = document.getElementById('contactInquiry').value;
    const userMessage = document.getElementById('contactMessage').value;

    // 2. Determine the Priority Level based on the Inquiry Type
    let priorityLevel = "Normal"; // Default

    if (inquiryType.includes("Bug Report") || inquiryType.includes("Technical Support")) {
        priorityLevel = "High";
    } else if (inquiryType.includes("How The Flood Navigator Work")) {
        priorityLevel = "Medium";
    }

    // 3. Create a report object that fits your table columns perfectly
    const reports = JSON.parse(localStorage.getItem('user-reports')) || [];

    const newReport = {
        id: Date.now(),
        location: inquiryType.replace('Inquiry Type: ', ''), // Cleans text for the table
        level: "Priority: " + priorityLevel, // Now dynamically sets High, Medium, or Normal
        status: "Sent",
        details: userMessage
    };

    // 4. Save and provide visual feedback
    reports.push(newReport);
    localStorage.setItem('user-reports', JSON.stringify(reports));

    // Change button text temporarily to show success
    const btn = this.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = "<i class='fa-solid fa-check'></i> Message Logged";
    btn.style.background = "var(--success)";

    setTimeout(() => {
        alert('Your inquiry has been logged in "My Reports".');
        btn.innerHTML = originalText;
        btn.style.background = "var(--primary)";
        this.reset();
    }, 1000);
});

function openReports() {
    renderReports(); // Refresh the list from localStorage
    document.getElementById('reportsModal').style.display = 'block';
}

// Remove the old addReport() function and update renderReports()
function renderReports() {
    // 1. Consistent Key: Must match Admin Dashboard
    const reports = JSON.parse(localStorage.getItem('drift_reports')) || [];
    const tbody = document.getElementById('reportsBody');

    if (reports.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; opacity:0.5; padding:20px;">No active reports found.</td></tr>`;
        return;
    }

    tbody.innerHTML = reports.map(r => {
        // 2. Status Color Logic
        const status = (r.status || 'Pending').toLowerCase();

        let statusStyle = "background: rgba(239, 68, 68, 0.2); color: #ef4444;"; // pending

        if (status === 'processing') {
            statusStyle = "background: rgba(251, 191, 36, 0.2); color: #fbbf24;";
        }
        if (status === 'resolved') {
            statusStyle = "background: rgba(16, 185, 129, 0.2); color: #10b981;";

        }


        // 3. Render Row (Ensure ID is passed to deleteReport)
        return `
        <tr>
            <td style="font-weight:600;">${r.type || 'General'}</td>
            <td><small>${r.time || 'N/A'}</small></td>
            <td><span style="padding: 4px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: bold; ${statusStyle}">${(r.status || 'pending').toUpperCase()}</span></td>
            <td class="action-btns" style="text-align:right;">
                <i class="fa-solid fa-circle-info" style="color:var(--primary); margin-right:10px; cursor:pointer;" 
                   onclick="alert('Details: ${r.msg || r.location}')"></i>
                <i class="fa-solid fa-trash btn-delete" style="cursor:pointer;" onclick="deleteReport(${r.id})"></i>
            </td>
        </tr>`;
    }).join('');
}

function editReport(id) {
    const reports = JSON.parse(localStorage.getItem('user-reports'));
    const report = reports.find(r => r.id === id);
    const newLoc = prompt("Edit Location:", report.location);
    if (newLoc) {
        report.location = newLoc;
        localStorage.setItem('user-reports', JSON.stringify(reports));
        renderReports();
    }
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
}

function logout() {
    localStorage.removeItem("drift-current-user");
    window.location.reload();
}

// Function to redirect users from the Trial Modal to the Login page
function openAuthModal() {
    // Hide the trial modal first
    const trialModal = document.getElementById('trial-modal');
    if (trialModal) trialModal.style.display = 'none';

    // Redirect to your existing login page
    window.location.href = "pages/login.html";
}



function sendReport(event) {
    event.preventDefault();

    const currentUser = localStorage.getItem("drift-current-user");
    const username = localStorage.getItem("drift-username");

    const newReport = {
        id: Date.now(),

        name: currentUser
            ? (username || currentUser)
            : "Anonymous User",

        email: currentUser || null,

        type: document.getElementById('contactInquiry').value,
        msg: document.getElementById('contactMessage').value,

        status: 'pending',
        time: new Date().toLocaleString()
    };

    let reports = JSON.parse(localStorage.getItem('drift_reports')) || [];
    reports.push(newReport);
    localStorage.setItem('drift_reports', JSON.stringify(reports));

    alert("Inquiry Logged!");
    document.getElementById('contactForm').reset();

    renderReports();
}

function deleteReport(id) {
    if (confirm("Delete this report?")) {
        // Use 'drift_reports' instead of 'user-reports'
        let reports = JSON.parse(localStorage.getItem('drift_reports')) || [];
        reports = reports.filter(r => r.id !== id);
        localStorage.setItem('drift_reports', JSON.stringify(reports));
        renderReports();
    }
}

setInterval(renderReports, 1000);

/* ===============================
            🌊 DRIFT REAL-TIME ENGINE
================================ */

// ===== BARANGAYS (from dashboard)
const barangays = [
    "Ab Fernandez", "Bacayao Norte", "Bacayao Sur", "Barangay I", "Barangay II", "Barangay IV",
    "Bolosan", "Bonuan Boquig", "Bonuan Binloc", "Bonuan Gueset", "Calmay", "Carael",
    "Caranglaan", "Dagupan Centro", "Herrero", "Lasip Chico", "Lasip Grande", "Lomboy",
    "Lucao", "Malued", "Mamalingling", "Mangin", "Mayombo", "Pantal", "Poblacion Oeste",
    "Pogo Chico", "Pogo Grande", "Pugaro Suit", "Salapingao", "Salisay", "Tambac", "Tapuac", "Tebeng"
];

const barangayCoords = {
    "Ab Fernandez": [16.05, 120.32], "Bacayao Norte": [16.03, 120.34], "Bacayao Sur": [16.02, 120.35],
    "Barangay I": [16.04, 120.33], "Barangay II": [16.06, 120.31], "Barangay IV": [16.07, 120.32],
    "Bolosan": [16.05, 120.33], "Bonuan Boquig": [16.04, 120.34], "Bonuan Binloc": [16.03, 120.33],
    "Bonuan Gueset": [16.02, 120.32], "Calmay": [16.06, 120.36], "Carael": [16.01, 120.34],
    "Caranglaan": [16.03, 120.31], "Dagupan Centro": [16.04, 120.32], "Herrero": [16.05, 120.34],
    "Lasip Chico": [16.02, 120.33], "Lasip Grande": [16.03, 120.35], "Lomboy": [16.04, 120.36],
    "Lucao": [16.05, 120.31], "Malued": [16.06, 120.33], "Mamalingling": [16.01, 120.32],
    "Mangin": [16.02, 120.34], "Mayombo": [16.03, 120.33], "Pantal": [16.04, 120.31],
    "Poblacion Oeste": [16.05, 120.35], "Pogo Chico": [16.06, 120.34], "Pogo Grande": [16.02, 120.36],
    "Pugaro Suit": [16.03, 120.32], "Salapingao": [16.01, 120.33], "Salisay": [16.04, 120.34],
    "Tambac": [16.05, 120.36], "Tapuac": [16.02, 120.31], "Tebeng": [16.03, 120.35]
};

// ===== ALERT SYSTEM (REAL DATA)
let alerts = [
    { id: 1, loc: 'Pantal', risk: 'high', time: 'LIVE' },
    { id: 2, loc: 'Mayombo', risk: 'medium', time: 'LIVE' }
];

// ===== INIT MAP
const heroMap = L.map('hero-map').setView([16.04, 120.33], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
}).addTo(heroMap);

// ===== RENDER FLOOD ZONES
function renderFloodMarkers() {
    heroMap.eachLayer(layer => {
        if (layer instanceof L.Circle) heroMap.removeLayer(layer);
    });

    alerts.forEach(a => {
        const coords = barangayCoords[a.loc];
        if (!coords) return;

        L.circle(coords, {
            color: a.risk === 'high' ? 'red' : 'orange',
            radius: 300
        }).addTo(heroMap);
    });
}
renderFloodMarkers();

// ===== ROUTE SYSTEM (SMART)
function calculateHeroRoute() {
    const start = document.getElementById("hero-start").value;
    const end = document.getElementById("hero-end").value;

    if (!barangayCoords[start] || !barangayCoords[end]) {
        document.getElementById("hero-route-result").innerText = "Invalid location.";
        return;
    }

    const startCoords = barangayCoords[start];
    const endCoords = barangayCoords[end];

    // Remove old route
    heroMap.eachLayer(layer => {
        if (layer instanceof L.Polyline) heroMap.removeLayer(layer);
    });

    // Draw route line
    const routeLine = L.polyline([startCoords, endCoords], {
        color: "#3b82f6",
        weight: 5
    }).addTo(heroMap);

    heroMap.fitBounds(routeLine.getBounds());

    // Risk detection
    const danger = alerts.some(a => a.loc === start || a.loc === end);

    document.getElementById("hero-route-result").innerText =
        danger ? "⚠️ Flood risk detected! Rerouting recommended." : "✅ Safe route available.";
}

// ===== AUTO-FILL DROPDOWNS (optional upgrade)
function setupInputs() {
    const datalist = document.createElement("datalist");
    datalist.id = "barangay-list";

    barangays.forEach(bg => {
        const opt = document.createElement("option");
        opt.value = bg;
        datalist.appendChild(opt);
    });

    document.body.appendChild(datalist);

    document.getElementById("hero-start").setAttribute("list", "barangay-list");
    document.getElementById("hero-end").setAttribute("list", "barangay-list");
}

setupInputs();

function openReportModal() {
    document.getElementById('report-modal').style.display = 'block';
}

function closeReportModal() {
    document.getElementById('report-modal').style.display = 'none';
}

/* --- index.html --- */
function submitFloodReport() {
    const barangayName = document.getElementById('flood-location').value;
    const severity = document.getElementById('flood-severity').value;

    if (!barangayName) {
        alert("Please select a Barangay.");
        return;
    }

    const currentUser = localStorage.getItem("drift-current-user");
    const username = localStorage.getItem("drift-username");

    const name = currentUser
        ? (username || currentUser)
        : "Anonymous User";

    const email = currentUser || null;

    let floodReports = JSON.parse(localStorage.getItem('drift_flood')) || [];
    const newFlood = {
        id: Date.now(),
        name: name,
        email: email,
        location: barangayName, // Ensure this key is 'location'
        severity: severity,     // Ensure this key is 'severity'
        time: new Date().toLocaleString()
    };

    floodReports.push(newFlood);
    localStorage.setItem('drift_flood', JSON.stringify(floodReports));
    // ... rest of your map logic

    // ===== MAP (UNCHANGED)
    const coords = barangayCoords[barangayName];
    const colors = { low: "#10b981", medium: "#f59e0b", high: "#ef4444" };

    const marker = L.circleMarker(coords, {
        radius: 12,
        fillColor: colors[severity],
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(heroMap);

    marker.bindPopup(`<b>${severity.toUpperCase()} FLOOD</b><br>${barangayName}`).openPopup();

    heroMap.setView(coords, 15);

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.cssText = "position:fixed; bottom:20px; right:20px; background:var(--primary); color:white; padding:15px 25px; border-radius:10px; z-index:10000;";
    toast.innerHTML = `⚠️ Broadcasted: ${severity} flood at ${barangayName}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);

    closeReportModal();
}

function openZoom(imgSrc, description) {
    const modal = document.getElementById('zoom-modal');
    document.getElementById('zoom-img').src = imgSrc;
    document.getElementById('zoom-text').innerText = description;
    modal.style.display = 'flex';
}

function closeZoom() {
    document.getElementById('zoom-modal').style.display = 'none';
}

/* ===============================
🌌 DEEP UNIVERSE ENGINE
================================ */
function initUniverse() {
    // Determine screen size for our oversized rotating canvas
    const w = window.innerWidth * 2;
    const h = window.innerHeight * 2;

    const createStars = (count, allowColors = false) => {
        let shadows = [];
        for (let i = 0; i < count; i++) {
            let x = Math.floor(Math.random() * w);
            let y = Math.floor(Math.random() * h);

            // Subtle real star colors
            let color = '#FFFFFF';
            if (allowColors) {
                const rand = Math.random();
                if (rand > 0.8) color = '#cce0ff'; // Slight blue
                else if (rand > 0.6) color = '#ffebcc'; // Slight yellow/orange
            }

            let glow = Math.random() > 0.8 ? `, 0 0 ${Math.random() * 8 + 2}px ${color}` : '';
            shadows.push(`${x}px ${y}px ${color}${glow}`);
        }
        return shadows.join(', ');
    };

    // Generate stars
    document.getElementById('stars-small').style.boxShadow = createStars(1200, false);
    document.getElementById('stars-medium').style.boxShadow = createStars(400, true);
    document.getElementById('stars-large').style.boxShadow = createStars(100, true);

    // Generate Rare Shooting Stars
    const shootingContainer = document.getElementById('shooting-stars');
    for (let i = 0; i < 3; i++) { // Reduced to 3 so they feel special
        let star = document.createElement('div');
        star.className = 'shooting-star';
        star.style.top = `${Math.random() * 50}vh`; // Start higher up
        star.style.left = `${Math.random() * 100 + 50}vw`;

        // Randomize delays massively so they don't happen often
        star.style.animationDelay = `${Math.random() * 30 + 5}s`;
        star.style.animationDuration = `${Math.random() * 2 + 5}s`;
        shootingContainer.appendChild(star);
    }
}

document.addEventListener("DOMContentLoaded", initUniverse);
