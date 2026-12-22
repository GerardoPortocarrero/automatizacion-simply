export const STATUS_MAP = {
  completed: {
    key: 'completed',
    label: 'Completado',
    color: '#10b981',
    lightColor: '#087F5B',
  },

  partial: {
    key: 'partial',
    label: 'Parcial',
    color: '#f59e0b',
    lightColor: '#946200',
  },

  failed: {
    key: 'failed',
    label: 'Fallido',
    color: '#ef4444',
    lightColor: '#C62828',
  },

  pending: {
    key: 'pending',
    label: 'Pendiente',
    color: '#9ca3af',
    lightColor: '#475569',
    background: 'rgba(155, 155, 155, 0.22)',
    kpiLight: '#475569',
    kpiDark: '#d1d5db',
  },

  canceled: {
    key: 'canceled',
    label: 'Cancelado',
    color: '#64748b',
    lightColor: '#475569',
  },

  cancelled: {
    key: 'canceled',
    label: 'Cancelado',
    color: '#64748b',
    lightColor: '#475569',
  },
};

export function resolveVisitStatus(v) {
  const raw = (v.status || '').toLowerCase().trim();

  if (
    raw === 'completed' ||
    raw === 'success' ||
    raw === 'delivered' ||
    raw === 'satisfactorio' ||
    raw === 'completado'
  ) {
    return STATUS_MAP.completed;
  }

  if (
    raw === 'partial' ||
    raw === 'parcial' ||
    raw === 'entrega parcial'
  ) {
    return STATUS_MAP.partial;
  }

  if (
    raw === 'failed' ||
    raw === 'failure' ||
    raw === 'rejected' ||
    raw === 'fallido' ||
    raw === 'fallida' ||
    raw === 'rechazado'
  ) {
    return STATUS_MAP.failed;
  }

  if (
    raw === 'canceled' ||
    raw === 'cancelled' ||
    raw === 'cancelado' ||
    raw === 'anulado'
  ) {
    return STATUS_MAP.canceled;
  }

  return STATUS_MAP.pending;
}

export function translateRouteStatus(rawStatus) {
  if (!rawStatus) return 'Pendiente';
  const s = rawStatus.toLowerCase().trim();
  if (s.includes('complet') || s === 'completed' || s === 'success') return 'Completado';
  if (s.includes('part') || s === 'partial') return 'Parcial';
  if (s.includes('fall') || s === 'failed' || s === 'fail') return 'Fallido';
  if (s.includes('pend') || s.includes('created') || s.includes('sched') || s === 'pending') return 'Pendiente';
  if (s.includes('cancel')) return 'Cancelado';
  return rawStatus;
}
