import 'cross-fetch/dist/browser-polyfill.js';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { fromJS } from 'immutable';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import { configureOurStore } from './redux/store.js';
import { getToken, getInstanceId } from './redux/middleware/authMiddleware.js';
import { getLang } from './redux/middleware/langMiddleware.js';
import { loggedInUserIdSelector } from './redux/selectors/auth.js';
import { reportError } from './helpers/errorReporting.js';
import { isAbortError, isUnreachableError } from './redux/helpers/api/tools.js';
import App from './containers/App/index.js';

import 'admin-lte';

// Patch for ACE editor (it has complex loading)
import ace from 'ace-builds';
import 'ace-builds/webpack-resolver.js';
import 'ace-builds/src-noconflict/theme-monokai.js';
import 'ace-builds/src-noconflict/theme-github.js';
import 'ace-builds/src-noconflict/mode-c_cpp.js';
import 'ace-builds/src-noconflict/mode-csharp.js';
import 'ace-builds/src-noconflict/mode-css.js';
import 'ace-builds/src-noconflict/mode-groovy.js';
import 'ace-builds/src-noconflict/mode-html.js';
import 'ace-builds/src-noconflict/mode-kotlin.js';
import 'ace-builds/src-noconflict/mode-java.js';
import 'ace-builds/src-noconflict/mode-javascript.js';
import 'ace-builds/src-noconflict/mode-makefile.js';
import 'ace-builds/src-noconflict/mode-markdown.js';
import 'ace-builds/src-noconflict/mode-pascal.js';
import 'ace-builds/src-noconflict/mode-php.js';
import 'ace-builds/src-noconflict/mode-python.js';
import 'ace-builds/src-noconflict/mode-rust.js';
import 'ace-builds/src-noconflict/mode-scala.js';
import 'ace-builds/src-noconflict/mode-typescript.js';
import 'ace-builds/src-noconflict/keybinding-vim.js';

// override of worker paths, so they load properly
const ACE_CDN_PREFIX = 'https://cdn.jsdelivr.net/npm/ace-builds@1.4.12/src-noconflict/';
ace.config.set('basePath', ACE_CDN_PREFIX);
const KNOWN_ACE_WORKERS = {
  base_worker: 'worker-base',
  css_worker: 'worker-css',
  html_worker: 'worker-html',
  javascript_worker: 'worker-javascript',
  php_worker: 'worker-php',
  xml_worker: 'worker-xml',
};
Object.keys(KNOWN_ACE_WORKERS).forEach(key => {
  ace.config.setModuleUrl(`ace/mode/${key}`, `${ACE_CDN_PREFIX}${KNOWN_ACE_WORKERS[key]}.js`);
});

// set Prismjs to manual mode (if present)
window.Prism = window.Prism || {};
window.Prism.manual = true;

window.addEventListener(
  'unhandledrejection',
  ev => {
    if (ev?.reason?.name === 'AbortError') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  },
  true
);

// load the initial state form the server - if any
let state;
const ini = window.__INITIAL_STATE__;
const blacklist = ['userSwitching'];
if (ini) {
  state = {};
  Object.keys(ini).forEach(key => {
    state[key] = blacklist.includes(key) ? ini[key] : fromJS(ini[key]);
  });
}

const store = configureOurStore(state, getToken(), getInstanceId(), getLang());

const getUserId = () => {
  try {
    return loggedInUserIdSelector(store.getState()) || null;
  } catch {
    return null; // the error might have been caused by corrupted state
  }
};

// benign browser errors (reported without an error object) that should not be reported
const IGNORED_ERROR_MESSAGES = [
  /ResizeObserver loop/i, // "ResizeObserver loop limit exceeded" or "... completed with undelivered notifications"
  /^Script error\.?$/i, // cross-origin script error, details are hidden by the browser
];

// errors thrown outside of React rendering (event handlers, timers, ...)
window.addEventListener('error', event => {
  const hasError = event.error !== undefined && event.error !== null;
  if (!hasError && IGNORED_ERROR_MESSAGES.some(re => re.test(event.message || ''))) {
    return;
  }
  reportError(hasError ? event.error : event.message, {
    userId: getUserId(),
    source: 'window.error',
  });
});

// rejected promises nobody handled (thunks, async handlers, ...)
window.addEventListener('unhandledrejection', event => {
  const reason = event.reason;
  // API calls reject with plain objects or Response instances (expected failures), aborted requests are not errors,
  // and an unreachable server is a network problem (already shown to the user), not a crash
  if (reason instanceof Error && !isAbortError(reason) && !isUnreachableError(reason)) {
    reportError(reason, { userId: getUserId(), source: 'window.unhandledrejection' });
  }
});

const container = document.getElementById('root');
const root = createRoot(container, {
  // errors not caught by any error boundary (App is the boundary, so these are errors thrown by App itself or above)
  // errors caught by the boundary are reported in App.componentDidCatch
  onUncaughtError: (error, errorInfo) =>
    reportError(error, {
      userId: getUserId(),
      componentStack: errorInfo?.componentStack || null,
      source: 'createRoot.onUncaughtError',
    }),
});

root.render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>
);
