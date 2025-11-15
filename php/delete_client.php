<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: DELETE, OPTIONS');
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
$clients = json_decode(file_get_contents($dataFile), true);
$clientFound = false;

// Supprimer le client
foreach ($clients as $key => $client) {
    if ($client['id'] == $clientId) {
        unset($clients[$key]);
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

// Réindexer le tableau
$clients = array_values($clients);

// Sauvegarder les modifications
if (file_put_contents($dataFile, json_encode($clients, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false) {
    echo json_encode([
        'success' => true,
        'message' => 'Client supprimé avec succès'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la suppression du client'
    ]);
}
?>
