/**
 * Valida si un email tiene un formato correcto.
 */
export function validateEmail(email: string): boolean {
  if (!email) return false;
  // Expresión regular estándar para validación de correos
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

/**
 * Valida la fortaleza de una contraseña bajo criterios de seguridad corporativos.
 * Retorna si es válida y una lista con los errores encontrados.
 */
export function validatePassword(password: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!password) {
    return { isValid: false, errors: ['La contraseña no puede estar vacía.'] };
  }

  // 1. Longitud mínima de 8 caracteres
  if (password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres.');
  }

  // 2. Al menos una letra mayúscula
  if (!/[A-Z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una letra mayúscula.');
  }

  // 3. Al menos una letra minúscula
  if (!/[a-z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una letra minúscula.');
  }

  // 4. Al menos un dígito numérico
  if (!/[0-9]/.test(password)) {
    errors.push('La contraseña debe contener al menos un número.');
  }

  // 5. Al menos un carácter especial
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('La contraseña debe contener al menos un carácter especial (ej. !, @, #, $, etc.).');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
