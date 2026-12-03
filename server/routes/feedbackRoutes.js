const express = require("express");
const Feedback = require("../models/Feedback");

const router = express.Router();

// POST /api/feedback - Submit a rating & review
router.post("/", async (req, res) => {
  try {
    const { rating, comment, email, resumeId, guestId } = req.body;
    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid star rating between 1 and 5.",
      });
    }

    const cleanComment = typeof comment === "string" ? comment.trim().slice(0, 1000) : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanResumeId = typeof resumeId === "string" ? resumeId.trim() : "";

    if (cleanResumeId) {
      const existing = await Feedback.findOne({
        resumeId: cleanResumeId,
        ...(cleanEmail ? { email: cleanEmail } : {}),
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "You have already submitted feedback for this resume.",
        });
      }
    }

    const feedback = await Feedback.create({
      rating: numericRating,
      comment: cleanComment,
      email: cleanEmail,
      resumeId: cleanResumeId,
      guestId: typeof guestId === "string" ? guestId.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for your feedback!",
      feedback,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted feedback for this resume.",
      });
    }
    console.error("Feedback submission error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save feedback. Please try again.",
    });
  }
});

// GET /api/feedback/stats - Get live average rating & total review count
router.get("/stats", async (req, res) => {
  try {
    const agg = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const stats = agg[0] || { averageRating: 0, totalReviews: 0 };
    return res.json({
      success: true,
      averageRating: stats.totalReviews > 0 ? Number(stats.averageRating.toFixed(1)) : 0,
      totalReviews: stats.totalReviews,
    });
  } catch (error) {
    console.error("Feedback stats error:", error);
    return res.status(500).json({
      success: false,
      averageRating: 0,
      totalReviews: 0,
    });
  }
});

module.exports = router;
