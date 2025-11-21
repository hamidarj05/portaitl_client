const apiBasePath = "php";

const clientForm = document.getElementById("client-form");
const clientIdInput = document.getElementById("client-id");
const firstNameInput = document.getElementById("first-name");
const lastNameInput = document.getElementById("last-name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const submitButton = document.getElementById("submit-button");
const cancelEditButton = document.getElementById("cancel-edit-button");
const formTitle = document.getElementById("form-title");
const formError = document.getElementById("form-error");
const formSuccess = document.getElementById("form-success");

const clientsBody = document.getElementById("clients-body");
const emptyMessage = document.getElementById("empty-message");

function init() {
    clientForm.addEventListener("submit", handleSubmit);
    cancelEditButton.addEventListener("click", resetForm);
    loadClients();
}

function loadClients() {
    fetch(`${apiBasePath}/clients.php`)
        .then(handleFetchResponse)
        .then(renderClients)
        .catch(displayLoadError);
}

function handleFetchResponse(response) {
    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }
    return response.json();
}

function renderClients(clients) {
    clientsBody.innerHTML = "";

    if (!Array.isArray(clients) || clients.length === 0) {
        emptyMessage.classList.remove("hidden");
        return;
    }

    emptyMessage.classList.add("hidden");

    for (const client of clients) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${client.id}</td>
            <td>${escapeHtml(client.firstName)}</td>
            <td>${escapeHtml(client.lastName)}</td>
            <td>${escapeHtml(client.email)}</td>
            <td>${escapeHtml(client.phone || "")}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn small secondary" data-edit="${client.id}">Modifier</button>
                    <button class="btn small" data-delete="${client.id}">Supprimer</button>
                </div>
            </td>
        `;

        clientsBody.appendChild(row);
    }

    attachRowEventHandlers(clients);
}

function attachRowEventHandlers(clients) {
    const editButtons = document.querySelectorAll("[data-edit]");
    for (const button of editButtons) {
        button.addEventListener("click", () => {
            const id = Number.parseInt(button.dataset.edit, 10);
            const client = clients.find(c => c.id === id);
            if (client) startEditClient(client);
        });
    }

    const deleteButtons = document.querySelectorAll("[data-delete]");
    for (const button of deleteButtons) {
        button.addEventListener("click", () => {
            const id = Number.parseInt(button.dataset.delete, 10);
            if (Number.isNaN(id)) return;

            if (globalThis.confirm("Supprimer ce client ?")) {
                deleteClient(id);
            }
        });
    }
}

function startEditClient(client) {
    clientIdInput.value = client.id;
    firstNameInput.value = client.firstName;
    lastNameInput.value = client.lastName;
    emailInput.value = client.email;
    phoneInput.value = client.phone || "";

    formTitle.textContent = "Modifier un client";
    submitButton.textContent = "Enregistrer";
    cancelEditButton.classList.remove("hidden");
    clearMessages();
}

function resetForm() {
    clientIdInput.value = "";
    clientForm.reset();
    formTitle.textContent = "Ajouter un client";
    submitButton.textContent = "Ajouter";
    cancelEditButton.classList.add("hidden");
    clearMessages();
}

function handleSubmit(event) {
    event.preventDefault();
    clearMessages();

    const client = buildClientFromForm();
    if (!client) return;

    const isEdit = Boolean(clientIdInput.value);

    if (isEdit) {
        updateClient(client);
    } else {
        createClient(client);
    }
}

function buildClientFromForm() {
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!firstName || !lastName || !email) {
        showError("Veuillez remplir tous les champs obligatoires.");
        return null;
    }

    return {
        id: clientIdInput.value ? Number.parseInt(clientIdInput.value, 10) : null,
        firstName,
        lastName,
        email,
        phone
    };
}

function escapeHtml(text) {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
