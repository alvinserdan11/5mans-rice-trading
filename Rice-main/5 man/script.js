// ============================================
// 5man's Rice Trading - Frontend Script
// Connects to backend API at localhost:5000
// ============================================

const API_URL = "http://localhost:5000";
const SESSION_KEY = "rice_session";

// ----- Session Helpers -----
function getSession() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch (e) {
        return null;
    }
}

function saveSession(data) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

function isLoggedIn() {
    return getSession() !== null;
}

function isAdmin() {
    const session = getSession();
    return session && session.isAdmin;
}

// ----- Update Header Navigation -----
function updateHeader() {
    const session = getSession();
    const loginBtn = document.querySelector('header a.btn[href="login.html"]');
    if (loginBtn && session) {
        loginBtn.href = "profile.html";
        loginBtn.textContent = "ðŸ‘¤ " + (session.profile.displayName || session.username);
    }

    // Highlight active nav link
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("nav a").forEach(function (link) {
        link.classList.remove("active");
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });
}

// ============================================
// PART 1: PRODUCTS DATA
// ============================================

const products = {
    jasmine: {
        name: "Jasmine Rice",
        image: "images/jasmine.jpg",
        description: "Fragrant, soft, and slightly sticky when cooked. Ideal for daily meals and Asian cuisine. Known for its delicate floral aroma.",
        pricePerKilo: 55,
        benefits: [
            { icon: "ðŸŒ¸", text: "Subtle Floral Aroma" },
            { icon: "â˜ï¸", text: "Soft, Fluffy Texture" },
            { icon: "ðŸ…", text: "Premium Quality" },
            { icon: "ðŸš", text: "Versatile Cooking" }
        ]
    },
    black: {
        name: "Black Rice",
        image: "images/black.jpg",
        description: "A nutritious whole-grain rice with a rich nutty flavor, chewy texture, and a distinctive dark color.",
        pricePerKilo: 80,
        benefits: [
            { icon: "ðŸŒ°", text: "Rich Nutty Flavor" },
            { icon: "ðŸ’š", text: "Nutrient Rich" },
            { icon: "ðŸ…", text: "Premium Quality" },
            { icon: "ðŸ¥—", text: "Healthy Meal Option" }
        ]
    },
    grain: {
        name: "Grain Rice",
        image: "images/grain.jpg",
        description: "Wholesome grain rice with a natural taste and satisfying texture. Perfect for everyday family meals at an affordable price.",
        pricePerKilo: 42,
        benefits: [
            { icon: "ðŸŒ¾", text: "Natural Grain" },
            { icon: "ðŸƒ", text: "Natural Flavor" },
            { icon: "ðŸ’°", text: "Budget Friendly" },
            { icon: "ðŸš", text: "Everyday Cooking" }
        ]
    },
    glutinous: {
        name: "Glutinous Rice",
        image: "images/glutinous.jpg",
        description: "Sticky rice with a soft and chewy texture. Perfect for traditional Filipino delicacies, kakanin, and desserts.",
        pricePerKilo: 75,
        benefits: [
            { icon: "ðŸ¡", text: "Perfect for Kakanin" },
            { icon: "â˜ï¸", text: "Soft, Sticky Texture" },
            { icon: "ðŸ…", text: "Premium Quality" },
            { icon: "ðŸ°", text: "Dessert Favorite" }
        ]
    },
    kuhako: {
        name: "Kuhako Rice",
        image: "images/kuhako.jpg",
        description: "A versatile rice variety suitable for everyday meals and different cooking styles. Reliable quality for homes and businesses.",
        pricePerKilo: 75,
        benefits: [
            { icon: "ðŸŒ±", text: "Quality Grains" },
            { icon: "â˜ï¸", text: "Soft Texture" },
            { icon: "ðŸ…", text: "Premium Quality" },
            { icon: "ðŸš", text: "Everyday Cooking" }
        ]
    }
};

