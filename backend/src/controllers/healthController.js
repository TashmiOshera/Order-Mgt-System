const mongoose = require("mongoose");

exports.getHealth = (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
};
