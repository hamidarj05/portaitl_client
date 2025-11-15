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

// Créer le fichier s'il n'existe pas
if (!file_exists($dataFile)) {
    file_put_contents($dataFile, '[]');
}

// Lire les données existantes
$clients = json_decode(file_get_contents($dataFile), true);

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

// Créer un nouveau client
$newClient = [
    'id' => !empty($clients) ? max(array_column($clients, 'id')) + 1 : 1,
    'nom' => htmlspecialchars(trim($data['nom'])),
    'prenom' => htmlspecialchars(trim($data['prenom'])),
    'email' => filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL),
    'telephone' => !empty($data['telephone']) ? htmlspecialchars(trim($data['telephone'])) : '',
    'date_creation' => date('Y-m-d H:i:s')
];

// Ajouter le nouveau client
$clients[] = $newClient;

// Sauvegarder dans le fichier
if (file_put_contents($dataFile, json_encode($clients, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false) {
    echo json_encode([
        'success' => true,
        'message' => 'Client ajouté avec succès',
        'client' => $newClient
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l\'enregistrement du client'
    ]);
}
?>
