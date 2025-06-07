export const mapRole = (role) => {
  if (!role) return 'Desconocido';
  const r = role.toLowerCase();
  if (r === 'coordinator') return 'Coordinador';
  if (r === 'admin') return 'Administrador';
  return 'Desconocido';
};
