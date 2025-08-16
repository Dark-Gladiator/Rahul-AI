const express = require("express");
const router = express.Router();

//Custom Modules
const imageController = require("../controller");
const upload = require("../middleware");

//Router Control
router.get("/tile-images", imageController.getAllTileImages);
router.get("/room-images", imageController.getAllRoomImages);

router.post("/upload-tile-image", upload.single("images"), imageController.uploadTileImage);
router.post("/upload-room-images", upload.single("images"), imageController.uploadRoomImages);

module.exports = router;