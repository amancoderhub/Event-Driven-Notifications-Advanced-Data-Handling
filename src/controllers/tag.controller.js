const tagService = require("../services/tag.service");

async function createTag(req, res, next) {
  try {
    const tag = await tagService.createTag(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: "Tag created successfully",
      data: tag
    });
  } catch (error) {
    next(error);
  }
}

async function listTags(req, res, next) {
  try {
    const tags = await tagService.listTags(req.user.id);
    res.json({
      success: true,
      data: tags
    });
  } catch (error) {
    next(error);
  }
}

async function updateTag(req, res, next) {
  try {
    const tag = await tagService.updateTag(req.user.id, req.params.id, req.body);
    res.json({
      success: true,
      message: "Tag updated successfully",
      data: tag
    });
  } catch (error) {
    next(error);
  }
}

async function deleteTag(req, res, next) {
  try {
    const tag = await tagService.deleteTag(req.user.id, req.params.id);
    res.json({
      success: true,
      message: "Tag deleted successfully",
      data: tag
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createTag,
  listTags,
  updateTag,
  deleteTag
};
