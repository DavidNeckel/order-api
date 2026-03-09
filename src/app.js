const express = require("express");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const errorMiddleware = require("./middlewares/errorMiddleware");

const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/order", orderRoutes);

app.use(errorMiddleware);

module.exports = app;