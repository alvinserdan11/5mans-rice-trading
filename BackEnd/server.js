const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// ===================== MONGOOSE SCHEMAS =====================

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    profile: {
        displayName: { type: String, default: "" },
        email: { type: String, default: "" },
        phone: { type: String, default: "" },
        address: { type: String, default: "" }
    },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date, default: null },
    loginCount: { type: Number, default: 0 }
});

// Product Schema
const productSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    pricePerKilo: { type: Number, required: true },
    benefits: [
        {
            icon: { type: String, default: "" },
            text: { type: String, default: "" }
        }
    ],
    isActive: { type: Boolean, default: true }
});

// Inquiry Schema
const inquirySchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    product: { type: String, default: "" },
    status: { type: String, default: "pending" }, // pending, replied, closed
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);
const Product = mongoose.model("Product", productSchema);
const Inquiry = mongoose.model("Inquiry", inquirySchema);

// ===================== CONNECT TO MONGODB =====================

mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/rice_trading")
    .then(async () => {
        console.log("MongoDB Connected Successfully!");

        // Seed default admin if not exists
        const adminExists = await User.findOne({ username: "admin" });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash("admin123", 10);
            await User.create({
                username: "admin",
                password: hashedPassword,
                isAdmin: true,
                profile: {
                    displayName: "Administrator",
                    email: "admin@5mans.com",
                    phone: "09712345512",
                    address: "Davao City, Philippines"
                },
                createdAt: new Date(),
                lastLogin: null,
                loginCount: 0
            });
            console.log("Default admin created: username=admin, password=admin123");
        }

        // Seed default products if none exist
        const productsExist = await Product.findOne();
        if (!productsExist) {
            await Product.insertMany([
                {
                    key: "jasmine",
                    name: "Jasmine Rice",
                    image: "images/jasmine.jpg",
                    description: "Fragrant, soft, and slightly sticky when cooked. Ideal for daily meals and Asian cuisine. Known for its delicate floral aroma.",
                    pricePerKilo: 55,
                    benefits: [
                        { icon: "ðŸŒ¸", text: "Subtle Floral Aroma" },
                        { icon: "â˜ï¸", text: "Soft, Fluffy Texture" },
                        { icon: "ðŸ…", text: "Premium Quality" },
                        { icon: "ðŸš", text: "Versatile Cooking" }
                    ],
                    isActive: true
                },
                {
                    key: "black",
                    name: "Black Rice",
                    image: "images/black.jpg",
                    description: "A nutritious whole-grain rice with a rich nutty flavor, chewy texture, and a distinctive dark color.",
                    pricePerKilo: 80,
                    benefits: [
                        { icon: "ðŸŒ°", text: "Rich Nutty Flavor" },
                        { icon: "ðŸ’š", text: "Nutrient Rich" },
                        { icon: "ðŸ…", text: "Premium Quality" },
                        { icon: "ðŸ¥—", text: "Healthy Meal Option" }
                    ],
                    isActive: true
                },
                {
                    key: "grain",
                    name: "Grain Rice",
                    image: "images/grain.jpg",
                    description: "Wholesome grain rice with a natural taste and satisfying texture. Perfect for everyday family meals at an affordable price.",
                    pricePerKilo: 42,
                    benefits: [
                        { icon: "ðŸŒ¾", text: "Natural Grain" },
                        { icon: "ðŸƒ", text: "Natural Flavor" },
                        { icon: "ðŸ’°", text: "Budget Friendly" },
                        { icon: "ðŸš", text: "Everyday Cooking" }
                    ],
                    isActive: true
                },
                {
                    key: "glutinous",
                    name: "Glutinous Rice",
                    image: "images/glutinous.jpg",
                    description: "Sticky rice with a soft and chewy texture. Perfect for traditional Filipino delicacies, kakanin, and desserts.",
                    pricePerKilo: 75,
                    benefits: [
                        { icon: "ðŸ¡", text: "Perfect for Kakanin" },
                        { icon: "â˜ï¸", text: "Soft, Sticky Texture" },
                        { icon: "ðŸ…", text: "Premium Quality" },
                        { icon: "ðŸ°", text: "Dessert Favorite" }
                    ],
                    isActive: true
                },
                {
                    key: "kuhako",
                    name: "Kuhako Rice",
                    image: "images/kuhako.jpg",
                    description: "A versatile rice variety suitable for everyday meals and different cooking styles. Reliable quality for homes and businesses.",
                    pricePerKilo: 75,
                    benefits: [
                        { icon: "ðŸŒ±", text: "Quality Grains" },
                        { icon: "â˜ï¸", text: "Soft Texture" },
                        { icon: "ðŸ…", text: "Premium Quality" },
                        { icon: "ðŸš", text: "Everyday Cooking" }
                    ],
                    isActive: true
                }
            ]);
            console.log("Default products seeded.");
        }
    })
    .catch((error) => {
        console.error("MongoDB Error:", error.message);
    });

