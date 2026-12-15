const ERROR_MESSAGES = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'El correo ingresado no es válido.',
  'auth/user-disabled': 'Esta cuenta fue deshabilitada.',
  'auth/user-not-found': 'No existe una cuenta con ese correo.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'auth/network-request-failed': 'Sin conexión. Revisa la red e inténtalo de nuevo.',
  'permission-denied': 'No tienes permisos para realizar esta acción.',
  'unavailable': 'Sin conexión con el servidor. Revisa la red e inténtalo de nuevo.',
  'failed-precondition': 'Falta configurar un índice en Firestore. Revisa la documentación.',
  'not-found': 'El registro ya no existe.',
  'resource-exhausted': 'Se alcanzó el límite de uso. Inténtalo más tarde.',
};

export function getFriendlyError(error) {
  if (!error) return 'Ocurrió un error inesperado.';

  const code = String(error.code ?? '');
  const knownMessage = ERROR_MESSAGES[code];

  if (knownMessage) return knownMessage;

  const message = String(error.message ?? '').replace(/^Firebase:\s*/i, '').trim();
  return message || 'Ocurrió un error inesperado.';
}

export function isPermissionError(error) {
  return String(error?.code ?? '') === 'permission-denied';
}
