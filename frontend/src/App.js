import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <Link to="/" className="nav-brand">📚 Book Review</Link>
          
          {/* Desktop Menu */}
          <div className="desktop-menu">
            {user ? (
              <>
                <span>Welcome, {user.name}!</span>
                <Link to="/books">Books</Link>
                <Link to="/my-books">My Books</Link>
                <Link to="/add-book">Add Book</Link>
                <button onClick={logout} className="logout-btn">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/signup">Signup</Link>
              </>
            )}
            <button onClick={toggleTheme} className="theme-toggle-btn">
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button 
            onClick={() => setIsMobileMenuOpen(true)} 
            className="hamburger-btn"
            aria-label="Open menu"
          >
            ☰
          </button>
        </nav>

        {/* Mobile Menu Modal */}
        {isMobileMenuOpen && (
          <div className="mobile-menu-modal">
            <div className="mobile-menu-content">
              <button 
                onClick={() => setIsMobileMenuOpen(false)} 
                className="close-btn"
                aria-label="Close menu"
              >
                ✕
              </button>
              
              <div className="mobile-menu-links">
                {user ? (
                  <>
                    <span>Welcome, {user.name}!</span>
                    <Link to="/books" onClick={() => setIsMobileMenuOpen(false)}>Books</Link>
                    <Link to="/my-books" onClick={() => setIsMobileMenuOpen(false)}>My Books</Link>
                    <Link to="/add-book" onClick={() => setIsMobileMenuOpen(false)}>Add Book</Link>
                    <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="logout-btn">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
                    <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>Signup</Link>
                  </>
                )}
                <button 
                  onClick={() => { toggleTheme(); setIsMobileMenuOpen(false); }} 
                  className="theme-toggle-btn"
                >
                  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/books" element={<Books user={user} />} />
            <Route path="/my-books" element={<MyBooks user={user} />} />
            <Route path="/book/:id" element={<BookDetail user={user} />} />
            <Route path="/add-book" element={<AddBook user={user} />} />
            <Route path="/edit-book/:id" element={<EditBook user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

// Home Page
function Home() {
  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Book Review Platform</h1>
          <p>Discover amazing books, read reviews, and share your thoughts!</p>
          <Link to="/books" className="cta-button">Explore Books</Link>
        </div>
        <div className="hero-image">
          <img 
            src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&auto=format&fit=crop&q=60" 
            alt="Bookshelf"
            className="bookshelf-image"
          />
        </div>
      </div>

      <div className="features-section">
        <h2>Why Join Us?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <h3>📚 Discover New Books</h3>
            <p>Find hidden gems and bestsellers recommended by real readers.</p>
          </div>
          <div className="feature-card">
            <h3>⭐ Rate & Review</h3>
            <p>Share your honest opinion and help others find great reads.</p>
          </div>
          <div className="feature-card">
            <h3>👥 Join Our Community</h3>
            <p>Connect with fellow book lovers and build your reading list.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Login Page
function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/login`, {
        email,
        password
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setUser(response.data.user);
    } catch (error) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="form-container">
        <h2>Login</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

// Signup Page
function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/signup`, {
        name,
        email,
        password
      });
      alert('Account created successfully! Please login.');
      window.location.href = '/login';
    } catch (error) {
      setError('Email already exists or server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="form-container">
        <h2>Sign Up</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

// Books List Page
function Books({ user }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/books?page=${currentPage}`);
        setBooks(response.data.books);
        setTotalPages(response.data.pagination.totalPages);
      } catch (error) {
        console.error('Error fetching books:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [currentPage]);

  const filteredAndSortedBooks = [...books]
    .filter(book =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOption === 'newest') {
        return b.publishedYear - a.publishedYear;
      } else if (sortOption === 'oldest') {
        return a.publishedYear - b.publishedYear;
      } else if (sortOption === 'rating') {
        return b.averageRating - a.averageRating;
      }
      return 0;
    });

  if (loading) {
    return <div className="loading">Loading books...</div>;
  }

  return (
    <div className="page">
      <div className="books-header">
        <h2>All Books</h2>
        {user && <Link to="/add-book" className="add-book-btn">➕ Add Book</Link>}
      </div>

      <div className="search-sort-container">
        <input
          type="text"
          placeholder="Search books by title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="sort-select"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {filteredAndSortedBooks.length === 0 ? (
        <p>No books match your search.</p>
      ) : (
        <div className="books-grid">
          {filteredAndSortedBooks.map(book => (
            <div key={book._id} className="book-card">
              <img 
                src={book.coverImage} 
                alt={book.title}
                className="book-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
                }}
              />
              <h3>{book.title}</h3>
              <p className="book-author">by {book.author}</p>
              <p className="book-genre">{book.genre}</p>
              <p className="book-year">Published: {book.publishedYear}</p>
              <p className="book-rating">⭐ {book.averageRating || 'N/A'}</p>
              <Link to={`/book/${book._id}`} className="view-btn">View Details</Link>
            </div>
          ))}
        </div>
      )}

      <div className="pagination">
        <button 
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button 
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}

// My Books Page
function MyBooks({ user }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyBooks = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/books`);
        const myBooks = response.data.books.filter(book => 
          book.userId && book.userId._id === user.id
        );
        setBooks(myBooks);
      } catch (error) {
        console.error('Error fetching my books:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMyBooks();
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (loading) {
    return <div className="loading">Loading your books...</div>;
  }

  return (
    <div className="page">
      <h2>My Books</h2>
      {books.length === 0 ? (
        <p>You haven't added any books yet. <Link to="/add-book">Add your first book!</Link></p>
      ) : (
        <div className="books-grid">
          {books.map(book => (
            <div key={book._id} className="book-card">
              <img 
                src={book.coverImage} 
                alt={book.title}
                className="book-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
                }}
              />
              <h3>{book.title}</h3>
              <p className="book-author">by {book.author}</p>
              <p className="book-genre">{book.genre}</p>
              <p className="book-year">Published: {book.publishedYear}</p>
              <p className="book-rating">⭐ {book.averageRating || 'N/A'}</p>
              <Link to={`/book/${book._id}`} className="view-btn">View Details</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Rating Distribution Chart Component
function RatingChart({ distribution }) {
  const data = distribution.map((count, index) => ({
    rating: `${index + 1}★`,
    count
  }));

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <XAxis dataKey="rating" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#3498db" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Book Detail Page (WITH CHART)
function BookDetail({ user }) {
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [newReview, setNewReview] = useState({ rating: 5, reviewText: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBook = async () => {
      const bookId = window.location.pathname.split('/').pop();
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/books/${bookId}`);
        setBook(response.data.book);
        setReviews(response.data.reviews || []);
        setAverageRating(response.data.averageRating || 0);
      } catch (error) {
        console.error('Error fetching book:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, []);

  // Calculate rating distribution
  const ratingDistribution = [0, 0, 0, 0, 0];
  reviews.forEach(review => {
    if (review.rating >= 1 && review.rating <= 5) {
      ratingDistribution[review.rating - 1]++;
    }
  });

  const handleAddReview = async (e) => {
    e.preventDefault();
    const bookId = window.location.pathname.split('/').pop();
    const token = localStorage.getItem('token');
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/reviews`,
        {
          bookId,
          rating: newReview.rating,
          reviewText: newReview.reviewText
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setReviews([...reviews, response.data]);
      const newAvg = (reviews.reduce((sum, r) => sum + r.rating, 0) + response.data.rating) / (reviews.length + 1);
      setAverageRating(parseFloat(newAvg.toFixed(2)));
      setNewReview({ rating: 5, reviewText: '' });
    } catch (error) {
      setError('Failed to add review. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    const bookId = window.location.pathname.split('/').pop();
    const token = localStorage.getItem('token');
    
    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/books/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Book deleted successfully!');
      window.location.href = '/books';
    } catch (error) {
      alert('Failed to delete book.');
    }
  };

  if (loading) {
    return <div className="loading">Loading book details...</div>;
  }

  if (!book) {
    return <div className="page">Book not found.</div>;
  }

  const isOwner = user && book.userId && book.userId._id === user.id;

  return (
    <div className="page">
      <div className="book-detail">
        <img 
          src={book.coverImage} 
          alt={book.title}
          className="book-cover-detail"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
          }}
        />
        <h2>{book.title}</h2>
        <p className="book-author">by {book.author}</p>
        <p className="book-genre">{book.genre}</p>
        <p className="book-year">Published: {book.publishedYear}</p>
        <p className="book-desc-full">{book.description}</p>
        
        <div className="rating-section">
          <h3>Average Rating: {averageRating} ⭐</h3>
          <p>Reviews ({reviews.length})</p>
          
          {/* Rating Distribution Chart */}
          <div className="rating-chart">
            <h4>Rating Distribution</h4>
            <RatingChart distribution={ratingDistribution} />
          </div>
        </div>

        {user && (
          <div className="add-review-form">
            <h3>Add Your Review</h3>
            {error && <div className="error">{error}</div>}
            <form onSubmit={handleAddReview}>
              <label>
                Rating:
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({...newReview, rating: parseInt(e.target.value)})}
                >
                  {[1,2,3,4,5].map(num => (
                    <option key={num} value={num}>{num} ⭐</option>
                  ))}
                </select>
              </label>
              <textarea
                placeholder="Write your review..."
                value={newReview.reviewText}
                onChange={(e) => setNewReview({...newReview, reviewText: e.target.value})}
                required
              />
              <button type="submit">Submit Review</button>
            </form>
          </div>
        )}

        {isOwner && (
          <div className="book-actions">
            <Link to={`/edit-book/${book._id}`} className="edit-btn">Edit Book</Link>
            <button onClick={handleDelete} className="delete-btn">Delete Book</button>
          </div>
        )}

        <div className="reviews-list">
          {reviews.map(review => (
            <div key={review._id} className="review-card">
              <div className="review-header">
                <span className="reviewer-name">{review.userId?.name || 'Anonymous'}</span>
                <span className="review-rating">{review.rating} ⭐</span>
              </div>
              <p className="review-text">{review.reviewText}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Add Book Page
function AddBook({ user }) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    genre: '',
    publishedYear: '',
    coverImage: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.REACT_APP_API_URL}/api/books`, formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      alert('Book added successfully!');
      window.location.href = '/books';
    } catch (error) {
      setError('Failed to add book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="form-container">
        <h2>Add New Book</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Book Title"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Author"
            value={formData.author}
            onChange={(e) => setFormData({...formData, author: e.target.value})}
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            required
            rows="4"
          />
          <input
            type="text"
            placeholder="Genre"
            value={formData.genre}
            onChange={(e) => setFormData({...formData, genre: e.target.value})}
            required
          />
          <input
            type="number"
            placeholder="Published Year"
            value={formData.publishedYear}
            onChange={(e) => setFormData({...formData, publishedYear: e.target.value})}
            required
            min="1000"
            max={new Date().getFullYear()}
          />
          <input
            type="text"
            placeholder="Cover Image URL (optional)"
            value={formData.coverImage}
            onChange={(e) => setFormData({...formData, coverImage: e.target.value})}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Book'}
          </button>
        </form>
      </div>
    </div>
  );
}

// Edit Book Page
function EditBook({ user }) {
  const [book, setBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    genre: '',
    publishedYear: '',
    coverImage: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const bookId = window.location.pathname.split('/').pop();

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/books/${bookId}`);
        const bookData = response.data.book;
        setBook(bookData);
        setFormData({
          title: bookData.title,
          author: bookData.author,
          description: bookData.description,
          genre: bookData.genre,
          publishedYear: bookData.publishedYear,
          coverImage: bookData.coverImage
        });
      } catch (error) {
        console.error('Error fetching book:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, []);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (book && book.userId && book.userId._id !== user.id) {
    return <div className="page">You can only edit your own books.</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/api/books/${bookId}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Book updated successfully!');
      window.location.href = `/book/${bookId}`;
    } catch (error) {
      setError('Failed to update book.');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="page">
      <div className="form-container">
        <h2>Edit Book</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Book Title"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Author"
            value={formData.author}
            onChange={(e) => setFormData({...formData, author: e.target.value})}
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            required
            rows="4"
          />
          <input
            type="text"
            placeholder="Genre"
            value={formData.genre}
            onChange={(e) => setFormData({...formData, genre: e.target.value})}
            required
          />
          <input
            type="number"
            placeholder="Published Year"
            value={formData.publishedYear}
            onChange={(e) => setFormData({...formData, publishedYear: e.target.value})}
            required
            min="1000"
            max={new Date().getFullYear()}
          />
          <input
            type="text"
            placeholder="Cover Image URL (optional)"
            value={formData.coverImage}
            onChange={(e) => setFormData({...formData, coverImage: e.target.value})}
          />
          <button type="submit">Update Book</button>
        </form>
      </div>
    </div>
  );
}

// Profile Page
function Profile({ user }) {
  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="page">
      <div className="profile-container">
        <h2>My Profile</h2>
        <div className="profile-info">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
        </div>
      </div>
    </div>
  );
}

// Footer Component
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>
          © {new Date().getFullYear()} Book Review Platform • Made with ❤️
        </p>
      </div>
    </footer>
  );
}

export default App;