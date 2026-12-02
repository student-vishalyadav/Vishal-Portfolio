import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { CmsError, getPublishedSite } from "../services/cms.service.js";

export const getExperience = async (req, res, next) => {
  try {
    const { content } = await getPublishedSite();
    return successResponse(res, 200, "Published experience", content.experience.map((entry) => ({
      ...entry, type: entry.employmentType,
    })));
  } catch (error) {
    if (error instanceof CmsError) return errorResponse(res, error.status, error.message);
    return next(error);
  }
};
