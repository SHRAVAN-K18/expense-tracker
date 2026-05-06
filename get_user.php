<?php
session_start();
include "db.php";

/* 🔐 If user not logged in */
if (!isset($_SESSION['user_id'])) {
    echo "";
    exit();
}


$user_id = $_SESSION['user_id'];


$sql = "SELECT username FROM users WHERE id='$user_id'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo $user['username'];
} else {
    echo "";
}
?>