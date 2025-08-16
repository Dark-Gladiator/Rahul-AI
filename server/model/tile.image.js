const mongoose = require("mongoose");

//Shema Definition
const tileSchema = new mongoose.Schema({
    filename: String,
    path: String,
    collection: String,
    color: String,
    surface: String,
    colorShade: String,
    material: String,
    size: {
        type: Array,
        required: true
    },
    useWhat: {
        type: String,
        enum: ["wall", "floor", "both"],
        required: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now,
    }
}, { suppressReservedKeysWarning: true });

//Export the model
module.exports = mongoose.model("Tile", tileSchema);