export const STATUS_MAP = {
  completed: { key: 'completed', label: 'Completado', color: '#10b981' }, // Verde esmeralda vivo
  partial: { key: 'partial', label: 'Parcial', color: '#f59e0b' },       // Amarillo / Ámbar vivo
  failed: { key: 'failed', label: 'Fallido', color: '#ef4444' },         // Rojo vivo
  pending: {
    key: 'pending',
    label: 'Pendiente',
    color: '#9ca3af',
    background: 'rgba(155, 155, 155, 0.22)', // Se ve como espacio vacío / tenue dentro de la botella
    kpiLight: '#4b5563', // Gris oscuro sólido legible sobre fondo claro (#ffffff)
    kpiDark: '#d1d5db',  // Gris claro sólido legible sobre fondo oscuro (#111111)
  },
  canceled: { key: 'canceled', label: 'Cancelado', color: '#64748b' },   // Plomo / Slate
  cancelled: { key: 'canceled', label: 'Cancelado', color: '#64748b' },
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
