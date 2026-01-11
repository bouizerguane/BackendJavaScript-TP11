// Registre interne des participants
const activeParticipants = [];

/**
 * Enregistre un nouvel utilisateur dans un salon.
 */
function addUser(id, name, room) {
    const user = { id, name, room };
    activeParticipants.push(user);
    return user;
}

/**
 * Récupère les données d'un utilisateur par son ID de socket.
 */
function fetchUser(id) {
    return activeParticipants.find(u => u.id === id);
}

/**
 * Supprime un utilisateur du registre lors de sa déconnexion.
 */
function killUser(id) {
    const index = activeParticipants.findIndex(u => u.id === id);
    if (index !== -1) {
        return activeParticipants.splice(index, 1)[0];
    }
}

/**
 * Liste tous les utilisateurs présents dans un salon spécifique.
 */
function getRoomList(room) {
    return activeParticipants.filter(u => u.room === room);
}

module.exports = {
    addUser,
    fetchUser,
    killUser,
    getRoomList
};
