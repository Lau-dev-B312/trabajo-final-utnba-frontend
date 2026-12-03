export const OPERATION_LABELS = {
  compra: 'Compra',
  venta: 'Venta'
};

export const STATUS_LABELS = {
  disponible: 'Disponible',
  pausado: 'Pausado',
  agotado: 'Agotado'
};

export function formatPrice(amount, currency = 'ARS') {
  const num = Number(amount || 0);
  if (currency === 'USD') {
    return `US$ ${num.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }
  return `$ ${num.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const METAL_IMAGE_PRESETS = [
  { label: 'Cobre', url: '/images/Cobre.jpeg' },
  { label: 'Bronce', url: '/images/Bronce.jpeg' },
  { label: 'Aluminio', url: '/images/Aluminio.jpeg' },
  { label: 'Acero Inoxidable', url: '/images/Acero inoxidable.jpeg' },
  { label: 'Plomo', url: '/images/plomo.jpeg' },
  { label: 'Tungsteno / Widias', url: '/images/Widias.jpeg' },
  { label: 'Titanio', url: '/images/Titanio.jpeg' },
  { label: 'Baterias', url: '/images/Baterias.jpeg' },
  { label: 'Motores', url: '/images/Motores.jpeg' },
  { label: 'Transformadores', url: '/images/Transformadores.jpeg' },
  { label: 'Chatarra Electronica', url: '/images/chatarra electronica.jpeg' },
  { label: 'Metales Especiales (Paladio)', url: '/images/paladio.jpeg' }
];

