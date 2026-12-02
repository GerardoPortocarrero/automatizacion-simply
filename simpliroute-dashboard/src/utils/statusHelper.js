export const STATUS_MAP = {
  completed: { key: 'completed', label: 'Completado', color: '#00C49F' },
  partial: { key: 'partial', label: 'Parcial', color: '#FFBB28' },
  failed: { key: 'failed', label: 'Fallido', color: '#FF0000' },
  pending: { key: 'pending', label: 'Pendiente', color: '#36A2EB' },
  canceled: { key: 'canceled', label: 'Cancelado', color: '#6c757d' },
  cancelled: { key: 'canceled', label: 'Cancelado', color: '#6c757d' },
};

export function resolveVisitStatus(v) {
  const raw = (v.status || 'pending').toLowerCase();
  if (raw === 'completed') return STATUS_MAP.completed;
  if (raw === 'partial') return STATUS_MAP.partial;
  if (raw === 'failed') return STATUS_MAP.failed;
  if (raw === 'canceled' || raw === 'cancelled') return STATUS_MAP.canceled;
  return STATUS_MAP.pending;
}

export function translateRouteStatus(rawStatus) {
  if (!rawStatus) return 'Pendiente';
  const s = rawStatus.toLowerCase();
  if (s.includes('complet') || s === 'completed') return 'Completado';
  if (s.includes('part') || s === 'partial') return 'Parcial';
  if (s.includes('fall') || s === 'failed') return 'Fallido';
  if (s.includes('pend') || s === 'pending') return 'Pendiente';
  if (s.includes('cancel')) return 'Cancelado';
  return rawStatus;
}
