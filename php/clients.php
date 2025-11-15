<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$dataFile = __DIR__ . '/../data/clients.json';

// Créer le fichier s'il n'existe pas
if (!file_exists($dataFile)) {
    file_put_contents($dataFile, '[]');
    echo '[]';
    exit;
}

// Récupérer un client spécifique par ID
if (isset($_GET['id'])) {
    $clients = json_decode(file_get_contents($dataFile), true);
    $client = null;
    
    foreach ($clients as $c) {
        if ($c['id'] == $_GET['id']) {
            $client = $c;
            break;
        }
    }
    
    if ($client) {
        echo json_encode($client);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Client non trouvé']);
    }
    exit;
}

// Récupérer tous les clients
$clients = json_decode(file_get_contents($dataFile), true);

// Trier les clients par ID décroissant (les plus récents en premier)
usort($clients, function($a, $b) {
    return $b['id'] - $a['id'];
});

echo json_encode($clients);
?>
