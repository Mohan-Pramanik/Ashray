export const formatINR = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

// Booking dates are stored as UTC midnight, so format in UTC to avoid off-by-one days
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const nightsBetween = (from, to) => {
  if (!from || !to) return 0;
  const n = Math.round((new Date(to) - new Date(from)) / 86400000);
  return n > 0 ? n : 0;
};
