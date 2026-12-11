// Your backend normalises emails when someone signs up (express-validator's normalizeEmail):
// lowercase, and for Gmail it also removes dots and "+tags". The backend stores that version,
// and your login compares the exact text. So we apply the same normalisation before logging in,
// otherwise "Aditi.Sen@gmail.com" would say "User does not exist" even though the account exists.
export function normalizeEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  const at = email.lastIndexOf('@');
  if (at < 1) return email;
  let local = email.slice(0, at);
  let domain = email.slice(at + 1);

  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') {
    local = local.split('+')[0].replace(/\./g, '');
  } else if (['outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'me.com', 'mac.com'].includes(domain)) {
    local = local.split('+')[0];
  } else if (['yahoo.com', 'yahoo.co.in', 'ymail.com'].includes(domain)) {
    local = local.split('-')[0];
  }
  return `${local}@${domain}`;
}
