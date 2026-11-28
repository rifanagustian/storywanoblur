export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function calculateSavings(originalBytes: number, optimizedBytes: number) {
  if (originalBytes <= 0) return { percent: 0, savedBytes: 0, isSmaller: false };
  const diff = originalBytes - optimizedBytes;
  const percent = Math.round((diff / originalBytes) * 100);
  return {
    percent: Math.max(0, percent),
    savedBytes: Math.max(0, diff),
    isSmaller: optimizedBytes <= originalBytes,
  };
}
