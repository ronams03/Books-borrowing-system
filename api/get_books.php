<?php
require_once 'config.php';

try {
    $stmt = $pdo->query("SELECT book_id, title, author, copies_available FROM tbl_books WHERE copies_available > 0 ORDER BY title");
    $books = $stmt->fetchAll();
    
    sendResponse($books);
} catch(PDOException $e) {
    sendError('Failed to fetch books: ' . $e->getMessage(), 500);
}
?>