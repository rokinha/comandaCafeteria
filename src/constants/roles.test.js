import { describe, expect, it } from 'vitest';
import { getRoleHome, isValidRole, ROLES, ROLE_LABELS, ROLE_VALUES } from './roles';

describe('roles definitivos', () => {
  it('solo existen ADMIN y EMPLEADO', () => {
    expect(Object.keys(ROLES).sort()).toEqual(['ADMIN', 'EMPLEADO']);
    expect([...ROLE_VALUES].sort()).toEqual(['ADMIN', 'EMPLEADO']);
  });

  it('usa etiquetas en español para el personal', () => {
    expect(ROLE_LABELS[ROLES.ADMIN]).toBe('Administración');
    expect(ROLE_LABELS[ROLES.EMPLEADO]).toBe('Empleado');
  });

  it('envía al ADMIN al panel de comandas y al EMPLEADO a pedidos', () => {
    expect(getRoleHome(ROLES.ADMIN)).toBe('/cocina');
    expect(getRoleHome(ROLES.EMPLEADO)).toBe('/pedidos');
    expect(getRoleHome('KITCHEN')).toBe('/login');
    expect(getRoleHome('STAFF')).toBe('/login');
    expect(getRoleHome(null)).toBe('/login');
  });

  it('rechaza roles eliminados o desconocidos', () => {
    expect(isValidRole(ROLES.ADMIN)).toBe(true);
    expect(isValidRole(ROLES.EMPLEADO)).toBe(true);
    expect(isValidRole('KITCHEN')).toBe(false);
    expect(isValidRole('STAFF')).toBe(false);
    expect(isValidRole('admin')).toBe(false);
  });
});
