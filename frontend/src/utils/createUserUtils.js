export const validatePassword = (password) =>
  /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]{8,}$/.test(password);

export const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const generateSecurePassword = () => {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const getRand = (chars) => chars[Math.floor(Math.random() * chars.length)];

  let password = '';
  password += getRand(upper);
  password += getRand(lower);
  password += getRand(numbers);
  password += getRand(symbols);

  for (let i = 4; i < 12; i++) {
    const all = upper + lower + numbers + symbols;
    password += getRand(all);
  }

  return password.split('').sort(() => 0.5 - Math.random()).join('');
};