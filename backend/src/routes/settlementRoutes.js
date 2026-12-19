import { Router } from "express";
import {
  listSettlements,
  createSettlement,
  deleteSettlement,
} from "../controllers/settlementController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();

router.get("/", listSettlements);
router.post("/", createSettlement);
router.delete("/:id", validateObjectId("id"), deleteSettlement);

export default router;
