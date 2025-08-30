// Global variables
let selectedBooks = [];
let borrowers = [];
let availableBooks = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadBorrowers();
    loadBooks();
    updateBorrowButton();
});

// Load borrowers from database
async function loadBorrowers() {
    try {
        const response = await fetch('api/get_borrowers.php');
        const data = await response.json();
        
        if (response.ok) {
            borrowers = data;
            populateBorrowerSelect();
        } else {
            showAlert('Error loading borrowers: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error loading borrowers: ' + error.message, 'error');
    }
}

// Load available books from database
async function loadBooks() {
    try {
        const response = await fetch('api/get_books.php');
        const data = await response.json();
        
        if (response.ok) {
            availableBooks = data;
            populateBookSelect();
        } else {
            showAlert('Error loading books: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error loading books: ' + error.message, 'error');
    }
}

// Populate borrower dropdown
function populateBorrowerSelect() {
    const select = document.getElementById('borrower_select');
    select.innerHTML = '<option value="">-- Choose Borrower --</option>';
    
    borrowers.forEach(borrower => {
        const option = document.createElement('option');
        option.value = borrower.borrower_id;
        option.textContent = `${borrower.full_name} (${borrower.email})`;
        select.appendChild(option);
    });
    
    // Add event listener to enable/disable borrow button
    select.addEventListener('change', updateBorrowButton);
}

// Populate book dropdown in modal
function populateBookSelect() {
    const select = document.getElementById('book_select');
    select.innerHTML = '<option value="">-- Choose Book --</option>';
    
    availableBooks.forEach(book => {
        const option = document.createElement('option');
        option.value = book.book_id;
        option.textContent = `${book.title} by ${book.author} (${book.copies_available} available)`;
        option.dataset.author = book.author;
        option.dataset.available = book.copies_available;
        select.appendChild(option);
    });
}

// Show add book modal
function showAddBookModal() {
    document.getElementById('addBookModal').style.display = 'flex';
    document.getElementById('book_select').value = '';
    document.getElementById('book_quantity').value = 1;
}

// Close modal
function closeModal() {
    document.getElementById('addBookModal').style.display = 'none';
}

// Add book to the borrowing table
function addBookToTable() {
    const bookSelect = document.getElementById('book_select');
    const quantityInput = document.getElementById('book_quantity');
    
    const bookId = bookSelect.value;
    const quantity = parseInt(quantityInput.value);
    
    if (!bookId) {
        showAlert('Please select a book', 'error');
        return;
    }
    
    if (quantity < 1) {
        showAlert('Quantity must be at least 1', 'error');
        return;
    }
    
    // Check if book is already in the list
    const existingBook = selectedBooks.find(book => book.book_id == bookId);
    if (existingBook) {
        showAlert('This book is already in your borrowing list', 'error');
        return;
    }
    
    // Get book details
    const selectedOption = bookSelect.options[bookSelect.selectedIndex];
    const bookTitle = selectedOption.textContent.split(' by ')[0];
    const author = selectedOption.dataset.author;
    const available = parseInt(selectedOption.dataset.available);
    
    if (quantity > available) {
        showAlert(`Only ${available} copies available`, 'error');
        return;
    }
    
    // Add book to selected books array
    const book = {
        book_id: bookId,
        title: bookTitle,
        author: author,
        quantity: quantity
    };
    
    selectedBooks.push(book);
    updateBooksTable();
    updateTotalBooks();
    updateBorrowButton();
    closeModal();
    showAlert('Book added to borrowing list', 'success');
}

// Update the books table display
function updateBooksTable() {
    const tbody = document.getElementById('selectedBooksTable');
    tbody.innerHTML = '';
    
    if (selectedBooks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-table">No books selected for borrowing</td></tr>';
        return;
    }
    
    selectedBooks.forEach((book, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.quantity}</td>
            <td>${book.author}</td>
            <td>
                <button type="button" class="btn-remove" onclick="removeBook(${index})">
                    Remove
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Remove book from borrowing list
function removeBook(index) {
    selectedBooks.splice(index, 1);
    updateBooksTable();
    updateTotalBooks();
    updateBorrowButton();
    showAlert('Book removed from borrowing list', 'success');
}

// Update total books count
function updateTotalBooks() {
    const total = selectedBooks.reduce((sum, book) => sum + book.quantity, 0);
    document.getElementById('totalBooks').textContent = total;
}

// Update borrow button state
function updateBorrowButton() {
    const borrowerSelect = document.getElementById('borrower_select');
    const borrowButton = document.getElementById('borrowBooksBtn');
    
    const hasBorrower = borrowerSelect.value !== '';
    const hasBooks = selectedBooks.length > 0;
    
    borrowButton.disabled = !(hasBorrower && hasBooks);
}

// Process book borrowing
async function borrowBooks() {
    const borrowerSelect = document.getElementById('borrower_select');
    const borrowerId = borrowerSelect.value;
    
    if (!borrowerId || selectedBooks.length === 0) {
        showAlert('Please select a borrower and add books to borrow', 'error');
        return;
    }
    
    // Prepare data for API
    const borrowingData = {
        borrower_id: borrowerId,
        books: selectedBooks.map(book => ({
            book_id: book.book_id,
            quantity: book.quantity
        }))
    };
    
    try {
        // Disable button during processing
        const borrowButton = document.getElementById('borrowBooksBtn');
        borrowButton.disabled = true;
        borrowButton.textContent = 'Processing...';
        
        const response = await fetch('api/borrow_books.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(borrowingData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showAlert('Books borrowed successfully!', 'success');
            
            // Reset the form
            selectedBooks = [];
            updateBooksTable();
            updateTotalBooks();
            borrowerSelect.value = '';
            
            // Reload available books to update quantities
            await loadBooks();
        } else {
            showAlert('Error borrowing books: ' + data.error, 'error');
        }
    } catch (error) {
        showAlert('Error borrowing books: ' + error.message, 'error');
    } finally {
        // Re-enable button
        const borrowButton = document.getElementById('borrowBooksBtn');
        borrowButton.textContent = 'Borrow Books';
        updateBorrowButton();
    }
}

// Show alert messages
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertContainer.appendChild(alert);
    
    // Remove alert after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 5000);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('addBookModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Handle quantity input changes
document.addEventListener('DOMContentLoaded', function() {
    const quantityInput = document.getElementById('book_quantity');
    const bookSelect = document.getElementById('book_select');
    
    if (quantityInput && bookSelect) {
        bookSelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            if (selectedOption && selectedOption.dataset.available) {
                const maxAvailable = parseInt(selectedOption.dataset.available);
                quantityInput.max = maxAvailable;
                if (quantityInput.value > maxAvailable) {
                    quantityInput.value = maxAvailable;
                }
            }
        });
    }
});