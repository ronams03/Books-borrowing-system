<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method not allowed', 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    sendError('Invalid JSON data');
}

$borrower_id = $input['borrower_id'] ?? null;
$books = $input['books'] ?? [];

if (!$borrower_id || empty($books)) {
    sendError('Borrower ID and books are required');
}

try {
    $pdo->beginTransaction();
    
    // Insert borrowing header
    $borrow_date = date('Y-m-d');
    $due_date = date('Y-m-d', strtotime('+30 days')); // 30 days borrowing period
    
    $stmt = $pdo->prepare("INSERT INTO tbl_book_borrowing_header (borrower_id, borrow_date, due_date, status) VALUES (?, ?, ?, 'Active')");
    $stmt->execute([$borrower_id, $borrow_date, $due_date]);
    
    $borrowing_id = $pdo->lastInsertId();
    
    // Insert borrowing details and update book quantities
    $stmt_detail = $pdo->prepare("INSERT INTO tbl_book_borrowing_detail (borrowing_id, book_id, quantity) VALUES (?, ?, ?)");
    $stmt_update = $pdo->prepare("UPDATE tbl_books SET copies_available = copies_available - ? WHERE book_id = ?");
    
    foreach ($books as $book) {
        $book_id = $book['book_id'];
        $quantity = $book['quantity'];
        
        // Check if book has enough copies
        $stmt_check = $pdo->prepare("SELECT copies_available FROM tbl_books WHERE book_id = ?");
        $stmt_check->execute([$book_id]);
        $available = $stmt_check->fetchColumn();
        
        if ($available < $quantity) {
            throw new Exception("Not enough copies available for book ID: $book_id");
        }
        
        // Insert detail
        $stmt_detail->execute([$borrowing_id, $book_id, $quantity]);
        
        // Update book quantity
        $stmt_update->execute([$quantity, $book_id]);
    }
    
    $pdo->commit();
    
    sendResponse([
        'success' => true,
        'message' => 'Books borrowed successfully',
        'borrowing_id' => $borrowing_id
    ]);
    
} catch(Exception $e) {
    $pdo->rollBack();
    sendError('Failed to borrow books: ' . $e->getMessage(), 500);
}
?>