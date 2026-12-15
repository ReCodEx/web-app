import React from 'react';

const styles = `
.error-page {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  overflow-x: hidden;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 2em;
  background-color: #c0c0c0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: medium;
  line-height: 1.4;
  color: #333;
}

.error-page *, .error-page *::before, .error-page *::after {
  box-sizing: border-box;
}

.error-page-sign {
  /* auto margins = "safe" centering (the sign never overflows above/left of the scrollable area) */
  margin: auto;
  flex: 0 0 auto;
  width: 50em;
  height: 24em;
  padding: 1.5em; /* thickness of the striped border */
  /* stripe colors = #111 and #f5c400 mixed 50/50 with white */
  background: repeating-linear-gradient(-45deg, #888 0 1.25em, #fae280 1.25em 2.5em);
  box-shadow: 0 1em 2.5em rgba(0, 0, 0, 0.4), 0 0.25em 0.6em rgba(0, 0, 0, 0.3);
}

.error-page-content {
  display: flex;
  flex-direction: row;
  height: 100%;
  background-color: #fff;
  padding: 1em;
}

/* reserved space for an image on the left side */
.error-page-image {
  flex: 0 0 30%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-page-message {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5em 2em 1.5em 1em;
  text-align: center;
}

.error-page h1 {
  margin: 0 0 0.1em;
  font-size: 2.4em;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: 0.02em;
}
.error-page h2 {
  margin: 0 0 0.5em;
  font-size: 1.8em;
}

.error-page p {
  margin: 0.5em 0;
  font-size: 1.1em;
}

/* Viewport narrower than the sign (+ page padding) => sign takes the whole screen */
@media (max-width: 54em) {
  .error-page {
    padding: 0;
    background-color: #fff;
  }

  .error-page-sign {
    margin: 0;
    width: 100%;
    height: auto;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    box-shadow: none;
  }

  .error-page-content {
    flex: 1 0 auto;
    height: auto;
  }
}
`;

/**
 * Fallback page displayed when the application crashes (an unhandled exception is thrown during rendering).
 * It must remain as simple as possible (no store, no intl, no router) so it cannot fail itself.
 */
const ErrorPage = () => (
  <div className="error-page">
    <style>{styles}</style>
    <div className="error-page-sign" role="alert">
      <div className="error-page-content">
        <div className="error-page-image" aria-hidden="true">
          <img src="data:image/gif;base64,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" />
        </div>
        <div className="error-page-message">
          <h1>Oopsie!</h1>
          <h2>Something went wrong</h2>
          <p>
            An unexpected error occurred, most likely a bug. No need to panic, though &mdash; a report has already been
            sent to the development team.
          </p>
          <p>Sorry for the inconvenience.</p>
          <p>Reloading the page should get you back on track.</p>
        </div>
      </div>
    </div>
  </div>
);

export default ErrorPage;
