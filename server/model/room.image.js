const mongoose = require("mongoose");

//Shema Definition
const roomSchema = new mongoose.Schema({
    filename: String,
    path: String,
    type: {
        type: String,
        enum: ["LivingRoom", "Bedroom", "Kitchen", "Bathroom", "Commercial", "Other", "GalleryRoom"],
        required: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now,
    },
}, { suppressReservedKeysWarning: true });

//Export the model
module.exports = mongoose.model("Room", roomSchema);