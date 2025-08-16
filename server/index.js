const express = require("express");
const cors = require("cors");
const path = require("path");

//Custom Modules
const config = require("./config");
const dbConnect = require("./mongodb");
const imageRoutes = require("./router");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/results", express.static(path.join(__dirname, "results")));

// DataBase Connection
dbConnect();

// Routes
app.use("/", imageRoutes);

// Server running
app.listen(config.appPort, () => console.log(`Server is running successfully`));