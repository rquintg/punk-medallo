const CELULAR_CO = /^3\d{9}$/;

function soloDigitos(value: unknown): string {
  return String(value ?? "").replace(/\D/g, "");
}

/**
 * Deja un telefono colombiano en formato local, sin indicativo ni separadores.
 * Acepta "+57 300 123 4567", "0057 300 123 4567" o "3001234567".
 */
export function normalizarTelefonoCo(value: unknown): string {
  const digits = soloDigitos(value);

  if (digits.length === 14 && digits.startsWith("0057")) {
    return digits.slice(4);
  }

  if (digits.length === 12 && digits.startsWith("57")) {
    return digits.slice(2);
  }

  return digits;
}

export function esTelefonoCoValido(value: unknown): boolean {
  return CELULAR_CO.test(normalizarTelefonoCo(value));
}

export function formatearTelefonoCo(value: unknown): string {
  const digits = normalizarTelefonoCo(value);

  if (!CELULAR_CO.test(digits)) {
    return String(value ?? "");
  }

  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export interface TelefonoWompi {
  phoneNumber: string;
  phoneNumberPrefix: "+57";
}

export function telefonoParaWompi(value: unknown): TelefonoWompi {
  return {
    phoneNumber: normalizarTelefonoCo(value),
    phoneNumberPrefix: "+57",
  };
}

export function telefonoParaWhatsApp(value: unknown): string {
  return `57${normalizarTelefonoCo(value)}`;
}

export function telefonoParaTel(value: unknown): string {
  return `+57${normalizarTelefonoCo(value)}`;
}