// Turn a number into a peso price, for example 1375 -> "â‚±1,375"
function formatPrice(amount) {
    return "â‚±" + amount.toLocaleString("en-PH");
}

// Fill the details panel with the chosen product
function showProduct(productKey) {
    const product = products[productKey];
    if (!product) {
        return;
    }

    document.getElementById("detail-name").textContent = product.name;
    document.getElementById("detail-image").src = product.image;
    document.getElementById("detail-image").alt = product.name;
    document.getElementById("detail-description").textContent = product.description;

    document.getElementById("detail-price-kilo").textContent = formatPrice(product.pricePerKilo);
    document.getElementById("detail-price-25").textContent = formatPrice(product.pricePerKilo * 25);
    document.getElementById("detail-price-50").textContent = formatPrice(product.pricePerKilo * 50);

    document.getElementById("detail-inquire").href = "contact.html?product=" + productKey;
    document.getElementById("detail-why").textContent = "Why Choose " + product.name + "?";

    for (let i = 0; i < 4; i++) {
        document.getElementById("benefit-icon-" + (i + 1)).textContent = product.benefits[i].icon;
        document.getElementById("benefit-text-" + (i + 1)).textContent = product.benefits[i].text;
    }

    const cards = document.querySelectorAll(".product-card");
    cards.forEach(function (card) {
        card.classList.remove("active");
        if (card.dataset.product === productKey) {
            card.classList.add("active");
        }
    });
}

function changeProduct(productKey) {
    const panel = document.getElementById("product-details");
    panel.classList.add("fade");

    setTimeout(function () {
        showProduct(productKey);
        panel.classList.remove("fade");
    }, 250);
}

// Products page setup
const productCards = document.querySelectorAll(".product-card");

if (productCards.length > 0) {
    productCards.forEach(function (card) {
        card.addEventListener("click", function () {
            changeProduct(card.dataset.product);
        });
    });

    const inquireButtons = document.querySelectorAll(".inquire-btn");
    inquireButtons.forEach(function (button) {
        button.addEventListener("click", function (event) {
            event.stopPropagation();
            const card = button.closest(".product-card");
            const key = card ? card.dataset.product : button.dataset.product;
            window.location.href = "contact.html?product=" + key;
        });
    });

    const params = new URLSearchParams(window.location.search);
    const requested = params.get("product");
    showProduct(products[requested] ? requested : "jasmine");
}

// ============================================
// PART 2: CONTACT FORM (sends to backend API)
// ============================================

const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("product");
    if (products[requested]) {
        document.getElementById("contact-message").value =
            "Hello, I would like to inquire about " + products[requested].name + ".";
    }

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const note = document.getElementById("contact-note");
        const name = document.getElementById("contact-name").value.trim();
        const email = document.getElementById("contact-email").value.trim();
        const message = document.getElementById("contact-message").value.trim();
        const product = new URLSearchParams(window.location.search).get("product") || "";

        try {
            const response = await fetch(API_URL + "/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message, product })
            });
            const data = await response.json();

            if (response.ok) {
                note.textContent = "Thank you! Your message was received. We will contact you soon.";
                note.classList.remove("error");
                contactForm.reset();
            } else {
                note.textContent = data.message || "Something went wrong.";
                note.classList.add("error");
            }
        } catch (err) {
            note.textContent = "Server error. Please try again later.";
            note.classList.add("error");
        }
    });
}

// ============================================
// PART 3: LOGIN / SIGNUP (uses backend API)
// ============================================

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

