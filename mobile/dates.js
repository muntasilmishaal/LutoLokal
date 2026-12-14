const pad = (n) => String(n).padStart(2, '0');

export function fmt(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function weekDays() {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return labels.map((label, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return { label, name: names[i], date: fmt(d), day: d.getDate(), isToday: fmt(d) === fmt(now) };
  });
}

export const MEALTIMES = ['breakfast', 'lunch', 'dinner'];

export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
