export function isValidEmail(email: string) {
  if (!email) return false;
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(email);
}

export function isStrongPassword(pw: string) {
  // minimum 6 chars (Firebase minimal requirement), at least one number and one letter
  if (!pw) return false;
  return pw.length >= 6 && /[A-Za-z]/.test(pw) && /[0-9]/.test(pw);
}

export function passwordsMatch(a: string, b: string) {
  return a === b && a.length > 0;
}

export function allSignupFieldsFilled(fields: {
  name: string;
  email: string;
  password: string;
  confirm: string;
  age: Date | null;
  gender: string;
}) {
  return (
    fields.name.trim() !== '' &&
    isValidEmail(fields.email) &&
    isStrongPassword(fields.password) &&
    passwordsMatch(fields.password, fields.confirm) &&
    fields.age !== null &&
    fields.gender !== ''
  );
}
