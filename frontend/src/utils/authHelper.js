let logoutFn = null;
let toastFn = null;  

export const setLogoutFunction = (fn) => {
  logoutFn = fn;
};

export const setToastFunction = (fn) => {
  toastFn = fn;
};

export const triggerLogout = (message) => {
  if (toastFn && message) {
    toastFn({
      type: 'warning',
      message,
      warningSesion: true,
    });
  }
  if (logoutFn) logoutFn();
};

