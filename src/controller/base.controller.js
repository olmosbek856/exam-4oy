import { successRes } from "../utils/success-response.js";
import { errorRes } from "../utils/error-response.js";
import { ApiError } from "../utils/ApiError.js";
import { isValidObjectId } from "mongoose";

export class BaseController {
  constructor(model, relation = null) {
    this.model = model;
    this.relation = relation;
  }

  create = async (req, res) => {
    try {
      const data = await this.model.create(req.body);
      return successRes(res, data, 201);
    } catch (error) {
      return errorRes(res, error);
    }
  };

  findAll = async (req, res) => {
    try {
      const query = {};

      for (const [key, value] of Object.entries(req.query || {})) {
        if (key.startsWith("$")) continue;
        query[key] = value;
      }

      let dbQuery = this.model.find(query);
      if (this.relation) dbQuery = dbQuery.populate(this.relation);
      const data = await dbQuery;

      return successRes(res, data);
    } catch (error) {
      return errorRes(res, error);
    }
  };

  findById = async (req, res) => {
    try {
      const id = req.params.id;
      if (!isValidObjectId(id)) throw new ApiError("Invalid ID", 400);

      let dbQuery = this.model.findById(id);
      if (this.relation) dbQuery = dbQuery.populate(this.relation);
      const data = await dbQuery;

      if (!data) throw new ApiError("Not found", 404);
      return successRes(res, data);
    } catch (error) {
      return errorRes(res, error);
    }
  };

  update = async (req, res) => {
    try {
      const id = req.params.id;
      if (!isValidObjectId(id)) throw new ApiError("Invalid ID", 400);

      if (!req.body || Object.keys(req.body).length === 0) {
        throw new ApiError("Body is empty", 400);
      }

      const data = await this.model.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      if (!data) throw new ApiError("Not found", 404);

      return successRes(res, data);
    } catch (error) {
      return errorRes(res, error);
    }
  };

  delete = async (req, res) => {
    try {
      const id = req.params.id;
      if (!isValidObjectId(id)) throw new ApiError("Invalid ID", 400);

      const data = await this.model.findByIdAndDelete(id);
      if (!data) throw new ApiError("Not found", 404);
      return successRes(res, { message: "Deleted successfully", data });
    } catch (error) {
      return errorRes(res, error);
    }
  };
}
