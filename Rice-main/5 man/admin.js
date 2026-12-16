// Admin Dashboard JavaScript
const API_URL = "http://localhost:5000";
const ADMIN_SESSION_KEY = "rice_admin_session";

// Check if admin is logged in
function getAdminSession() {
    try {
        return JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY));
    } catch (e) {
        return null;
    }
}

function saveAdminSession(data) {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(data));
}

function clearAdminSession() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
}

// Show/hide screens
function showDashboard() {
    document.getElementById("admin-login-screen").style.display = "none";
    document.getElementById("admin-dashboard").style.display = "block";
    loadDashboardData();
}

function showLogin() {
    document.getElementById("admin-login-screen").style.display = "block";
    document.getElementById("admin-dashboard").style.display = "none";
}

// Admin Login
const adminLoginForm = document.getElementById("admin-login-form");
if (adminLoginForm) {
    const session = getAdminSession();
    if (session && session.isAdmin) {
        showDashboard();
    }

    adminLoginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const note = document.getElementById("admin-login-note");
        const username = document.getElementById("admin-username").value.trim();
        const password = document.getElementById("admin-password").value;

        try {
            const response = await fetch(API_URL + "/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();

            if (response.ok) {
                saveAdminSession({ username: data.user.username, isAdmin: true });
                note.textContent = "Login successful!";
                note.classList.remove("error");
                showDashboard();
            } else {
                note.textContent = data.message || "Invalid credentials";
                note.classList.add("error");
            }
        } catch (err) {
            note.textContent = "Server error. Make sure backend is running.";
            note.classList.add("error");
        }
    });
}

// Admin Logout
const adminLogoutBtn = document.getElementById("admin-logout-btn");
if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("click", function () {
        clearAdminSession();
        showLogin();
    });
}

// Tab switching
const tabLinks = document.querySelectorAll(".admin-sidebar a");
tabLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        const tab = link.dataset.tab;

        tabLinks.forEach(function (l) { l.classList.remove("active"); });
        link.classList.add("active");

        document.querySelectorAll(".tab-content").forEach(function (content) {
            content.classList.remove("active");
        });
        document.getElementById("tab-" + tab).classList.add("active");

        if (tab === "inquiries") loadInquiries();
        if (tab === "products") loadAdminProducts();
        if (tab === "users") loadUsers();
    });
});

