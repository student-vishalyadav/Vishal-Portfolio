const experienceModel = require("../models/ExperienceSchema");

const create_experience = async (req, res) => {
  try {
    const { position, duration, description } = req.body;

    if (!position || !duration || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide position, duration, and description.",
      });
    }

    const experience = await experienceModel.create({
      position,
      duration,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Experience added successfully.",
      experience,
    });
  } catch (err) {
    console.error("create_experience error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_experiences = async (req, res) => {
  try {
    const experiences = await experienceModel.find().sort("-createdAt").lean();

    return res.status(200).json({
      success: true,
      message: "Experiences retrieved successfully.",
      experiences,
    });
  } catch (err) {
    console.error("get_experiences error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_experience_by_id = async (req, res) => {
  try {
    const { id } = req.params;
    const experience = await experienceModel.findById(id).lean();

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Experience found.",
      experience,
    });
  } catch (err) {
    console.error("get_experience_by_id error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const update_experience = async (req, res) => {
  try {
    const { id } = req.params;

    const experience = await experienceModel
      .findByIdAndUpdate(id, req.body, { returnDocument: "after", runValidators: true })
      .lean();

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Experience updated successfully.",
      experience,
    });
  } catch (err) {
    console.error("update_experience error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const delete_experience = async (req, res) => {
  try {
    const { id } = req.params;
    const experience = await experienceModel.findByIdAndDelete(id).lean();

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: "Experience not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Experience deleted successfully.",
    });
  } catch (err) {
    console.error("delete_experience error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  create_experience,
  get_experiences,
  get_experience_by_id,
  update_experience,
  delete_experience,
};
