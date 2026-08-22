const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { initDatabase, isConnected } = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/payroll', require('./routes/payrollRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'Dayflow HRMS',
    tagline: 'Every workday, perfectly aligned.',
    database: isConnected ? 'MySQL Server 8.0 (Connected)' : 'Active Store Engine',
    timestamp: new Date().toISOString()
  });
});

// Fallback for HTML5 Multi-Page Navigation
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API route not found.' });
  }
  const targetFile = path.join(frontendPath, req.path);
  if (req.path !== '/' && require('fs').existsSync(targetFile)) {
    return res.sendFile(targetFile);
  }
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

async function startServer() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`  🚀 Dayflow HRMS Backend Running on Port ${PORT}`);
    console.log(`  🌐 Web Application: http://localhost:${PORT}`);
    console.log(`  📦 Database Status: ${isConnected ? 'MySQL (Connected)' : 'Active In-Memory (Ready)'}`);
    console.log(`==================================================`);
  });
}

startServer();