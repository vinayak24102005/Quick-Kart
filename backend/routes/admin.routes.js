const router = require("express").Router();
const c = require("../controllers/admin.controllers");
const reviewController = require("../controllers/review.controllers");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.use(protect, adminOnly);

router.get("/stats", c.getStats);
router.get("/orders", c.getAllOrders);
router.put("/orders/:id/status", c.updateOrderStatus);
router.get("/reviews", reviewController.getAllReviews);
router.patch("/reviews/:id/status", reviewController.updateReviewStatus);
router.delete("/reviews/:id", reviewController.deleteReviewAsAdmin);

module.exports = router;
