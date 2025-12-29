import { httpRouter } from "convex/server";
import { auth } from "./auth";

/**
 * HTTP Router for Convex
 * Handles authentication endpoints
 */
const http = httpRouter();

// Authentication routes
auth.addHttpRoutes(http);

export default http;
