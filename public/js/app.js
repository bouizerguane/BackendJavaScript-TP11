const socket = io();

// Éléments du DOM
const authForm = document.getElementById('auth-form');
const msgForm = document.getElementById('msg-form');
const msgFeed = document.getElementById('msg-feed');
const roomLabel = document.getElementById('current-room');
const participantList = document.getElementById('participants');
const exitBtn = document.getElementById('exit-chat');

const authScreen = document.getElementById('auth-screen');
const chatScreen = document.getElementById('chat-screen');

let currentUser = '';
let currentRoom = '';

// --- Gestion de la connexion ---
authForm.addEventListener('submit', (e) => {
    e.preventDefault();

    currentUser = document.getElementById('username').value.trim();
    currentRoom = document.getElementById('room').value;

    if (!currentUser) return;

    // Transition UI
    authScreen.style.display = 'none';
    chatScreen.style.display = 'flex';
    document.body.style.alignItems = 'stretch';
    document.body.style.justifyContent = 'stretch';

    // Notification au serveur
    socket.emit('joinRoom', { username: currentUser, room: currentRoom });
});

// --- Gestion de l'envoi de message ---
msgForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const input = document.getElementById('msg-input');
    const text = input.value.trim();

    if (!text) return;

    socket.emit('chatMessage', text);

    input.value = '';
    input.focus();
});

// --- Gestion de la déconnexion ---
exitBtn.addEventListener('click', () => {
    if (confirm('Voulez-vous vraiment quitter le salon ?')) {
        socket.emit('leaveRoom');
        window.location.reload(); // Simple refresh pour réinitialiser l'état
    }
});

// --- Écouteurs Socket.IO ---

// Réception d'un message
socket.on('message', (msg) => {
    renderMessage(msg);
});

// Mise à jour de la liste des participants
socket.on('roomData', ({ room, participants }) => {
    roomLabel.innerText = room;
    updateParticipants(participants);
});

// Erreurs
socket.on('connect_error', () => {
    alert('Connexion au serveur perdue. Tentative de reconnexion...');
});

// --- Fonctions utilitaires ---

function renderMessage(msg) {
    const div = document.createElement('div');
    div.classList.add('message');

    // Styles spécifiques
    if (msg.privateMode) {
        div.classList.add('private');
    } else if (msg.sender.includes('Système')) {
        div.classList.add('system');
    }

    div.innerHTML = `
    <div class="meta">${msg.sender} <span>• ${msg.timestamp}</span></div>
    <div class="content">${msg.content}</div>
  `;

    msgFeed.appendChild(div);

    // Auto-scroll
    msgFeed.scrollTop = msgFeed.scrollHeight;
}

function updateParticipants(users) {
    participantList.innerHTML = users
        .map(u => `<li>${u.name} ${u.name === currentUser ? '(Vous)' : ''}</li>`)
        .join('');
}
