/**
 * The auth feature's **server-side** surface (D16): plain functions that reach
 * the Neon Auth server client and `@tanstack/react-start/server`. In `index.ts`
 * they would follow any page that imports a server function from the barrel
 * into the client bundle, and import protection fails the build.
 */
export { readLocaleCookie } from "./server/locale-cookie";
export { getCurrentUser, requireUser } from "./server/require-user";
export { ensureProfile } from "./services/profile-service";
