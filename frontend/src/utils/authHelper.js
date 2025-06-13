let logoutFn = null;

export const setLogoutFunction = (fn) => {
  logoutFn = fn;
};

export const triggerLogout = () => {
  if (logoutFn) logoutFn();
};
