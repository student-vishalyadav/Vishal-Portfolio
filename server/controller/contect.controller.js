const contactModel = require("../models/ContactSchema");

const create_contact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, subject, and message.",
      });
    }

    const contact = await contactModel.create({
      name,
      email,
      subject,
      message,
    });

    return res.status(201).json({
      success: true,
      message: "Thanks for reaching out. Your message has been saved.",
      contact,
    });
  } catch (err) {
    console.error("create_contact error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_contacts = async (req, res) => {
  try {
    const { isRead } = req.query;
    const filter = {};

    if (isRead !== undefined) {
      filter.isRead = isRead === "true" || isRead === true;
    }

    const contacts = await contactModel.find(filter).sort("-createdAt").lean();

    return res.status(200).json({
      success: true,
      message: "Contact messages retrieved successfully.",
      contacts,
    });
  } catch (err) {
    console.error("get_contacts error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const get_contact_by_id = async (req, res) => {
  try {
    const { id } = req.params;
    const contact = await contactModel.findById(id).lean();

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message found.",
      contact,
    });
  } catch (err) {
    console.error("get_contact_by_id error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const update_contact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await contactModel
      .findByIdAndUpdate(id, req.body, { returnDocument: "after", runValidators: true })
      .lean();

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message updated successfully.",
      contact,
    });
  } catch (err) {
    console.error("update_contact error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const delete_contact = async (req, res) => {
  try {
    const { id } = req.params;
    const contact = await contactModel.findByIdAndDelete(id).lean();

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
    });
  } catch (err) {
    console.error("delete_contact error:", err.message || err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  create_contact,
  get_contacts,
  get_contact_by_id,
  update_contact,
  delete_contact,
};
