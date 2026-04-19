export function formatirajVreme(date: Date): string {
  return date.toLocaleTimeString('sr-RS', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
