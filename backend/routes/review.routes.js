const router = require("express").Router();
const c = require("../controllers/review.controllers");
const { protect } = require("../middleware/authMiddleware");

router.get("/products/:productId/reviews", c.getProductReviews);
router.post("/products/:productId/reviews", protect, c.createProductReview);
router.put("/reviews/:id", protect, c.updateReview);
router.delete("/reviews/:id", protect, c.deleteReview);

module.exports = router;
