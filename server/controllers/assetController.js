
const Asset = require("../models/Asset");

// Add a new asset
const addAsset = async (req, res) => {
  try {
    const {
      name,
      type,
      purchaseValue,
      currentValue,
      purchaseDate,
      notes,
    } = req.body;

    if (!name || !type || currentValue === undefined || Number(currentValue) < 0) {
      return res.status(400).json({
        success: false,
        message: "Name, type and a valid current value are required.",
      });
    }

    const asset = await Asset.create({
      user: req.user._id,
      name,
      type,
      purchaseValue: Number(purchaseValue || 0),
      currentValue: Number(currentValue),
      purchaseDate: purchaseDate || Date.now(),
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Asset added successfully.",
      asset,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all assets
const getAssets = async (req, res) => {
  try {
    const assets = await Asset.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    const totalAssets = assets.reduce(
      (total, asset) => total + asset.currentValue,
      0
    );

    res.status(200).json({
      success: true,
      count: assets.length,
      totalAssets,
      assets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update an asset
const updateAsset = async (req, res) => {
  try {
    const {
      name,
      type,
      purchaseValue,
      currentValue,
      purchaseDate,
      notes,
    } = req.body;

    const asset = await Asset.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found.",
      });
    }

    if (name !== undefined) asset.name = name;
    if (type !== undefined) asset.type = type;
    if (purchaseValue !== undefined) asset.purchaseValue = Number(purchaseValue);
    if (currentValue !== undefined) asset.currentValue = Number(currentValue);
    if (purchaseDate !== undefined) asset.purchaseDate = purchaseDate;
    if (notes !== undefined) asset.notes = notes;

    await asset.save();

    res.status(200).json({
      success: true,
      message: "Asset updated successfully.",
      asset,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete an asset
const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addAsset,
  getAssets,
  updateAsset,
  deleteAsset,
};