if (loginForm && signupForm) {
    if (isLoggedIn()) {
        window.location.href = "profile.html";
    }

    document.getElementById("show-signup").addEventListener("click", function (event) {
        event.preventDefault();
        loginForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
    });

    document.getElementById("show-login").addEventListener("click", function (event) {
        event.preventDefault();
        signupForm.classList.add("hidden");
        loginForm.classList.remove("hidden");
    });

    // Login
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const note = document.getElementById("login-note");
        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;

        try {
            const response = await fetch(API_URL + "/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();

            if (response.ok) {
                saveSession(data.user);
                note.classList.remove("error");
                note.textContent = "Welcome back! Opening your profile...";
                window.location.href = "profile.html";
            } else {
                note.textContent = data.message || "Wrong username or password.";
                note.classList.add("error");
            }
        } catch (err) {
            note.textContent = "Server error. Make sure the backend is running.";
            note.classList.add("error");
        }
    });

    // Signup
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const note = document.getElementById("signup-note");
        const username = document.getElementById("signup-username").value.trim();
        const password = document.getElementById("signup-password").value;
        const repeat = document.getElementById("signup-repeat").value;

        if (password !== repeat) {
            note.textContent = "Passwords do not match.";
            note.classList.add("error");
            return;
        }

        try {
            const response = await fetch(API_URL + "/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();

            if (response.ok) {
                note.textContent = "Account created! You can now log in.";
                note.classList.remove("error");
                signupForm.reset();
                signupForm.classList.add("hidden");
                loginForm.classList.remove("hidden");
            } else {
                note.textContent = data.message || "Could not create account.";
                note.classList.add("error");
            }
        } catch (err) {
            note.textContent = "Server error. Make sure the backend is running.";
            note.classList.add("error");
        }
    });
}

// ============================================
// PART 4: PROFILE PAGE
// ============================================

const profileForm = document.getElementById("profile-form");

if (profileForm) {
    const session = getSession();

    if (!session) {
        window.location.href = "login.html";
    } else {
        const shownName = session.profile.displayName || session.username;

        document.getElementById("profile-avatar").textContent = shownName.charAt(0).toUpperCase();
        document.getElementById("profile-title").textContent = shownName;
        document.getElementById("profile-username").textContent = "@" + session.username;
        document.getElementById("stat-member").textContent = session.createdAt
            ? new Date(session.createdAt).toLocaleDateString("en-PH", {
                year: "numeric", month: "short", day: "numeric"
            })
            : "â€”";
        document.getElementById("stat-last").textContent = session.lastLogin
            ? new Date(session.lastLogin).toLocaleDateString("en-PH", {
                year: "numeric", month: "short", day: "numeric",
                hour: "numeric", minute: "2-digit"
            })
            : "â€”";
        document.getElementById("stat-count").textContent = session.loginCount || 0;

        document.getElementById("profile-name").value = session.profile.displayName || "";
        document.getElementById("profile-email").value = session.profile.email || "";
        document.getElementById("profile-phone").value = session.profile.phone || "";
        document.getElementById("profile-address").value = session.profile.address || "";

        // Save profile changes
        profileForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const profile = {
                displayName: document.getElementById("profile-name").value.trim() || session.username,
                email: document.getElementById("profile-email").value.trim(),
                phone: document.getElementById("profile-phone").value.trim(),
                address: document.getElementById("profile-address").value.trim()
            };

            try {
                const response = await fetch(API_URL + "/api/users/" + session.username + "/profile", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ profile })
                });

                if (response.ok) {
                    session.profile = profile;
                    saveSession(session);
                    document.getElementById("profile-title").textContent = profile.displayName;
                    document.getElementById("profile-avatar").textContent = profile.displayName.charAt(0).toUpperCase();
                    updateHeader();
                    document.getElementById("profile-note").textContent = "Profile saved.";
                } else {
                    document.getElementById("profile-note").textContent = "Failed to save profile.";
                }
            } catch (err) {
                document.getElementById("profile-note").textContent = "Server error.";
            }
        });

        // Logout
        document.getElementById("logout-btn").addEventListener("click", function () {
            clearSession();
            window.location.href = "login.html";
        });
    }
}

// Run header update on all pages
document.addEventListener("DOMContentLoaded", updateHeader);
