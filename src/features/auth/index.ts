/**
 * The auth feature's client-safe surface (D16): server *functions*, whose
 * handlers the bundler strips, and types. Plain server helpers such as
 * `requireUser` live in `./server.ts`.
 */
export { updateProfileLocaleFn } from "./server/locale-fns";
export type { AuthUser } from "./server/require-user";
export { signOut } from "./server/sign-in";
