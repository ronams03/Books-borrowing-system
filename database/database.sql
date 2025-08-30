-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS library_system;

-- Use the database
USE library_system;

CREATE TABLE tbl_books (
  book_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255),
  author VARCHAR(255),
  genre VARCHAR(100),
  published_year YEAR,
  isbn VARCHAR(20),
  copies_available INT
);

CREATE TABLE tbl_borrowers (
  borrower_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(255),
  email VARCHAR(100),
  contact_number VARCHAR(20),
  address VARCHAR(255),
  membership_date DATE
);

CREATE TABLE tbl_book_borrowing_header (
  borrowing_id INT AUTO_INCREMENT PRIMARY KEY,
  borrower_id INT,
  borrow_date DATE,
  due_date DATE,
  return_date DATE,
  status VARCHAR(50),
  FOREIGN KEY (borrower_id) REFERENCES tbl_borrowers(borrower_id)
);

CREATE TABLE tbl_book_borrowing_detail (
  detail_id INT AUTO_INCREMENT PRIMARY KEY,
  borrowing_id INT,
  book_id INT,
  quantity INT,
  FOREIGN KEY (borrowing_id) REFERENCES tbl_book_borrowing_header(borrowing_id),
  FOREIGN KEY (book_id) REFERENCES tbl_books(book_id)
);

INSERT INTO tbl_borrowers (full_name, email, contact_number, address, membership_date) VALUES
('Ana Mae Dela Cruz', 'ana.cruz@email.com', '09171234567', 'Cagayan de Oro City', '2023-06-15'),
('Mark John Reyes', 'mark.reyes@email.com', '09181234567', 'Iligan City', '2022-11-20'),
('Liza Tan', 'liza.tan@email.com', '09191234567', 'Malaybalay, Bukidnon', '2024-01-10'),
('Carlo Mendoza', 'carlo.m@email.com', '09201234567', 'Ozamiz City', '2023-03-05'),
('Sophia Mendoza', 'sophia.m@email.com', '09211234567', 'Valencia City', '2025-02-28');

INSERT INTO tbl_books (title, author, genre, published_year, isbn, copies_available) VALUES
('Design Thinking for Educators', 'IDEO Team', 'Education', 2012, '9780989205200', 3),
('PHP & MySQL Web Development', 'Luke Welling', 'Programming', 2017, '9780134706054', 5),
('Bisaya Folk Tales', 'Various', 'Folklore', 2005, '9789715421234', 2),
('JavaScript: The Good Parts', 'Douglas Crockford', 'Programming', 2008, '9780596517748', 4),
('Storytelling with Data', 'Cole Nussbaumer', 'Data Viz', 2015, '9781119002253', 1),
('The Art of SQL', 'Stephane Faroult', 'Database', 2006, '9780596008949', 3),
('Creative Confidence', 'Tom Kelley & David Kelley', 'Innovation', 2013, '9780385349369', 2),
('Learning PHP, MySQL & JavaScript', 'Robin Nixon', 'Programming', 2018, '9781491978917', 6),
('Mga Kwento ni Lola Basyang', 'Severino Reyes', 'Literature', 1949, '9789711900001', 2),
('Data Science for Business', 'Foster Provost', 'Analytics', 2013, '9781449361327', 4);

-- Sample borrowing transactions (header records)
INSERT INTO tbl_book_borrowing_header (borrower_id, borrow_date, due_date, return_date, status) VALUES
(1, '2024-01-15', '2024-02-15', NULL, 'Active'),
(2, '2024-01-20', '2024-02-20', '2024-02-10', 'Returned'),
(3, '2024-02-01', '2024-03-01', NULL, 'Active'),
(1, '2024-02-10', '2024-03-10', NULL, 'Active'),
(4, '2024-02-15', '2024-03-15', '2024-03-05', 'Returned');

-- Sample borrowing details (books borrowed in each transaction)
INSERT INTO tbl_book_borrowing_detail (borrowing_id, book_id, quantity) VALUES
-- Transaction 1: Ana Mae borrowed 3 books
(1, 1, 1), -- Design Thinking for Educators
(1, 2, 1), -- PHP & MySQL Web Development
(1, 4, 1), -- JavaScript: The Good Parts

-- Transaction 2: Mark John borrowed 2 books
(2, 3, 1), -- Bisaya Folk Tales
(2, 6, 1), -- The Art of SQL

-- Transaction 3: Liza borrowed 1 book
(3, 5, 1), -- Storytelling with Data

-- Transaction 4: Ana Mae borrowed 2 more books
(4, 7, 1), -- Creative Confidence
(4, 8, 1), -- Learning PHP, MySQL & JavaScript

-- Transaction 5: Carlo borrowed 3 books
(5, 9, 1), -- Mga Kwento ni Lola Basyang
(5, 10, 1), -- Data Science for Business
(5, 1, 1); -- Design Thinking for Educators