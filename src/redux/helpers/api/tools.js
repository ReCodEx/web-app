import statusCode from 'statuscode';
import { flatten } from 'flat';
import { Buffer } from 'buffer';

import { addNotification } from '../../modules/notifications.js';
import { newPendingFetchOperation, completedFetchOperation } from '../../modules/app.js';
import { isTokenValid, decode } from '../../helpers/token';
import { getLang } from '../../selectors/app.js';
import { API_BASE, URL_PATH_PREFIX } from '../../../helpers/config.js';
import { actionTypes as authActionTypes } from '../../modules/authTypes.js';
import { canUseDOM } from '../../../helpers/common.js';

export const isTwoHundredCode = status => statusCode.accept(status, '2xx');
export const isServerError = status => statusCode.accept(status, '5xx');
export const isUnauthorized = status => status === 403;
const isStatusOKWithBody = status =>
  status === 200 || // OK
  status === 201 || // Created
  status === 202 || // Accepted
  status === 203 || // Non-auth info
  status === 206; // Partial content

const maybeShash = endpoint => (endpoint.indexOf('/') === 0 ? '' : '/');
const getUrl = endpoint => API_BASE + maybeShash(endpoint) + endpoint;

const maybeQuestionMark = (endpoint, query) =>
  Object.keys(query).length === 0 ? '' : endpoint.indexOf('?') === -1 ? '?' : '&';

const encodeQueryItem = (flatten, name, value) => {
  if (Array.isArray(value)) {
    // Encode array so PHP wrapper can decode it as array
    value.forEach(nestedValue => encodeQueryItem(flatten, `${name}[]`, nestedValue));
  } else if (typeof value === 'object') {
    // Encode object as associative array
    Object.keys(value).forEach(nestedName =>
      encodeQueryItem(flatten, `${name}[${encodeURIComponent(nestedName)}]`, value[nestedName])
    );
  } else {
    flatten.push(name + '=' + encodeURIComponent(value));
  }
};

const generateQuery = query => {
  const flatten = [];
  if (query) {
    Object.keys(query).forEach(name => encodeQueryItem(flatten, encodeURIComponent(name), query[name]));
  }
  return flatten.join('&');
};

export const assembleEndpoint = (endpoint, query = {}) =>
  endpoint + maybeQuestionMark(endpoint, query) + generateQuery(query);

export const flattenBody = body => {
  const flattened = flatten(body, { delimiter: ':' });
  body = {};

  Object.keys(flattened).forEach(key => {
    // 'a:b:c:d' => 'a[b][c][d]'
    const bracketedKey = key.replace(/:([^:$]+)/g, '[$1]');
    body[bracketedKey] = flattened[key];
  });

  return body;
};

const createFormData = body => {
  const data = new FormData();
  const flattened = flattenBody(body);
  for (const key in flattened) {
    data.append(key, flattened[key]);
  }
  return data;
};

const encodeBody = (body, method, encodeAsMultipart) => {
  if (method.toUpperCase() === 'PUT') {
    return body; // put method always sends raw body
  }

  if (method.toUpperCase() === 'POST') {
    // POST needs to decide whether to use form encoding or JSON
    if (encodeAsMultipart) {
      return body ? createFormData(body) : undefined;
    } else {
      // otherwise we encode in JSON
      return JSON.stringify(body || []);
    }
  }

  return undefined; // other methods do not have a body
};

let requestAbortController = canUseDOM && 'AbortController' in globalThis ? new globalThis.AbortController() : null;

export const createRequest = (endpoint, query = {}, method, headers, body, uploadFiles) =>
  fetch(getUrl(assembleEndpoint(endpoint, query)), {
    method,
    headers,
    body: encodeBody(body, method, uploadFiles),
    signal: requestAbortController && requestAbortController.signal,
  });

export const abortAllPendingRequests = () => {
  if (requestAbortController) {
    requestAbortController.abort();
  }
  requestAbortController = canUseDOM && 'AbortController' in globalThis ? new globalThis.AbortController() : null;
};

/**
 * Check whether an error (rejection reason) was caused by aborting the request (abortAllPendingRequests).
 * @param {*} err
 * @returns {boolean}
 */
