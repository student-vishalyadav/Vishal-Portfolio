import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { CmsError, getPublishedSite } from "../services/cms.service.js";

export const getSkills = async (req, res, next) => {
  try {
    const { content } = await getPublishedSite();
    const categories = content.skillCategories.map((category) => ({
      ...category,
      skills: content.skills.filter((skill) => skill.category === category.id),
    }));
    return successResponse(res, 200, "Published skills", categories);
  } catch (error) {
    if (error instanceof CmsError) return errorResponse(res, error.status, error.message);
    return next(error);
  }
};
