const mongoose = require("mongoose");
const config = require("../config");

//mongoDB connect function
const dbConnect = () => {
  return mongoose
    .connect(config.mongoURI)
    .then(() => console.log("Database is connected"))
    .catch((err) => console.error(err));
};

module.exports = dbConnect;
