const express = require('express');
const Review = require('../models/Review');
const Book = require('../models/Book');
const authenticate = require('../middleware/auth');

const router = express.Router();

// POST a new review (only logged-in users)
router.post('/', authenticate, async (req, res) => {
  try {
    const { bookId, rating, reviewText } = req.body;
    
    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    const review = new Review({
      bookId,
      userId: req.userId,
      rating,
      reviewText
    });
    
    const savedReview = await review.save();
    res.status(201).json(savedReview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE a review (only owner)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user owns this review
    if (review.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized!' });
    }
    
    await review.deleteOne();
    res.json({ message: 'Review deleted!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;