// ===================== AUTH MIDDLEWARE =====================

const authenticate = async (req, res, next) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }
    try {
        const user = await User.findOne({ username });
        if (!user) return res.status(401).json({ message: "Invalid credentials" });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });
        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

const requireAdmin = (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
    }
    next();
};

// ===================== PUBLIC ROUTES =====================

app.get("/", (req, res) => {
    res.send("5man's Rice Trading Backend is Running!");
});

// Get all active products
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find({ isActive: true });
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get single product
app.get("/api/products/:key", async (req, res) => {
    try {
        const product = await Product.findOne({ key: req.params.key });
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Submit contact/inquiry form
app.post("/api/inquiries", async (req, res) => {
    try {
        const { name, email, message, product } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ message: "Name, email, and message are required" });
        }
        const inquiry = await Inquiry.create({ name, email, message, product: product || "" });
        res.status(201).json({ message: "Inquiry submitted successfully", inquiry });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// User Signup
app.post("/api/auth/signup", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: "Username and password required" });
        }
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(409).json({ message: "Username already taken" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            username,
            password: hashedPassword,
            isAdmin: false,
            profile: { displayName: username, email: "", phone: "", address: "" }
        });
        res.status(201).json({ message: "Account created successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// User Login
app.post("/api/auth/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: "Username and password required" });
        }
        const user = await User.findOne({ username });
        if (!user) return res.status(401).json({ message: "Invalid username or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid username or password" });

        user.loginCount += 1;
        user.lastLogin = new Date();
        await user.save();

        res.json({
            message: "Login successful",
            user: {
                username: user.username,
                isAdmin: user.isAdmin,
                profile: user.profile,
                createdAt: user.createdAt,
                lastLogin: user.lastLogin,
                loginCount: user.loginCount
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update user profile
app.put("/api/users/:username/profile", async (req, res) => {
    try {
        const { profile } = req.body;
        const user = await User.findOneAndUpdate(
            { username: req.params.username },
            { profile },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "Profile updated", profile: user.profile });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===================== ADMIN ROUTES =====================

// Admin Login Check
app.post("/api/admin/login", authenticate, requireAdmin, (req, res) => {
    res.json({
        message: "Admin login successful",
        user: {
            username: req.user.username,
            isAdmin: req.user.isAdmin,
            profile: req.user.profile
        }
    });
});

// Get Dashboard Stats
app.post("/api/admin/stats", authenticate, requireAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ isAdmin: false });
        const totalProducts = await Product.countDocuments();
        const totalInquiries = await Inquiry.countDocuments();
        const pendingInquiries = await Inquiry.countDocuments({ status: "pending" });
        const recentUsers = await User.find({ isAdmin: false }).sort({ createdAt: -1 }).limit(5).select("-password");
        const recentInquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(5);

        res.json({
            totalUsers,
            totalProducts,
            totalInquiries,
            pendingInquiries,
            recentUsers,
            recentInquiries
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all users
app.post("/api/admin/users", authenticate, requireAdmin, async (req, res) => {
    try {
        const users = await User.find({ isAdmin: false }).select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all inquiries
app.post("/api/admin/inquiries", authenticate, requireAdmin, async (req, res) => {
    try {
        const inquiries = await Inquiry.find().sort({ createdAt: -1 });
        res.json(inquiries);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update inquiry status
app.put("/api/admin/inquiries/:id", authenticate, requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!inquiry) return res.status(404).json({ message: "Inquiry not found" });
        res.json({ message: "Inquiry updated", inquiry });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete inquiry
app.delete("/api/admin/inquiries/:id", authenticate, requireAdmin, async (req, res) => {
    try {
        await Inquiry.findByIdAndDelete(req.params.id);
        res.json({ message: "Inquiry deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all products (admin)
app.post("/api/admin/products", authenticate, requireAdmin, async (req, res) => {
    try {
        const products = await Product.find().sort({ key: 1 });
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create product
app.post("/api/admin/products", authenticate, requireAdmin, async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({ message: "Product created", product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update product
app.put("/api/admin/products/:key", authenticate, requireAdmin, async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate({ key: req.params.key }, req.body, { new: true });
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product updated", product });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete product
app.delete("/api/admin/products/:key", authenticate, requireAdmin, async (req, res) => {
    try {
        await Product.findOneAndDelete({ key: req.params.key });
        res.json({ message: "Product deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete user
app.delete("/api/admin/users/:username", authenticate, requireAdmin, async (req, res) => {
    try {
        await User.findOneAndDelete({ username: req.params.username });
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===================== START SERVER =====================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
