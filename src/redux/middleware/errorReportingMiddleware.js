import { CALL_API } from './apiMiddleware.js';
import { loggedInUserIdSelector } from '../selectors/auth.js';
import { recordAction, reportError } from '../../helpers/errorReporting.js';

/**
 * Create a brief summary of an action for the recent actions buffer.
 * Payloads are deliberately omitted (they may contain access tokens, personal data, or large structures).
 * @param {Object} action
 * @returns {Object}
 */
const summarizeAction = action => {
  const summary = { type: action.type, time: new Date().toISOString() };
  if (action.type === CALL_API && action.request) {
    // API call action is translated by apiMiddleware (and promise middleware) into <type>_PENDING,
    // the _PENDING action is not dispatched through the whole chain, so we will not see it here
    summary.requestType = action.request.type;
    summary.endpoint = `${action.request.method || 'GET'} ${action.request.endpoint}`;
  } else if (action.meta && action.meta.endpoint) {
    summary.endpoint = action.meta.endpoint; // _FULFILLED and _REJECTED actions of API calls
  }
  if (action.error) {
    summary.error = true; // flux standard action marked as error (e.g., _REJECTED)
  }
  return summary;
};

const getUserId = store => {
  try {
    return loggedInUserIdSelector(store.getState()) || null;
  } catch {
    return null; // the error might have been caused by corrupted state
  }
};

/**
 * Records recently dispatched actions and reports exceptions thrown while processing an action
 * (in reducers, in subsequent middleware, or synchronously in thunks).
 * It should be the first (outermost) middleware so it wraps the whole chain.
 * The exception is re-thrown, so the behavior of the application is not altered.
 */
const middleware = store => next => action => {
  const isThunk = typeof action === 'function';
  if (!isThunk && action) {
    recordAction(summarizeAction(action)); // thunks are not recorded, only the actions they dispatch
  }

  try {
    return next(action);
  } catch (e) {
    reportError(e, {
      userId: getUserId(store),
      actionType: isThunk ? '(thunk)' : action && action.type,
      source: 'redux.middleware',
    });
    throw e;
  }
};

export default middleware;
