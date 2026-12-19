import { Router } from "express";
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();

router.get("/", listExpenses);
router.post("/", createExpense);
router.patch("/:id", validateObjectId("id"), updateExpense);
router.delete("/:id", validateObjectId("id"), deleteExpense);

export default router;
