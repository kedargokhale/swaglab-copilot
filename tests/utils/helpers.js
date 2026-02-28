/**
 * Utility helper functions for tests
 */

/**
 * Wait for a specified duration in milliseconds
 * @param {number} ms - Duration in milliseconds
 * @returns {Promise<void>}
 */
async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generate a random string
 * @param {number} length - Length of the string
 * @returns {string}
 */
function generateRandomString(length = 10) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

/**
 * Get current date in format YYYY-MM-DD
 * @returns {string}
 */
function getCurrentDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

module.exports = {
  wait,
  generateRandomString,
  getCurrentDate,
};
