import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bankDetails } from '../bank-details.ts'
import { checkFromEnv, checkFromQuery, highestCheckNumber, nextCheckNumber, validateCheck } from '../src/utilities.ts'

const VALID = {
  amount: '1,250.00', payTo: 'Jane Doe', date: '12/29/2026', checkNumber: 101,
  accountHolderName: 'John Smith', accountHolderAddress: '1 Main St', bankName: 'Test Bank',
  routingNumber: '022303659', bankAccountNumber: '000123-456'
}

const NOTE = '{"routingNumber": "022303659","accountNumber": "000123456789"}'

function startPlugin (config?: string) {
  let handler: any
  const saved = process.env.BANK_CONFIG
  if (config === undefined) delete process.env.BANK_CONFIG
  else process.env.BANK_CONFIG = config
  try {
    const plugin = bankDetails() as any
    plugin.configureServer({ middlewares: { use: (_path: string, fn: any) => { handler = fn } } })
  } finally {
    if (saved === undefined) delete process.env.BANK_CONFIG
    else process.env.BANK_CONFIG = saved
  }
  return (headers: Record<string, string>) => {
    const res = { statusCode: 200, body: '', setHeader () {}, end (body = '') { this.body = body } }
    handler({ headers }, res)
    return res
  }
}

const ownPage = { host: 'localhost:5173', 'sec-fetch-site': 'same-origin' }

test('query fills name, memo and number but not amount', () => {
  assert.deepEqual(
    checkFromQuery({ name: 'Jane Doe', memo: 'Rent', number: '101', amount: '5' }),
    { payTo: 'Jane Doe', memo: 'Rent', checkNumber: '101' }
  )
  assert.deepEqual(checkFromQuery({ number: '10a', name: ' ' }), {})
})

test('env splits a one-line address', () => {
  assert.deepEqual(checkFromEnv({ VITE_HOLDER_ADDRESS: '1 Main St S, Apt 2, St. Paul, mn 55101' }), {
    accountHolderAddress: '1 Main St S, Apt 2',
    accountHolderCity: 'St. Paul',
    accountHolderState: 'MN',
    accountHolderZip: '55101'
  })
})

test('env keeps separate address fields and skips blanks', () => {
  assert.deepEqual(
    checkFromEnv({ VITE_HOLDER_ADDRESS: '1 Main St', VITE_HOLDER_CITY: 'Albany', VITE_BANK_NAME: '' }),
    { accountHolderAddress: '1 Main St', accountHolderCity: 'Albany' }
  )
})

test('check number takes the higher of first and last printed + 1', () => {
  assert.equal(nextCheckNumber('101', null), '101')
  assert.equal(nextCheckNumber('101', '101'), '102')
  assert.equal(nextCheckNumber('500', '101'), '500')
  assert.equal(nextCheckNumber(undefined, null), undefined)
})

test('reprinting an old check does not move the count back', () => {
  assert.equal(highestCheckNumber('99', '105'), 105)
  assert.equal(highestCheckNumber(106, '105'), 106)
})

test('a complete check is valid', () => {
  for (const amount of ['1,250.00', '$1250', '0.01']) {
    assert.deepEqual(validateCheck({ ...VALID, amount }), [], amount)
  }
})

test('each bad field gives exactly one error', () => {
  const bad: [string, unknown, RegExp][] = [
    ...['', '0', '0.00', '1,25', '12.345', '-5', 'abc'].map((v): [string, unknown, RegExp] => ['amount', v, /^Amount/]),
    ['payTo', ' ', /^Pay To/],
    ['date', '', /^Date/],
    ['checkNumber', '10a', /^Check Number/],
    ['accountHolderName', '', /^Account Holder/],
    ['accountHolderAddress', '123 Cherry Tree Lane', /^Address/],
    ['bankName', 'Bank Name, INC', /^Bank Name/],
    ['routingNumber', '022303658', /^Routing/],
    ['routingNumber', '12345', /^Routing/],
    ['bankAccountNumber', '', /^Account #/],
    ['bankAccountNumber', '000000000000', /sample/]
  ]
  for (const [field, value, message] of bad) {
    const errors = validateCheck({ ...VALID, [field]: value })
    assert.equal(errors.length, 1, `${field}=${value}`)
    assert.match(errors[0], message)
  }
})

test('bank details go only to the local page', () => {
  const request = startPlugin(NOTE)
  assert.deepEqual(JSON.parse(request(ownPage).body), JSON.parse(NOTE))
  for (const headers of [
    { ...ownPage, 'sec-fetch-site': 'cross-site' },
    { ...ownPage, host: 'evil.example:5173' },
    { host: 'localhost:5173' }
  ]) {
    const res = request(headers)
    assert.equal(res.statusCode, 403)
    assert.equal(res.body, '')
  }
})

test('bank details are 404 when not configured', () => {
  assert.equal(startPlugin()(ownPage).statusCode, 404)
})

test('a bad note stops startup without showing its contents', () => {
  for (const bad of ['SECRET', '{"routingNumber": "SECRET","accountNumber": "1"}', '{"routingNumber": "022303659","accountNumber": "SECRET"}']) {
    assert.throws(() => startPlugin(bad), (error: Error) => /BANK_CONFIG/.test(error.message) && !error.message.includes('SECRET'))
  }
})
