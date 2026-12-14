import express from 'express';
import { fileURLToPath } from "url";
import path from 'path' 

import authRouter from "./presentation/http/routes/auth.routes.js";
import featuredRouter from "./presentation/http/routes/featured-project.routes.js";
import publicRouter from "./presentation/http/routes/public.routes.js";
import adminRouter from "./presentation/http/routes/admin.routes.js";

import appMiddlewares from './middleware/app.middlewares.js';
import { uploadsCors } from './middleware/app.middlewares.js';
import { errorHandler } from './presentation/http/middleware/error-handler.middleware.js'

import db  from './database/db.js';
import { PORT } from './config/config.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(appMiddlewares);
app.use('/uploads', uploadsCors, express.static(path.join(__dirname, '../uploads')));

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);


// app.use('/api/refresh', refreshRouter);
app.use('/api/featured', featuredRouter);
app.use('/api/public', publicRouter);

process.on('uncaughtException', (err) =>{
    console.log("Uncaught Exception:", err.message)
    process.exit(1)
});

process.on('unhandledRejection', (err) =>{
    console.log("Unhandled Promise rejection", err.message)
    process.exit(1)
});

app.get('/', (req, res) => {
    console.log('App started on port 8080')
    res.send('Node server running on port 8080');
});

app.use(errorHandler)

db().then(() =>{
    app.listen(PORT, () =>{
        console.log(`Server running on port ${PORT}`)
    });
}).catch((err) =>{
    console.log("Failed to connect to database");
    process.exit(1);
});