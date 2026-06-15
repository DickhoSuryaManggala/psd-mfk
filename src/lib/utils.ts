// Generate avatar URL with max 2 initials
export function getAvatarUrl(name: string, bg: string = '3B82F6'): string {
  if (!name) return `https://ui-avatars.com/api/?name=U&background=${bg}&color=fff&size=200&bold=true`;
  
  const parts = name.trim().split(/\s+/);
  let initials = '';
  
  if (parts.length >= 2) {
    initials = parts[0][0] + parts[1][0];
  } else if (parts.length === 1 && parts[0].length >= 2) {
    initials = parts[0].substring(0, 2);
  } else {
    initials = parts[0][0] || 'U';
  }
  
  initials = initials.toUpperCase();
  
  return `https://ui-avatars.com/api/?name=${initials}&background=${bg}&color=fff&size=200&bold=true&format=svg`;
}

// Format currency
export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// Format date to Indonesian locale
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Format date with time
export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Days remaining from now to date
export function daysRemaining(dateStr: string): number {
  const deadline = new Date(dateStr);
  const now = new Date();
  return Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
