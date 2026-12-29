import type { Plugin } from 'vite'

// Errors never include the value: JSON.parse messages can quote the account number.
function parseBankConfig (raw: string) {
  let config: any
  try {
    config = JSON.parse(raw)
  } catch {
    throw new Error('BANK_CONFIG is not valid JSON. Check the Dashlane note and run `dcli sync`.')
  }
  const { routingNumber, accountNumber } = config ?? {}
  if (typeof routingNumber !== 'string' || !/^\d{9}$/.test(routingNumber)) {
    throw new Error('BANK_CONFIG: routingNumber must be a quoted string of 9 digits.')
  }
  if (typeof accountNumber !== 'string' || !/^[\d -]+$/.test(accountNumber)) {
    throw new Error('BANK_CONFIG: accountNumber must be a quoted string of digits.')
  }
  return JSON.stringify({ routingNumber, accountNumber })
}

// Serves the bank numbers from memory to the app's own page, dev server only.
export function bankDetails (): Plugin {
  return {
    name: 'bank-details',
    apply: 'serve',
    configureServer (server) {
      const raw = process.env.BANK_CONFIG
      const body = raw ? parseBankConfig(raw) : null

      server.middlewares.use('/bank-details', (req, res) => {
        res.setHeader('Cache-Control', 'no-store')
        // The Host check blocks DNS rebinding; Sec-Fetch-Site blocks other websites.
        const localHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')
        if (!localHost || req.headers['sec-fetch-site'] !== 'same-origin') {
          res.statusCode = 403
          res.end()
          return
        }
        if (!body) {
          res.statusCode = 404
          res.end()
          return
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(body)
      })
    }
  }
}
