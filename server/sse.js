// Simple Server-Sent Events broadcast hub.
// Routes require() this and call broadcast() after every mutation.

const clients = new Set();

function addClient(res) {
  clients.add(res);
}

function removeClient(res) {
  clients.delete(res);
}

/** Send a named event to every connected client. */
function broadcast(resource) {
  const msg = `event: change\ndata: ${JSON.stringify({ resource })}\n\n`;
  clients.forEach(res => {
    try { res.write(msg); } catch (_) { clients.delete(res); }
  });
}

module.exports = { addClient, removeClient, broadcast };
