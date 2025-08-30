<?php
require_once 'config.php';

try {
    $stmt = $pdo->query("SELECT borrower_id, full_name, email FROM tbl_borrowers ORDER BY full_name");
    $borrowers = $stmt->fetchAll();
    
    sendResponse($borrowers);
} catch(PDOException $e) {
    sendError('Failed to fetch borrowers: ' . $e->getMessage(), 500);
}
?>