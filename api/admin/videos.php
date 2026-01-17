<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../../config/database.php';

// Check auth
if (!is_logged_in() || !is_admin()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$db = Database::getInstance()->getConnection();
$uploadDir = '../../uploads/videos/';

// Create upload directory if not exists
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// Handle GET: List videos
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $stmt = $db->query("SELECT * FROM about_videos ORDER BY created_at DESC");
        $videos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'videos' => $videos]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
    }
    exit;
}

// Handle POST: Upload video
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Increase limits for this request specifically (if server allows)
    ini_set('upload_max_filesize', '100M');
    ini_set('post_max_size', '100M');
    ini_set('max_execution_time', '300');

    if (!isset($_FILES['video']) || $_FILES['video']['error'] !== UPLOAD_ERR_OK) {
        $errorCode = $_FILES['video']['error'] ?? 'Unknown';
        $errorMessage = 'Upload failed';
        
        switch ($errorCode) {
            case UPLOAD_ERR_INI_SIZE:
                $errorMessage = 'The uploaded file exceeds the upload_max_filesize directive in php.ini (' . ini_get('upload_max_filesize') . ').';
                break;
            case UPLOAD_ERR_FORM_SIZE:
                $errorMessage = 'The uploaded file exceeds the MAX_FILE_SIZE directive that was specified in the HTML form.';
                break;
            case UPLOAD_ERR_PARTIAL:
                $errorMessage = 'The uploaded file was only partially uploaded.';
                break;
            case UPLOAD_ERR_NO_FILE:
                $errorMessage = 'No file was uploaded.';
                break;
            case UPLOAD_ERR_NO_TMP_DIR:
                $errorMessage = 'Missing a temporary folder.';
                break;
            case UPLOAD_ERR_CANT_WRITE:
                $errorMessage = 'Failed to write file to disk.';
                break;
            case UPLOAD_ERR_EXTENSION:
                $errorMessage = 'A PHP extension stopped the file upload.';
                break;
            default:
                $errorMessage = 'Unknown upload error. Code: ' . $errorCode;
                break;
        }

        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $errorMessage]);
        exit;
    }

    $file = $_FILES['video'];
    $title = isset($_POST['title']) && !empty(trim($_POST['title'])) 
             ? trim($_POST['title']) 
             : pathinfo($file['name'], PATHINFO_FILENAME);
             
    $allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    
    if (!in_array($file['type'], $allowedTypes)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid file type. Allowed: MP4, WebM, MOV']);
        exit;
    }

    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $filename = uniqid('vid_', true) . '.' . $extension;
    $targetPath = $uploadDir . $filename;
    
    // Relative path for frontend
    $dbPath = 'uploads/videos/' . $filename;

    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        try {
            $stmt = $db->prepare("INSERT INTO about_videos (title, video_path) VALUES (?, ?)");
            $stmt->execute([$title, $dbPath]);
            
            echo json_encode([
                'success' => true, 
                'message' => 'Video uploaded successfully',
                'video' => [
                    'id' => $db->lastInsertId(),
                    'title' => $title,
                    'video_path' => $dbPath
                ]
            ]);
        } catch (PDOException $e) {
            // Delete file if DB insert fails
            unlink($targetPath);
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to save file']);
    }
    exit;
}

// Handle DELETE: Remove video
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'ID required']);
        exit;
    }

    try {
        // Get file path first
        $stmt = $db->prepare("SELECT video_path FROM about_videos WHERE id = ?");
        $stmt->execute([$id]);
        $video = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($video) {
            // Delete from DB
            $db->prepare("DELETE FROM about_videos WHERE id = ?")->execute([$id]);
            
            // Delete file from disk
            $fullPath = '../../' . $video['video_path'];
            if (file_exists($fullPath)) {
                unlink($fullPath);
            }
            
            echo json_encode(['success' => true, 'message' => 'Video deleted']);
        } else {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Video not found']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
    }
    exit;
}
?>
