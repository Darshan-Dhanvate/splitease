import { Router } from "express";
import {
  getGroups,
  createGroup,
  addMember,
  getGroupSummary,
} from "../controllers/groupController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();

router.get("/", getGroups);
router.post("/", createGroup);
router.post("/:id/members", validateObjectId("id"), addMember);
router.get("/:id/summary", validateObjectId("id"), getGroupSummary);

export default router;
