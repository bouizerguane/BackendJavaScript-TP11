const moment = require('moment');

/**
 * Encapsule un message avec un horodatage et des métadonnées.
 * @param {string} sender - Le nom de l'expéditeur.
 * @param {string} content - Le contenu du message.
 * @param {boolean} privateMode - Si le message est privé.
 */
function packMessage(sender, content, privateMode = false) {
  return {
    sender,
    content,
    timestamp: moment().format('HH:mm'),
    privateMode
  };
}

module.exports = packMessage;
