const projectModel = require("../models/projectSchema");

// Create a new project (simple and human-friendly)
const create_project = async (req, res) => {
  try {
    const {
      title,
      description,
      techStack,
      image,
      category,
      github = "",
      liveDemo = "",
      featured = false,
    } = req.body;

    if (!title || !description || !techStack || !image || !category) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Please provide title, description, techStack, image, and category.",
        });
    }

    const project = await projectModel.create({
      title,
      description,
      techStack,
      image,
      category,
      github,
      liveDemo,
      featured,
    });

    return res
      .status(201)
      .json({
        success: true,
        message: "Project created successfully.",
        project,
      });
  } catch (err) {
    console.error("create_project error:", err.message || err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// List projects with optional filters, search and pagination
const get_projects = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      featured,
      category,
      sort = "-createdAt",
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));

    const filter = {};
    if (featured !== undefined)
      filter.featured = featured === "true" || featured === true;
    if (category) filter.category = category.toLowerCase();
    if (search) filter.$text = { $search: search };

    const total = await projectModel.countDocuments(filter);
    const projects = await projectModel
      .find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Projects retrieved successfully.",
      meta: { total, page: pageNum, limit: limitNum },
      projects,
    });
  } catch (err) {
    console.error("get_projects error:", err.message || err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// Get a single project by id
const get_project_by_id = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await projectModel.findById(id).lean();
    if (!project)
      return res
        .status(404)
        .json({ success: false, message: "Project not found." });

    return res
      .status(200)
      .json({ success: true, message: "Project found.", project });
  } catch (err) {
    console.error("get_project_by_id error:", err.message || err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// Update a project
const update_project = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const project = await projectModel
      .findByIdAndUpdate(id, updates, { returnDocument: "after", runValidators: true })
      .lean();
    if (!project)
      return res
        .status(404)
        .json({ success: false, message: "Project not found." });

    return res
      .status(200)
      .json({
        success: true,
        message: "Project updated successfully.",
        project,
      });
  } catch (err) {
    console.error("update_project error:", err.message || err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// Delete a project
const delete_project = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await projectModel.findByIdAndDelete(id).lean();
    if (!project)
      return res
        .status(404)
        .json({ success: false, message: "Project not found." });

    return res
      .status(200)
      .json({ success: true, message: "Project deleted successfully." });
  } catch (err) {
    console.error("delete_project error:", err.message || err);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = {
  create_project,
  get_projects,
  get_project_by_id,
  update_project,
  delete_project,
};
