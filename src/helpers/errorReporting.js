/* eslint no-console: ["error", { allow: ["log"] }] */
import { canUseDOM } from './common.js';
import { API_BASE } from './config.js';

/*
 * Circular buffer of recently dispatched redux actions (only their summaries are kept).
 */
const RECENT_ACTIONS_CAPACITY = 10;
const recentActions = new Array(RECENT_ACTIONS_CAPACITY);
let recentActionsNext = 0; // index where the next action will be written
let recentActionsCount = 0; // number of valid items in the buffer (up to capacity)

/**
 * Record an action summary into the circular buffer (the oldest one is overwritten when full).
 * Summaries must not contain action payloads (they may hold access tokens or personal data).
 * @param {Object} summary
 */
export const recordAction = summary => {
  recentActions[recentActionsNext] = summary;
  recentActionsNext = (recentActionsNext + 1) % RECENT_ACTIONS_CAPACITY;
  recentActionsCount = Math.min(recentActionsCount + 1, RECENT_ACTIONS_CAPACITY);
};

/**
 * Get recorded action summaries in chronological order (oldest first).
 * @returns {Object[]}
 */
export const getRecentActions = () => {
  const res = [];
  const start = (recentActionsNext - recentActionsCount + RECENT_ACTIONS_CAPACITY) % RECENT_ACTIONS_CAPACITY;
  for (let i = 0; i < recentActionsCount; ++i) {
    res.push(recentActions[(start + i) % RECENT_ACTIONS_CAPACITY]);
  }
  return res;
};

/*
 * The same exception may be caught by multiple mechanisms (e.g., redux middleware first,
 * then the error boundary or a window listener), it should be reported only once.
 */
const reportedErrors = new WeakSet();

const alreadyReported = error => {
  if (error === null || (typeof error !== 'object' && typeof error !== 'function')) {
    return false; // primitive values cannot be tracked
  }
  if (reportedErrors.has(error)) {
    return true;
  }
  reportedErrors.add(error);
  return false;
};

/**
 * Report an error (exception) that crashed the application (or a part of it).
 * The collected data are logged to the console and sent to the backend (fire-and-forget).
 * @param {*} error the exception that was thrown (usually an Error instance, but anything can be thrown in JS)
 * @param {Object} details additional information known to the caller
 * @param {string|null} details.userId ID of the logged-in user (if any)
 * @param {string|null} details.componentStack React component stack (from componentDidCatch info)
 * @param {string|null} details.actionType type of redux action being processed when the error occurred (if any)
 * @param {string|null} details.source identification of the mechanism that caught the error
 */
export const reportError = (error, { userId = null, componentStack = null, actionType = null, source = null } = {}) => {
  // reporting must never throw (it is called from error handlers, an exception here would crash the app)
  try {
    if (alreadyReported(error)) {
      return;
    }

    const isError = error instanceof Error;
    const report = {
      // the exception itself
      name: isError ? error.name : typeof error,
      message: isError ? error.message : String(error),
      stack: isError ? error.stack || null : null,
      cause: isError && error.cause !== undefined ? String(error.cause) : null,

      // details provided by the caller
      userId,
      componentStack,
      actionType,
      source,

      // what the application was doing recently (oldest first)
      recentActions: getRecentActions(),

      // environment
      timestamp: new Date().toISOString(),
      url: canUseDOM ? window.location.href : null,
      referrer: canUseDOM ? document.referrer || null : null,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      language: typeof navigator !== 'undefined' ? navigator.language : null,
      viewport: canUseDOM ? `${window.innerWidth}x${window.innerHeight}` : null,
    };

    if (typeof fetch === 'function') {
      // keepalive lets the request outlive the page (e.g., when the user reloads after the crash)
      fetch(`${API_BASE}/frontend-error`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report }),
        keepalive: true,
      }).catch(() => {
        // ignore -- there is nothing reasonable we can do here
      });
    }
  } catch {
    // ignore -- there is nothing reasonable we can do here
  }
};
