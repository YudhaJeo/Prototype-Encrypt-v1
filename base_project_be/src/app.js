import express from 'express';
import cors from 'cors';

import userRoutes from './routes/userRoutes.js';
import relationRoutes from './routes/relationRoutes.js';

const app = express();
app.use(express.urlencoded({ extended: true }));

app.use(cors({ 
    origin: '*', 
    credentials: false 
}));

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/relations', relationRoutes);

export default app;
