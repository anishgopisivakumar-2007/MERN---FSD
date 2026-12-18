export const validateRegister = ({ name, email, password, age }) => {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required";
  if (!email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address";
  if (!password) errors.password = "Password is required";
  else if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) errors.password = "Password must contain 8 characters, uppercase, lowercase and special character";
  if (age === "" || !Number.isInteger(Number(age)) || Number(age) < 18)
    errors.age = "Age must be a whole number of at least 18";
  return errors;
};
export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address";
  if (!password) errors.password = "Password is required";
  return errors;
};
export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.response ? "Something went wrong. Please try again." : "Cannot reach the server. Please try again.");