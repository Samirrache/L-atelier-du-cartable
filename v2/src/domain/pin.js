const encoder = new TextEncoder()
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

async function derive(secret, salt) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256',
  }, material, 256)
  return hex(new Uint8Array(bits))
}

export async function makeLock(pin) {
  if (!/^[0-9]{4}$/.test(pin)) throw new TypeError('Quatre chiffres requis')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = hex(crypto.getRandomValues(new Uint8Array(16)))
  return {
    key,
    lock: {
      id: crypto.randomUUID(), salt, digest: await derive(pin, salt),
      rescue: await derive(key, salt), failures: 0, until: 0,
    },
  }
}

export async function attempt(lock, input, recovery = false) {
  if (Date.now() < lock.until) throw new DOMException('Patientez', 'TimeoutError')
  const digest = await derive(input, lock.salt)
  return {
    type: 'attempt', protection: lock.id, failures: lock.failures, recovery,
    success: digest === (recovery ? lock.rescue : lock.digest),
  }
}
