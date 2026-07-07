// Central command registry for Hans-Xmd v3
export const commands = [];

/**
 * Register a bot command.
 * @param {Object} info - { pattern, alias, desc, category, react, filename }
 * @param {Function} fn  - async (m, sock) => {}
 */
export function cmd(info, fn) {
  commands.push({ ...info, fn });
}
