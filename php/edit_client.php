<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer la pré-requête OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataFile = __DIR__ . '/../data/clients.json';

// Vérifier si le fichier existe
if (!file_exists($dataFile)) {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Aucun client enregistré'
    ]);
    exit;
}

// Lire les données existantes
$clients = json_decode(file_get_contents($dataFile), true);

// Vérifier si l'ID est fourni
if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'ID du client manquant'
    ]);
    exit;
}

$clientId = (int)$_GET['id'];
$clientFound = false;

// Récupérer les données du formulaire
$data = json_decode(file_get_contents('php://input'), true);
if (empty($data)) {
    $data = $_POST; // Si les données ne sont pas en JSON
}

// Valider les données
$errors = [];

if (empty($data['nom'])) {
    $errors[] = 'Le nom est requis';
}

if (empty($data['prenom'])) {
    $errors[] = 'Le prénom est requis';
}

if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Un email valide est requis';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'errors' => $errors
    ]);
    exit;
}

// Mettre à jour le client
foreach ($clients as &$client) {
    if ($client['id'] == $clientId) {
        $client['nom'] = htmlspecialchars(trim($data['nom']));
        $client['prenom'] = htmlspecialchars(trim($data['prenom']));
        $client['email'] = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);
        $client['telephone'] = !empty($data['telephone']) ? htmlspecialchars(trim($data['telephone'])) : '';
        $client['date_modification'] = date('Y-m-d H:i:s');
        $clientFound = true;
        break;
    }
}

if (!$clientFound) {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'Client non trouvé'
    ]);
    exit;
}

// Sauvegarder les modifications
if (file_put_contents($dataFile, json_encode($clients, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false) {
    echo json_encode([
        'success' => true,
        'message' => 'Client mis à jour avec succès'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la mise à jour du client'
    ]);
}
?>
