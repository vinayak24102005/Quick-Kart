const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Review = require("../models/Review");

const REVIEW_STATUSES = ["pending", "approved", "rejected"];

const ensureObjectId = (value, label) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    const error = new Error(`Invalid ${label}`);
    error.statusCode = 400;
    throw error;
  }
};

const pickReviewFields = (body) => ({
  rating: body.rating,
  comment: body.comment,
});

const validateReviewFields = ({ rating, comment }) => {
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    const error = new Error("Rating must be an integer from 1 to 5");
    error.statusCode = 400;
    throw error;
  }

  if (typeof comment !== "string" || !comment.trim() || comment.trim().length > 2000) {
    const error = new Error("Comment is required and must be 2000 characters or fewer");
    error.statusCode = 400;
    throw error;
  }

  return { rating: numericRating, comment: comment.trim() };
};

const getProductReviews = async (req, res, next) => {
  try {
    ensureObjectId(req.params.productId, "product id");

    const productExists = await Product.exists({ _id: req.params.productId });
    if (!productExists) {
      res.status(404);
      throw new Error("Product not found");
    }

    const reviews = await Review.find({
      product: req.params.productId,
      status: "approved",
    })
      .sort({ createdAt: -1 })
      .populate("user", "name");

    const summary = reviews.reduce(
      (result, review) => {
        result.reviewCount += 1;
        result.ratingTotal += review.rating;
        return result;
      },
      { reviewCount: 0, ratingTotal: 0 }
    );

    res.status(200).json({
      reviews,
      reviewCount: summary.reviewCount,
      averageRating: summary.reviewCount
        ? Number((summary.ratingTotal / summary.reviewCount).toFixed(1))
        : 0,
    });
  } catch (error) {
    next(error);
  }
};

const canReviewProduct = async (userId, productId) => {
  const order = await Order.findOne({
    user: userId,
    status: "delivered",
    "items.product": productId,
  }).select("_id");

  return order;
};

const createProductReview = async (req, res, next) => {
  try {
    ensureObjectId(req.params.productId, "product id");
    const fields = validateReviewFields(pickReviewFields(req.body));

    const productExists = await Product.exists({ _id: req.params.productId });
    if (!productExists) {
      res.status(404);
      throw new Error("Product not found");
    }

    const order = await canReviewProduct(req.user._id, req.params.productId);
    if (!order) {
      res.status(403);
      throw new Error("You can review a product after one of your orders is delivered");
    }

    const existing = await Review.exists({
      product: req.params.productId,
      user: req.user._id,
    });
    if (existing) {
      res.status(409);
      throw new Error("You have already reviewed this product");
    }

    const review = await Review.create({
      product: req.params.productId,
      user: req.user._id,
      order: order._id,
      ...fields,
    });
    await review.populate("user", "name");

    res.status(201).json(review);
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("You have already reviewed this product"));
    }
    next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    ensureObjectId(req.params.id, "review id");
    const fields = validateReviewFields(pickReviewFields(req.body));

    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }

    review.set({ ...fields, status: "pending" });
    await review.save();
    await review.populate("user", "name");

    res.status(200).json(review);
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    ensureObjectId(req.params.id, "review id");

    const review = await Review.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }

    res.status(200).json({ message: "Review deleted" });
  } catch (error) {
    next(error);
  }
};

const getAllReviews = async (req, res, next) => {
  try {
    const filter = REVIEW_STATUSES.includes(req.query.status)
      ? { status: req.query.status }
      : {};
    const reviews = await Review.find(filter)
      .sort({ createdAt: -1 })
      .populate("product", "name image")
      .populate("user", "name email")
      .populate("order", "_id");

    res.status(200).json({ reviews });
  } catch (error) {
    next(error);
  }
};

const updateReviewStatus = async (req, res, next) => {
  try {
    ensureObjectId(req.params.id, "review id");
    if (!REVIEW_STATUSES.includes(req.body.status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${REVIEW_STATUSES.join(", ")}`);
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    )
      .populate("product", "name image")
      .populate("user", "name email")
      .populate("order", "_id");

    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }

    res.status(200).json(review);
  } catch (error) {
    next(error);
  }
};

const deleteReviewAsAdmin = async (req, res, next) => {
  try {
    ensureObjectId(req.params.id, "review id");
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }

    res.status(200).json({ message: "Review deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductReviews,
  createProductReview,
  updateReview,
  deleteReview,
  getAllReviews,
  updateReviewStatus,
  deleteReviewAsAdmin,
};
