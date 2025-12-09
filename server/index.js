import { WebSocketServer } from 'ws';
import fs from 'fs';
import path from 'path';
import http from 'http';

// Helper function to format current time for logs
function getCurrentTime() {
  return new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
}

// Create WebSocket server
const wss = new WebSocketServer({
  port: 3001,
  host: '0.0.0.0'
});

// Store connected clients with their heartbeat timers
const clients = new Map(); // Map of WebSocket instances to heartbeat timers

// Message storage file - Fix Windows path issue
const modulePath = new URL('.', import.meta.url).pathname;
// On Windows, pathname starts with '/' and includes drive letter like '/D:/path', so we need to remove the leading '/' and ensure proper backslashes
const fixedModulePath = process.platform === 'win32' ? modulePath.slice(1).replace(/\//g, '\\') : modulePath;
const MESSAGES_FILE = path.join(fixedModulePath, 'messages.json');

// Log server address
wss.on('listening', () => {
  const address = wss.address();
  console.log(`[${getCurrentTime()}] WebSocket server is running on ws://${address.address}:${address.port}`);
});

// Add more detailed logging for connections
wss.on('connection', (ws, req) => {
  const clientAddr = `${req.socket.remoteAddress}:${req.socket.remotePort}`;
  console.log(`[${getCurrentTime()}] New client connected from ${clientAddr}`);
  console.log(`[${getCurrentTime()}] Connection readyState: ${ws.readyState}`);
  console.log(`[${getCurrentTime()}] Number of messages to send: ${messages.length}`);
  
  // Add client with heartbeat timer
  clients.set(ws, {
    address: clientAddr,
    heartbeatTimer: null
  });
  
  // Set up heartbeat mechanism
  const heartbeatInterval = 30000; // 30 seconds
  
  // Send ping message
  const sendPing = () => {
    if (ws.readyState === ws.OPEN) {
      try {
        ws.ping();
        console.log(`[${getCurrentTime()}] Ping sent to ${clientAddr}`);
      } catch (error) {
        console.error(`[${getCurrentTime()}] Error sending ping to ${clientAddr}:`, error);
        // If we can't send a ping, the connection is probably dead
        clients.delete(ws);
      }
    }
  };
  
  // Set up heartbeat timer
  const heartbeatTimer = setInterval(sendPing, heartbeatInterval);
  clients.get(ws).heartbeatTimer = heartbeatTimer;
  
  // Listen for pong response
  ws.on('pong', () => {
    console.log(`[${getCurrentTime()}] Pong received from ${clientAddr}`);
  });

  // Send message history to new client with more error handling
  try {
    messages.forEach((msg) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(msg), (error) => {
          if (error) {
            console.error(`Error sending message to ${clientAddr}:`, error);
          }
        });
      } else {
        console.warn(`[${getCurrentTime()}] Client ${clientAddr} closed before message could be sent, readyState: ${ws.readyState}`);
      }
    });
    console.log(`[${getCurrentTime()}] Message history sent to ${clientAddr}`);
  } catch (error) {
    console.error(`[${getCurrentTime()}] Exception while sending message history to ${clientAddr}:`, error);
  }

  // Handle messages from client
  ws.on('message', (message) => {
    try {
      // Parse message
      const parsedMessage = JSON.parse(message);
      console.log(`[${getCurrentTime()}] Received message:`, parsedMessage);

      // Handle user connection message
      if (parsedMessage.type === 'user_connected') {
        // Store user ID with client data
        const clientData = clients.get(ws);
        clientData.userId = parsedMessage.userId;
        clients.set(ws, clientData);
        
        console.log(`[${getCurrentTime()}] User ${parsedMessage.userId} connected from ${clientAddr}`);
        
        // Send welcome message to the client
        const welcomeMessage = {
          type: 'system',
          text: `Welcome to the chat, ${parsedMessage.userId}!`,
          timestamp: new Date().toISOString()
        };
        ws.send(JSON.stringify(welcomeMessage));
      } else {
        // Regular chat message - add to storage and broadcast
        messages.push(parsedMessage);
        saveMessages();

        // Broadcast message to all clients
        clients.forEach((clientData, client) => {
          if (client.readyState === client.OPEN) {
            client.send(JSON.stringify(parsedMessage));
          }
        });
      }
    } catch (error) {
      console.error(`[${getCurrentTime()}] Error processing message:`, error);
    }
  });

  // Handle client disconnection
  ws.on('close', (code, reason) => {
    console.log(`[${getCurrentTime()}] Client disconnected from ${clientAddr}, code: ${code}, reason: ${reason}`);
    // Clear heartbeat timer
    const clientData = clients.get(ws);
    if (clientData && clientData.heartbeatTimer) {
      clearInterval(clientData.heartbeatTimer);
    }
    clients.delete(ws);
  });

  // Handle errors
  ws.on('error', (error) => {
    console.error(`[${getCurrentTime()}] WebSocket error from ${clientAddr}:`, error);
    // Clear heartbeat timer
    const clientData = clients.get(ws);
    if (clientData && clientData.heartbeatTimer) {
      clearInterval(clientData.heartbeatTimer);
    }
    clients.delete(ws);
  });
});

// Handle server errors
wss.on('error', (error) => {
  console.error(`[${getCurrentTime()}] WebSocketServer error:`, error);
});

// Create HTTP server for test page
const httpServer = http.createServer((req, res) => {
  console.log(`[${getCurrentTime()}] HTTP request received: ${req.method} ${req.url}`);
  
  if (req.url === '/test' || req.url === '/test.html') {
    // Fix Windows path issue by removing the leading slash and handling drive letter correctly
    const modulePath = new URL('.', import.meta.url).pathname;
    // On Windows, pathname starts with '/' and includes drive letter like '/D:/path', so we need to remove the leading '/' and ensure proper backslashes
    const fixedModulePath = process.platform === 'win32' ? modulePath.slice(1).replace(/\//g, '\\') : modulePath;
    const filePath = path.join(fixedModulePath, 'test.html');
    
    console.log(`[${getCurrentTime()}] Attempting to read file: ${filePath}`);
    
    fs.readFile(filePath, 'utf8', (err, content) => {
      if (err) {
        console.error(`[${getCurrentTime()}] Error reading test.html:`, err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
        console.log(`[${getCurrentTime()}] Test page served successfully`);
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Start HTTP server on port 3002
httpServer.listen(3002, '0.0.0.0', () => {
  console.log(`[${getCurrentTime()}] HTTP server is running on http://0.0.0.0:3002`);
  console.log(`[${getCurrentTime()}] Test page available at http://localhost:3002/test`);
});

// Handle server shutdown
process.on('SIGINT', () => {
  console.log(`[${getCurrentTime()}] Shutting down server...`);
  wss.close(() => {
    console.log(`[${getCurrentTime()}] WebSocket server closed`);
    httpServer.close(() => {
      console.log(`[${getCurrentTime()}] HTTP server closed`);
      process.exit(0);
    });
  });
});

// Load messages from file
let messages = [];
try {
  if (fs.existsSync(MESSAGES_FILE)) {
    const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
    messages = JSON.parse(data);
    console.log(`[${getCurrentTime()}] Loaded ${messages.length} messages from storage`);
  }
} catch (error) {
  console.error(`[${getCurrentTime()}] Error loading messages:`, error);
  messages = [];
}

// Save messages to file
const saveMessages = () => {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
  } catch (error) {
    console.error(`[${getCurrentTime()}] Error saving messages:`, error);
  }
};
