// let logoutFn = null;

// export const setLogoutFunction = (fn) => {
//   logoutFn = fn;
// };

// export const triggerLogout = () => {
//   if (logoutFn) logoutFn();
// };



let logoutFn = null;
let toastFn = null;  // para mostrar toast fuera del hook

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

