/* Team server for this copy of the app.
   Paste the sync link (Google Apps Script web app URL, ends in /exec) between the quotes
   before uploading the app, so every phone is connected just by opening the app link.
   This matters on iPhone: an app added to the Home Screen does not keep what Safari knew.
   The login screen has no box for it, so this link (or a setup link) is how the app finds the server. */
const APP_CONFIG = {
  syncUrl: 'https://script.google.com/macros/s/AKfycbz3Q2galW4TZqX-4vh8hDOzr2O7P749DeubkLcwBoxoHsP2T5lrECM66U5Nly-PjvnGTg/exec'
};
