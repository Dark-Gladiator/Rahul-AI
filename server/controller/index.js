const Tile = require("../model/tile.image");
const Room = require("../model/room.image");
const { exec } = require("child_process");
const path = require("path");
const { stderr, stdout } = require("process");
// const runRoboflowInference = require("./runModel");

const scriptPath = path.join("run_model", "run_roboflow_inference.py");
//upload tile images
exports.uploadTileImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const imagePath = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename
    }`;
  const outputImageName = req.file.filename.replace(/(\.[^.]+)$/, "_output$1");

  try {
    const image = await Tile.create({
      filename: req.file.filename,
      path: imagePath,
      collection: "",
      color: "",
      surface: "",
      colorShade: "",
      material: "",
      size: "",
      useWhat: "",
    });
    res.json({
      message: "Uploaded and processed",
      image,
      processedImage: `/results/${outputImageName}`,
    });
  } catch (err) {
    res.status(500).json({ error: "Processing or DB save failed" });
  }
};

//get all tile images
exports.getAllTileImages = async (req, res) => {
  try {
    const images = await Tile.find().sort({ uploadedAt: -1 });
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch images" });
  }
};

//get all room iamges
exports.getAllRoomImages = async (req, res) => {
  try {
    const images = await Room.find().sort({ uploadedAt: -1 });
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch images" });
  }
};

//upload room images
exports.uploadRoomImages = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const imagePath = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename
    }`;
  const outputImageName = req.file.filename.replace(/(\.[^.]+)$/, "_output$1");
  const inputImagePath = path.join("uploads", req.file.filename);
  const outputImagePath = path.join("results", outputImageName);

  //This is Room Type
  const { message } = req.body;

  console.log(message, "message")

  //Run AI Model
  try {
    const seg = await new Promise((resolve, reject) => {
      const aiCommand = `py ${scriptPath} ${inputImagePath} ${outputImagePath}`;

      exec(
        aiCommand,
        { cwd: path.resolve(__dirname, "..") }, // set working dir to backend/
        (error, stdout, stderr) => {
          if (error) {
            console.error(
              "❌ Python execution failed:",
              stderr || error.message
            );
            return reject(error);
          }
          console.log("✅ Python executed successfully:");

          resolve(stdout);
        }
      );
    });

    //Create Room
    const image = await Room.create({
      filename: req.file.filename,
      path: imagePath,
      type: message,
    });

    res.json({
      message: "Uploaded and processed",
      image,
      processedImage: `/results/${outputImageName}`,
      seg: seg,
      preImage: `/uploads/${req.file.filename}`,
    });
  } catch (err) {
    res.status(500).json({ error: "Processing or DB save failed" });
  }
};
