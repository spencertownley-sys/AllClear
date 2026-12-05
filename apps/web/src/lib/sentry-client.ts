/**
 * The only parts of the Sentry browser SDK the app uses. Loaded on demand by ./monitoring.ts;
 * importing named functions (not the whole namespace) keeps the lazy chunk tree-shaken.
 */
export { captureException, captureRouterTransitionStart, init } from '@sentry/nextjs';