// Load Dashboard Stats
async function loadDashboardData() {
    const session = getAdminSession();
    if (!session) return;

    try {
        const response = await fetch(API_URL + "/api/admin/stats", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        const data = await response.json();

        if (response.ok) {
            document.getElementById("stat-users").textContent = data.totalUsers;
            document.getElementById("stat-products").textContent = data.totalProducts;
            document.getElementById("stat-inquiries").textContent = data.totalInquiries;
            document.getElementById("stat-pending").textContent = data.pendingInquiries;

            // Recent users
            const usersBody = document.getElementById("recent-users-body");
            usersBody.innerHTML = "";
            data.recentUsers.forEach(function (user) {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${user.username}</td>
                    <td>${user.profile.displayName || "—"}</td>
                    <td>${user.profile.email || "—"}</td>
                    <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                `;
                usersBody.appendChild(row);
            });

            // Recent inquiries
            const inquiriesBody = document.getElementById("recent-inquiries-body");
            inquiriesBody.innerHTML = "";
            data.recentInquiries.forEach(function (inq) {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${inq.name}</td>
                    <td>${inq.email}</td>
                    <td>${inq.product || "General"}</td>
                    <td><span class="badge badge-${inq.status}">${inq.status}</span></td>
                    <td>${new Date(inq.createdAt).toLocaleDateString()}</td>
                `;
                inquiriesBody.appendChild(row);
            });
        }
    } catch (err) {
        console.error("Dashboard load error:", err);
    }
}

// Load all inquiries
async function loadInquiries() {
    const session = getAdminSession();
    if (!session) return;

    try {
        const response = await fetch(API_URL + "/api/admin/inquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        const inquiries = await response.json();

        const tbody = document.getElementById("all-inquiries-body");
        tbody.innerHTML = "";

        if (inquiries.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No inquiries yet</td></tr>';
            return;
        }

        inquiries.forEach(function (inq) {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${inq.name}</td>
                <td>${inq.email}</td>
                <td>${inq.message.substring(0, 50)}${inq.message.length > 50 ? "..." : ""}</td>
                <td>${inq.product || "General"}</td>
                <td><span class="badge badge-${inq.status}">${inq.status}</span></td>
                <td>${new Date(inq.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-sm" onclick="updateInquiryStatus('${inq._id}', 'replied')">Mark Replied</button>
                    <button class="btn btn-sm" onclick="updateInquiryStatus('${inq._id}', 'closed')">Close</button>
                    <button class="btn-danger-sm" onclick="deleteInquiry('${inq._id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error("Inquiries load error:", err);
    }
}

// Update inquiry status
async function updateInquiryStatus(id, status) {
    const session = getAdminSession();
    if (!session) return;

    try {
        await fetch(API_URL + "/api/admin/inquiries/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123", status })
        });
        loadInquiries();
        loadDashboardData();
    } catch (err) {
        console.error("Update error:", err);
    }
}

// Delete inquiry
async function deleteInquiry(id) {
    if (!confirm("Are you sure you want to delete this inquiry?")) return;
    const session = getAdminSession();
    if (!session) return;

    try {
        await fetch(API_URL + "/api/admin/inquiries/" + id, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        loadInquiries();
        loadDashboardData();
    } catch (err) {
        console.error("Delete error:", err);
    }
}

// Load admin products
async function loadAdminProducts() {
    const session = getAdminSession();
    if (!session) return;

    try {
        const response = await fetch(API_URL + "/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        const products = await response.json();

        const tbody = document.getElementById("admin-products-body");
        tbody.innerHTML = "";

        products.forEach(function (product) {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td><img src="${product.image}" alt="${product.name}" style="width:60px;height:50px;object-fit:cover;border-radius:6px;"></td>
                <td>${product.name}</td>
                <td>â‚±${product.pricePerKilo}</td>
                <td>${product.isActive ? "Active" : "Inactive"}</td>
                <td>
                    <button class="btn btn-sm" onclick="toggleProductStatus('${product.key}', ${!product.isActive})">${product.isActive ? "Deactivate" : "Activate"}</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error("Products load error:", err);
    }
}

// Toggle product status
async function toggleProductStatus(key, newStatus) {
    const session = getAdminSession();
    if (!session) return;

    try {
        await fetch(API_URL + "/api/admin/products/" + key, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123", isActive: newStatus })
        });
        loadAdminProducts();
    } catch (err) {
        console.error("Product update error:", err);
    }
}

// Load all users
async function loadUsers() {
    const session = getAdminSession();
    if (!session) return;

    try {
        const response = await fetch(API_URL + "/api/admin/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        const users = await response.json();

        const tbody = document.getElementById("all-users-body");
        tbody.innerHTML = "";

        users.forEach(function (user) {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${user.username}</td>
                <td>${user.profile.displayName || "—"}</td>
                <td>${user.profile.email || "—"}</td>
                <td>${user.profile.phone || "—"}</td>
                <td>${user.loginCount}</td>
                <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="btn-danger-sm" onclick="deleteUser('${user.username}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error("Users load error:", err);
    }
}

// Delete user
async function deleteUser(username) {
    if (!confirm("Are you sure you want to delete this user?")) return;
    const session = getAdminSession();
    if (!session) return;

    try {
        await fetch(API_URL + "/api/admin/users/" + username, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: session.username, password: "admin123" })
        });
        loadUsers();
        loadDashboardData();
    } catch (err) {
        console.error("Delete user error:", err);
    }
}
