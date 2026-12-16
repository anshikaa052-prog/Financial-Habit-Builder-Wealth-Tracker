
const express = require("express");
const router = express.Router();

const {
  addAsset,
  getAssets,
  updateAsset,
  deleteAsset,
} = require("../controllers/assetController");

const { protect } = require("../middleware/authMiddleware");

router.route("/")
  .post(protect, addAsset)
  .get(protect, getAssets);

router.route("/:id")
  .put(protect, updateAsset)
  .delete(protect, deleteAsset);

module.exports = router;
