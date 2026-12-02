const originOf = (value, requireHttps) => {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || (requireHttps && url.protocol !== 'https:')) return false;
    return url.origin === value.replace(/\/$/, '') && url.username === '' && url.password === '';
  } catch { return false; }
};

export function validateEnvironment(env = process.env) {
  const production = env.NODE_ENV === 'production';
  const errors = [];
  if (!['development', 'test', 'production', undefined, ''].includes(env.NODE_ENV)) errors.push('NODE_ENV must be development, test, or production.');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) errors.push('JWT_SECRET must have at least 32 characters.');
  const mongoUri = env.MONGODB_URI || '';
  if (!/^mongodb(?:\+srv)?:\/\//.test(mongoUri)) {
    errors.push('MONGODB_URI must be a MongoDB connection URI.');
  } else {
    const remainder = mongoUri.replace(/^mongodb(?:\+srv)?:\/\//, '');
    const slash = remainder.indexOf('/');
    const authority = slash < 0 ? remainder.split('?')[0] : remainder.slice(0, slash);
    const database = slash < 0 ? '' : remainder.slice(slash + 1).split('?')[0];
    if (!authority || /[<>\s]/.test(mongoUri)) errors.push('MONGODB_URI contains an incomplete host or placeholder.');
    if (!database) errors.push('MONGODB_URI must include a database name after the host.');
  }
  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.push('PORT must be a valid TCP port.');
  const proxyHops = Number(env.TRUST_PROXY_HOPS || 0);
  if (!Number.isInteger(proxyHops) || proxyHops < 0 || proxyHops > 5) errors.push('TRUST_PROXY_HOPS must be an integer from 0 to 5.');
  const origins = (env.CLIENT_URL || '').split(',').map((item) => item.trim()).filter(Boolean);
  if (production && !origins.length) errors.push('CLIENT_URL is required in production.');
  for (const origin of origins) if (!originOf(origin, production)) errors.push('CLIENT_URL must contain only valid origins' + (production ? ' using HTTPS.' : '.'));
  if (production && !originOf(env.PUBLIC_SITE_URL || '', true)) errors.push('PUBLIC_SITE_URL must be an HTTPS origin in production.');
  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length < 14) errors.push('ADMIN_PASSWORD must have at least 14 characters when set.');
  const provider = (env.EMAIL_PROVIDER || 'console').toLowerCase();
  if (!['console', 'resend', 'sendgrid'].includes(provider)) errors.push('EMAIL_PROVIDER must be console, resend, or sendgrid.');
  if (provider !== 'console' && (!env.EMAIL_API_KEY || !env.CONTACT_NOTIFICATION_EMAIL || !env.EMAIL_FROM)) errors.push('Email provider credentials, sender, and notification address are required for email delivery.');
  return { valid: errors.length === 0, errors, port, proxyHops, origins, production };
}
