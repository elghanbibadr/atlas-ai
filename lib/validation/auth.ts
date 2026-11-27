export type AuthMode = "login" | "signup" | "forgot" | "reset";
export type AuthField = "email" | "password" | "confirm";
export type AuthErrors = Partial<Record<AuthField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD = 8;

export function validateAuth(mode: AuthMode, v: Record<AuthField, string>): AuthErrors {
  const errors: AuthErrors = {};
  if (mode !== "reset") {
    if (!v.email.trim()) errors.email = "Enter your email address.";
    else if (!EMAIL.test(v.email.trim())) errors.email = "Enter a valid email address, like name@example.com.";
  }
  if (mode === "login" && !v.password) errors.password = "Enter your password.";
  if (mode === "signup" || mode === "reset") {
    if (v.password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`;
    else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) errors.password = "Include at least one letter and one number.";
    if (!errors.password && v.confirm !== v.password) errors.confirm = "The passwords don't match.";
  }
  return errors;
}
