import app from '../src/app.js';

export default function handler(req, res) {
  // Remove /api prefix for backend routing
  if (req.url.startsWith('/api')) {
    req.url = req.url.replace('/api', '');
  }
  return app(req, res);
}

