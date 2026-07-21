const skillModel = require("../models/SkillsSchema");
const mongoose = require("mongoose");

const create_skill = async (req, res) => {
  try {
    const { name, icon, category } = req.body;

    if (!name || !icon || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, icon, and category.",
      });
    }

    const skill = await skillModel.create({
      name,
      icon,
      category,
    });

    return res.status(201).json({
      success: true,
      message: "Skill added successfully.",
      skill,
    });
  } catch (err) {
    console.error("create_skill error:", err.message || err);

    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This skill already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_skills = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};

    if (category) {
      filter.category = category.toLowerCase();
    }

    const skills = await skillModel.find(filter).sort("category name").lean();

    return res.status(200).json({
      success: true,
      message: "Skills retrieved successfully.",
      skills,
    });
  } catch (err) {
    console.error("get_skills error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_skill_by_id = async (req, res) => {
  try {
    const { id } = req.params;
    const skill = await skillModel.findById(id).lean();

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill found.",
      skill,
    });
  } catch (err) {
    console.error("get_skill_by_id error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const update_skill = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid skill ID.",
      });
    }

    const skill = await skillModel
      .findByIdAndUpdate(id, req.body, { returnDocument: "after", runValidators: true })
      .lean();

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill updated successfully.",
      skill,
    });
  } catch (err) {
    console.error("update_skill error:", err.message || err);

    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This skill name is already used.",
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const delete_skill = async (req, res) => {
  try {
    const { id } = req.params;
    const skill = await skillModel.findByIdAndDelete(id).lean();

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill deleted successfully.",
    });
  } catch (err) {
    console.error("delete_skill error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  create_skill,
  get_skills,
  get_skill_by_id,
  update_skill,
  delete_skill,
};
