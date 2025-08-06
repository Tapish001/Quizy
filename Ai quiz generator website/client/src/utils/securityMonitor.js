/**
 * Security monitoring utility for authentication
 * Tracks login attempts and provides security recommendations
 */

const MAX_ATTEMPTS_BEFORE_WARNING = 2;
const MAX_ATTEMPTS_BEFORE_LOCKOUT = 5;
const ATTEMPT_RESET_TIME = 15 * 60 * 1000; // 15 minutes in milliseconds

// Store login attempts in memory (in a real app, use localStorage or similar)
let loginAttempts = {
  count: 0,
  lastAttemptTime: null,
  ipAddress: null,
  emails: {},
};

/**
 * Record a failed login attempt
 * @param {string} email - The email that failed login
 * @param {string} ipAddress - Optional IP address for tracking
 * @returns {Object} Current security status
 */
export const recordFailedAttempt = (email, ipAddress = null) => {
  const currentTime = Date.now();

  // Check if we should reset the counter (time passed)
  if (
    loginAttempts.lastAttemptTime &&
    currentTime - loginAttempts.lastAttemptTime > ATTEMPT_RESET_TIME
  ) {
    resetAttempts();
  }

  // Update attempts
  loginAttempts.count += 1;
  loginAttempts.lastAttemptTime = currentTime;
  loginAttempts.ipAddress = ipAddress;

  // Track per-email attempts
  if (!loginAttempts.emails[email]) {
    loginAttempts.emails[email] = 0;
  }
  loginAttempts.emails[email] += 1;

  return getSecurityStatus();
};

/**
 * Record a successful login
 * @param {string} email - The email that succeeded login
 */
export const recordSuccessfulLogin = (email) => {
  // On successful login, reset attempts
  resetAttempts();
};

/**
 * Reset all login attempt trackers
 */
export const resetAttempts = () => {
  loginAttempts = {
    count: 0,
    lastAttemptTime: null,
    ipAddress: null,
    emails: {},
  };
};

/**
 * Get current security status
 * @returns {Object} Security status with warnings and recommendations
 */
export const getSecurityStatus = () => {
  const status = {
    totalAttempts: loginAttempts.count,
    lastAttemptTime: loginAttempts.lastAttemptTime,
    isWarning: loginAttempts.count >= MAX_ATTEMPTS_BEFORE_WARNING,
    isLockout: loginAttempts.count >= MAX_ATTEMPTS_BEFORE_LOCKOUT,
    remainingAttempts: MAX_ATTEMPTS_BEFORE_LOCKOUT - loginAttempts.count,
    message: "",
  };

  // Set appropriate message based on status
  if (status.isLockout) {
    status.message = "Too many failed login attempts. Please try again later.";
  } else if (status.isWarning) {
    status.message = `Warning: ${status.totalAttempts} failed login attempts detected. ${status.remainingAttempts} attempts remaining before temporary lockout.`;
  }

  return status;
};

/**
 * Check if an email has been attempted too many times
 * @param {string} email - Email to check
 * @returns {boolean} True if the email has been attempted too many times
 */
export const isEmailSuspicious = (email) => {
  return loginAttempts.emails[email] >= MAX_ATTEMPTS_BEFORE_WARNING;
};

export default {
  recordFailedAttempt,
  recordSuccessfulLogin,
  resetAttempts,
  getSecurityStatus,
  isEmailSuspicious,
};
