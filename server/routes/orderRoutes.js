import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.post("/", createOrder);
router.get("/my-orders", getUserOrders);
router.get("/all", adminOnly, getAllOrders);
router.get("/:id", getOrderById);
router.put("/:id/cancel", cancelMyOrder);
router.put("/:id", adminOnly, updateOrderStatus);

export default router;
