export const isValidEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// At least 8 chars, one uppercase, one lowercase, one number
export const isValidPassword = (password: string): boolean => {
  const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return re.test(password);
};

export const passwordRequirementsMessage =
  'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, and a number.';
