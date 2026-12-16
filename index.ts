
import express from "express";
import mongoose from "mongoose";

import type { Server } from "node:http";


// Configuration
import { PORT } from "./config/config.js";


// Database
import db from "./database/db.js";


// Routes
import authRouter from
    "./presentation/http/routes/auth.routes.js";

import adminRouter from
    "./presentation/http/routes/admin.routes.js";

import featuredRouter from
    "./presentation/http/routes/featured-project.routes.js";

import publicRouter from
    "./presentation/http/routes/public.routes.js";


// Middleware
import appMiddlewares from
    "./middleware/app.middlewares.js";

import { errorHandler } from
    "./presentation/http/middleware/error-handler.middleware.js";


const app = express();

let server: Server | undefined;
let isShuttingDown = false;


// 1. Application middleware

app.use(appMiddlewares);


// 2. API routes

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/featured", featuredRouter);
app.use("/api/public", publicRouter);


// 3. Health endpoint

app.get("/", (_req, res) => {

    const databaseConnected =
        mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected
            ? "healthy"
            : "unavailable"
    });

});


// 4. Not found handler

app.use((_req, res) => {

    res.status(404).json({
        success: false,
        error: {
            code: "ROUTE_NOT_FOUND",
            message: "The requested route does not exist."
        }
    });

});


// 5. Global error handler

app.use(errorHandler);


// 6. Graceful shutdown

async function shutdown(
    reason: string,
    exitCode = 0
): Promise<void> {

    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`Shutting down: ${reason}`);


    const forceShutdown = setTimeout(() => {

        console.error("Graceful shutdown timed out.");

        process.exit(1);

    }, 10000);

    forceShutdown.unref();


    try {

        if (server) {

            await new Promise<void>((resolve, reject) => {

                server!.close(error => {

                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();

                });

            });

        }


        await mongoose.disconnect();

        console.log("Database disconnected.");

        clearTimeout(forceShutdown);

        process.exit(exitCode);

    } catch (error) {

        console.error("Shutdown failed:", error);

        process.exit(1);

    }

}


// 7. Process lifecycle

process.once("SIGINT", () => {
    void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
});

process.on("uncaughtException", error => {

    console.error("Uncaught exception:", error);

    process.exit(1);

});

process.on("unhandledRejection", reason => {

    console.error("Unhandled rejection:", reason);

    process.exit(1);

});


// 8. Application startup

async function start(): Promise<void> {

    try {

        const port = Number(PORT);

        if (
            !Number.isInteger(port) ||
            port < 1 ||
            port > 65535
        ) {
            throw new Error("Invalid server port.");
        }


        await db();

        if (isShuttingDown) {
            await mongoose.disconnect();
            return;
        }


        server = app.listen(port, () => {

            console.log(`Server running on port ${port}`);

        });


        server.on("error", error => {

            console.error("HTTP server error:", error);

            void shutdown("HTTP server failure", 1);

        });

    } catch (error) {

        console.error("Application startup failed:", error);

        await shutdown("Startup failure", 1);

    }

}


void start();