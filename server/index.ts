import express from 'express';
import path from 'path';

const app = express();
const PORT = 3000; // Use port 3000

// --- SERVE STATIC FRONTEND FILES ---
// This tells Express where to find the "printed" version of your React app.
const publicPath = path.resolve(import.meta.dirname, '..', 'dist/public');
app.use(express.static(publicPath));

// --- API ROUTES ---
// Your API routes would go here. Example:
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the API!' });
});

// --- FALLBACK FOR REACT ROUTER ---
// This is crucial. It ensures that if you refresh a page like /profile,
// Express sends the main index.html file, and React Router takes over.
app.get('*', (req, res) => {
  res.sendFile(path.resolve(publicPath, 'index.html'));
});

// --- START THE SERVER ---
// We explicitly tell it to listen on '0.0.0.0'.
// This makes it accessible from other devices on the network AND from the browser on the same phone.
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[express] Server running on port ${PORT}`);
});
