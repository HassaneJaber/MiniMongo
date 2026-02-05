const router = require("express").Router();
const {
  createReview,
  getReviews,
  getReviewsByPackage,
  deleteReview,
} = require("../controllers/reviewController");

router.post("/", createReview);
router.get("/", getReviews);
router.get("/package/:packageId", getReviewsByPackage);
router.delete("/:id", deleteReview);

module.exports = router;
