import { WebSocketServer } from 'ws';
import fs from 'fs';
import path from 'path';
import http from 'http';

// Create WebSocket server
const wss = new WebSocketServer({
  port: 3001,
  host: '0.0.0.0'
});

// Store connected clients
const clients = new Set();

// Message storage file
const MESSAGES_FILE = path.join(new URL('.', import.meta.url).pathname, 'messages.json');

// Log server address
wss.on('listening', () => {
  const address = wss.address();
  console.log(`WebSocket server is running on ws://${address.address}:${address.port}`);
});

// Add more detailed logging for connections
wss.on('connection', (ws, req) => {
  console.log(`New client connected from ${req.socket.remoteAddress}:${req.socket.remotePort}`);
  clients.add(ws);

  // Send message history to new client
  messages.forEach((msg) => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  });

  // Handle messages from client
  ws.on('message', (message) => {
    try {
      // Parse message
      const parsedMessage = JSON.parse(message);
      console.log('Received message:', parsedMessage);

      // Add message to storage
      messages.push(parsedMessage);
      saveMessages();

      // Broadcast message to all clients
      clients.forEach((client) => {
        if (client.readyState === client.OPEN) {
          client.send(JSON.stringify(parsedMessage));
        }
      });
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  // Handle client disconnection
  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });

  // Handle errors
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Handle server errors
wss.on('error', (error) => {
  console.error('WebSocketServer error:', error);
});

// Create HTTP server for test page
const httpServer = http.createServer((req, res) => {
  console.log(`HTTP request received: ${req.method} ${req.url}`);
  
  if (req.url === '/test' || req.url === '/test.html') {
    // Fix Windows path issue by removing the leading slash and handling drive letter correctly
    const modulePath = new URL('.', import.meta.url).pathname;
    // On Windows, pathname starts with '/' and includes drive letter like '/D:/path', so we need to remove the leading '/' and ensure proper backslashes
    const fixedModulePath = process.platform === 'win32' ? modulePath.slice(1).replace(/\//g, '\\') : modulePath;
    const filePath = path.join(fixedModulePath, 'test.html');
    
    console.log(`Attempting to read file: ${filePath}`);
    
    fs.readFile(filePath, 'utf8', (err, content) => {
      if (err) {
        console.error('Error reading test.html:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
        console.log('Test page served successfully');
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Start HTTP server on port 3002
httpServer.listen(3002, '0.0.0.0', () => {
  console.log('HTTP server is running on http://0.0.0.0:3002');
  console.log('Test page available at http://localhost:3002/test');
});

// Handle server shutdown
process.on('SIGINT', () => {
  console.log('Shutting down server...');
  wss.close(() => {
    console.log('WebSocket server closed');
    httpServer.close(() => {
      console.log('HTTP server closed');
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
    console.log(`Loaded ${messages.length} messages from storage`);
  }
} catch (error) {
  console.error('Error loading messages:', error);
  messages = [];
}

// Save messages to file
const saveMessages = () => {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving messages:', error);
  }
};
