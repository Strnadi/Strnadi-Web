/**
 * Width from which the desktop layouts are used. Keep in sync with
 * `--breakpoint-desktop` in src/styles/main.css.
 *
 * Read from here rather than from the CSS variable: main.ts decides at startup
 * whether to keep the desktop layouts in the route tree, and Safari can run it
 * before the stylesheet applies. The variable then reads as "", the query
 * `(min-width: )` never matches, and pages render without their desktop
 * layout while the shell (which re-reads the variable later) is desktop.
 */
export const DESKTOP_BREAKPOINT = '60rem';

export const DESKTOP_MEDIA_QUERY = `(min-width: ${DESKTOP_BREAKPOINT})`;
