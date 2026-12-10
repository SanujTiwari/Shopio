import express from "express";
import {
  getAdminStats,
  getCustomers,
  getCustomerOrders,
  toggleCustomerStatus,
  updateProductStock,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/stats", getAdminStats);
router.get("/customers", getCustomers);
router.get("/customers/:id/orders", getCustomerOrders);
router.patch("/customers/:id/status", toggleCustomerStatus);
router.patch("/products/:id/stock", updateProductStock);

router.get("/categories", getAdminCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

export default router;
