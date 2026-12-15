export const ROLES = {
  ADMIN: 'ADMIN',
  EMPLEADO: 'EMPLEADO',
};

export const ROLE_VALUES = Object.values(ROLES);

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administración',
  [ROLES.EMPLEADO]: 'Empleado',
};

export const ROLE_HOME = {
  [ROLES.ADMIN]: '/cocina',
  [ROLES.EMPLEADO]: '/pedidos',
};

export function getRoleHome(role) {
  return ROLE_HOME[role] ?? '/login';
}

export function isValidRole(role) {
  return ROLE_VALUES.includes(role);
}
