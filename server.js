const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const packMessage = require('./utils/messageUtils');
const {
    addUser,
    fetchUser,
    killUser,
    getRoomList
} = require('./utils/userRegistry');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Configuration des fichiers statiques
app.use(express.static(path.join(__dirname, 'public')));

const ADMIN_BOT = 'Système 🤖';

io.on('connection', (socket) => {
    console.log(`📡 Connexion établie: ${socket.id}`);

    // Action: Rejoindre un salon
    socket.on('joinRoom', ({ username, room }) => {
        const user = addUser(socket.id, username, room);

        socket.join(user.room);

        // Message de bienvenue personnel
        socket.emit('message', packMessage(ADMIN_BOT, `Bienvenue dans le salon ${user.room}, ${user.name} !`));

        // Notification aux autres membres du salon
        socket.broadcast
            .to(user.room)
            .emit('message', packMessage(ADMIN_BOT, `${user.name} vient de se joindre à la discussion.`));

        // Mise à jour de la liste des participants
        io.to(user.room).emit('roomData', {
            room: user.room,
            participants: getRoomList(user.room)
        });
    });

    // Action: Nouvel envoi de message
    socket.on('chatMessage', (msg) => {
        const user = fetchUser(socket.id);
        if (!user) return;

        // Gestion des messages privés via @username
        if (msg.startsWith('@')) {
            const parts = msg.substring(1).split(' ');
            const targetName = parts[0];
            const content = parts.slice(1).join(' ');

            const target = getRoomList(user.room).find(
                u => u.name.toLowerCase() === targetName.toLowerCase()
            );

            if (target) {
                // Envoi au destinataire
                io.to(target.id).emit(
                    'message',
                    packMessage(user.name, `[Privé] ${content}`, true)
                );
                // Confirmation à l'expéditeur
                socket.emit(
                    'message',
                    packMessage(user.name, `[Privé à ${target.name}] ${content}`, true)
                );
            } else {
                socket.emit(
                    'message',
                    packMessage(ADMIN_BOT, `Désolé, l'utilisateur "${targetName}" n'est pas dans ce salon.`)
                );
            }
        } else {
            // Message public standard
            io.to(user.room).emit('message', packMessage(user.name, msg));
        }
    });

    // Action: Quitter manuellement
    socket.on('leaveRoom', () => {
        handleExit(socket);
    });

    // Action: Déconnexion (fermeture onglet, etc.)
    socket.on('disconnect', () => {
        handleExit(socket);
    });
});

/**
 * Gère la sortie d'un utilisateur du salon.
 */
function handleExit(socket) {
    const user = killUser(socket.id);
    if (user) {
        io.to(user.room).emit(
            'message',
            packMessage(ADMIN_BOT, `${user.name} a quitté la discussion.`)
        );

        io.to(user.room).emit('roomData', {
            room: user.room,
            participants: getRoomList(user.room)
        });
    }
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Serveur actif sur http://localhost:${PORT}`);
});