export const isAbortError = err => Boolean(err && err.name === 'AbortError');

const UNREACHABLE_ERROR_CODE = 'unreachable';
export const isUnreachableError = err => Boolean(err && err.code === UNREACHABLE_ERROR_CODE);

export const getHeaders = (headers, accessToken, skipContentType) => {
  const usedHeaders = skipContentType ? headers : { 'Content-Type': 'application/json', ...headers };
  if (accessToken) {
    return {
      Authorization: `Bearer ${accessToken}`,
      ...usedHeaders,
    };
  }

  return usedHeaders;
};

/**
 * Logout dispatcher is defined here, since it is needed by internal API middleware.
 * @param {*} redirectUrl
 */
export const logout = () => ({
  type: authActionTypes.LOGOUT,
});

export const SESSION_EXPIRED_MESSAGE =
  'Your session expired and you were automatically logged out of the ReCodEx system.';
export const LOGIN_URI_PREFIX = 'login';

export const createLoginLinkWithRedirect = redirLocation => {
  const redirBase64 = Buffer.from(redirLocation).toString('base64');
  return `${URL_PATH_PREFIX}/${LOGIN_URI_PREFIX}/${encodeURIComponent(redirBase64)}`;
};

/**
 * Create a request and setup the processing of the response.
 * @param {Object} request The request settings and data
 * @param {Function} dispatch The dispatch method
 */
export const createApiCallPromise = (
  {
    endpoint,
    query = {},
    method = 'GET',
    headers = {},
    accessToken = '',
    body = undefined,
    wasSuccessful = () => true,
    doNotProcess = false,
    uploadFiles = false,
  },
  dispatch = undefined,
  getState = undefined
) => {
  if (getState) {
    const lang = getLang(getState());
    if (lang) {
      headers['X-ReCodEx-lang'] = lang;
    }
  }

  const call = createRequest(endpoint, query, method, headers, body, uploadFiles)
    .catch(err => detectUnreachableServer(err, dispatch))
    .then(res => {
      canUseDOM && dispatch(completedFetchOperation());
      if (res.status === 401 && !isTokenValid(decode(accessToken)) && dispatch) {
        abortAllPendingRequests();
        dispatch(logout());
        dispatch(addNotification(SESSION_EXPIRED_MESSAGE, false));
        return Promise.reject(res);
      }

      return res;
    });

  canUseDOM && dispatch(newPendingFetchOperation());

  // this processing can be manually skipped
  return doNotProcess === true ? call : processResponse(call, dispatch);
};

/**
 * A specific error means that there is a problem with the Internet connecting or the server is down.
 * @param {Object} err The error description
 * @param {Function} dispatch
 */
const detectUnreachableServer = (err, dispatch) => {
  canUseDOM && dispatch(completedFetchOperation());
  // fetch() rejects with TypeError on network failures (the message differs between browsers),
  // aborted requests reject with DOMException (AbortError) and are passed through untouched
  if (err instanceof TypeError) {
    dispatch &&
      dispatch(addNotification('The API server is unreachable. Please check your Internet connection.', false));
    // carries code like API errors -- expected failure, not reported as a crash (see isUnreachableError)
    throw Object.assign(new Error('The API server is unreachable.'), { code: UNREACHABLE_ERROR_CODE });
  }
  throw err;
};

/**
 * Process the standardized format of the response.
 * @param {Promise} call
 * @param {Function} dispatch
 * @returns {Promise}
 */
const processResponse = (call, dispatch) =>
  call
    .then(res => {
      if (isStatusOKWithBody(res.status)) {
        return res.json();
      }

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('json')) {
        return res.json();
      }

      return Promise.reject(res);
    })
    .then(({ success = true, error = null, payload = {} }) => {
      if (!success) {
        if (error && error.message && (!error.code || !String(error.code).startsWith('4'))) {
          dispatch && dispatch(addNotification(`Server response: ${error.message}`, false));
        }
        return Promise.reject(error || new Error('The API call was not successful.'));
      } else {
        return Promise.resolve(payload);
      }
    });
