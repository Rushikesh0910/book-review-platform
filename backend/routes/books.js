const express = require('express');
const Book = require('../models/Book');
const Review = require('../models/Review');
const authenticate = require('../middleware/auth');

const router = express.Router();

// GET all books (public) — with pagination + average rating
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    // Fetch books
    const books = await Book.find()
      .populate('userId', 'name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // For each book, calculate average rating
    const booksWithRatings = await Promise.all(
      books.map(async (book) => {
        const reviews = await Review.find({ bookId: book._id });
        let averageRating = 0;
        if (reviews.length > 0) {
          const total = reviews.reduce((sum, r) => sum + r.rating, 0);
          averageRating = parseFloat((total / reviews.length).toFixed(2));
        }
        return {
          ...book.toObject(),
          averageRating
        };
      })
    );

    const total = await Book.countDocuments();
    const totalPages = Math.ceil(total / limit);

    res.json({
      books: booksWithRatings,
      pagination: {
        currentPage: page,
        totalPages,
        totalBooks: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single book (public)
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('userId', 'name');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const reviews = await Review.find({ bookId: req.params.id }).populate('userId', 'name');
    let averageRating = 0;
    if (reviews.length > 0) {
      const total = reviews.reduce((sum, review) => sum + review.rating, 0);
      averageRating = parseFloat((total / reviews.length).toFixed(2));
    }

    res.json({
      book,
      reviews,
      averageRating
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new book (protected)
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, author, description, genre, publishedYear, coverImage } = req.body;
    const book = new Book({
      title,
      author,
      description,
      genre,
      publishedYear,
      coverImage,
      userId: req.userId
    });
    const savedBook = await book.save();
    res.status(201).json(savedBook);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update book (only owner)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check ownership
    if (book.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only edit your own books' });
    }

    Object.assign(book, req.body);
    const updatedBook = await book.save();
    res.json(updatedBook);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE book (only owner)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check ownership
    if (book.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own books' });
    }

    await book.deleteOne();
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;