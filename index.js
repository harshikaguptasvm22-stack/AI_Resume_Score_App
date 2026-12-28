
/*require("dotenv").config();
const express = require("express");
const cors = require("cors");
require("./conn.js");
const UserRoutes = require("./Routes/user.js");
const ResumeRoutes = require("./Routes/resume.js");
const app = express();
const PORT = 4000;

const path=require('path')

// Middleware
app.use(express.json());

app.use(cors({credentials: true,origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"]
}));


// Routes
app.use("/api/user", UserRoutes);
app.use("/api/resume", ResumeRoutes);

app.listen(PORT, () => {
    console.log("Backend is running on port", PORT);
});
*/

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

require("./conn.js");

const UserRoutes = require("./Routes/user.js");
const ResumeRoutes = require("./Routes/resume.js");

const app = express();
const PORT = 4000;

// Middleware
app.use(express.json());

app.use(cors({
    credentials: true,
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
    ]
}));

// API Routes
app.use("/api/user", UserRoutes);
app.use("/api/resume", ResumeRoutes);

// Serve React Frontend
const frontendPath = path.join(__dirname, "build");

app.use(express.static(frontendPath));

// React Router Fallback
app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api/")) {
        return next();
    }

    res.sendFile(path.join(frontendPath, "index.html"));
});

// Start Server
app.listen(PORT, () => {
    console.log("Backend is running on port", PORT);
});
