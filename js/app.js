document.addEventListener('DOMContentLoaded', function() {
    // Éléments du DOM
    const clientList = document.getElementById('clientList');
    const clientForm = document.getElementById('clientForm');
    const modal = document.getElementById('clientModal');
    const modalTitle = document.getElementById('modalTitle');
    const addClientBtn = document.getElementById('addClientBtn');
    const closeBtn = document.querySelector('.close');
    
    // Charger la liste des clients au chargement de la page
    loadClients();
    
    // Événements
    addClientBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', () => closeModal());
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Gestion de la soumission du formulaire
    clientForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const clientId = document.getElementById('clientId').value;
        const url = clientId ? `php/edit_client.php?id=${clientId}` : 'php/add_client.php';
        
        fetch(url, {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                closeModal();
                loadClients();
                clientForm.reset();
            } else {
                alert('Erreur: ' + (data.message || 'Une erreur est survenue'));
            }
        })
        .catch(error => {
            console.error('Erreur:', error);
            alert('Une erreur est survenue lors de la communication avec le serveur');
        });
    });
    
    // Fonction pour charger la liste des clients
    function loadClients() {
        fetch('php/clients.php')
            .then(response => response.json())
            .then(clients => {
                if (clients.length === 0) {
                    clientList.innerHTML = '<p>Aucun client enregistré pour le moment.</p>';
                    return;
                }
                
                const table = document.createElement('table');
                table.innerHTML = `
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Prénom</th>
                            <th>Email</th>
                            <th>Téléphone</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clients.map(client => `
                            <tr>
                                <td>${client.id}</td>
                                <td>${escapeHtml(client.nom)}</td>
                                <td>${escapeHtml(client.prenom)}</td>
                                <td>${escapeHtml(client.email)}</td>
                                <td>${escapeHtml(client.telephone || 'N/A')}</td>
                                <td>
                                    <button class="action-btn edit-btn" onclick="editClient(${client.id})">Modifier</button>
                                    <button class="action-btn delete-btn" onclick="deleteClient(${client.id})">Supprimer</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                `;
                
                clientList.innerHTML = '';
                clientList.appendChild(table);
            })
            .catch(error => {
                console.error('Erreur:', error);
                clientList.innerHTML = '<p>Erreur lors du chargement des clients</p>';
            });
    }
    
    // Fonction pour ouvrir la modal d'ajout/modification
    function openModal(client = null) {
        const form = document.getElementById('clientForm');
        if (client) {
            modalTitle.textContent = 'Modifier le client';
            document.getElementById('clientId').value = client.id;
            document.getElementById('nom').value = client.nom;
            document.getElementById('prenom').value = client.prenom;
            document.getElementById('email').value = client.email;
            document.getElementById('telephone').value = client.telephone || '';
        } else {
            modalTitle.textContent = 'Ajouter un client';
            form.reset();
            document.getElementById('clientId').value = '';
        }
        modal.style.display = 'block';
    }
    
    
    // Fonction pour échapper les caractères HTML
    function escapeHtml(unsafe) {
        if (unsafe === null || unsafe === undefined) return '';
        return unsafe
            .toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
    
    // Fonction pour fermer la modal
    function closeModal() {
        modal.style.display = 'none';
    }
    
    // Exposer les fonctions au scope global pour les appels depuis le HTML
    window.editClient = function(id) {
        fetch(`php/clients.php?id=${id}`)
            .then(response => response.json())
            .then(client => {
                if (client) {
                    openModal(client);
                } else {
                    alert('Client non trouvé');
                }
            })
            .catch(error => {
                console.error('Erreur:', error);
                alert('Erreur lors de la récupération des données du client');
            });
    };
    
    window.deleteClient = function(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
            fetch(`php/delete_client.php?id=${id}`, {
                method: 'DELETE'
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    loadClients();
                } else {
                    alert('Erreur: ' + (data.message || 'Impossible de supprimer le client'));
                }
            })
            .catch(error => {
                console.error('Erreur:', error);
                alert('Erreur lors de la suppression du client');
            });
        }
    };
});
