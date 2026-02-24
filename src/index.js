const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const { initializeDatabase } = require('./config/database');
const { authRoutes, userRoutes, ticketRoutes, commentRoutes } = require('./routes');
const swaggerDocument = require('./config/swagger');

const app = express();
const PORT = process.env.PORT || 3000;

initializeDatabase();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/swagger.json', (req, res) => {
  res.json(swaggerDocument);
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/tickets', ticketRoutes);
app.use('/tickets', commentRoutes);
app.use('/comments', commentRoutes);

app.get('/', (req, res) => {
  res.json({ 
    message: 'Support Ticket Management API',
    version: '1.0.0',
    docs: '/docs'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/docs`);
});

module.exports = app;
