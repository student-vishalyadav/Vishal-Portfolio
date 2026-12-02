import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { CmsError, getPublishedSite } from "../services/cms.service.js";

export const getProjects = async (req, res, next) => {
  try {
    const { content } = await getPublishedSite();
    return successResponse(res, 200, "Published projects", content.projects.map((project) => ({
      ...project, githubUrl: project.repositoryUrl || "",
    })));
  } catch (error) {
    if (error instanceof CmsError) return errorResponse(res, error.status, error.message);
    return next(error);
  }
};
