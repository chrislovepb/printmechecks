export interface Check {
    accountHolderName: string
    accountHolderAddress: string
    accountHolderCity: string
    accountHolderState: string
    accountHolderZip: string
    checkNumber: number | string
    date: string
    bankName: string
    bankCity: string
    bankState: string
    amount: string
    payTo: string
    memo: string
    routingNumber: string
    bankAccountNumber: string
    lineLength?: number
}

// Accepts "1,250.00" or "$1250" as typed into the form.
function parseMoney (number: number | string) {
    return Number(String(number).replace(/[$,\s]/g, ''))
}

function formatMoney (number: string) {
    var numberFloat: number = parseMoney(number)
    return numberFloat.toLocaleString('en-US', {style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2})
}

const text = (value: unknown) => {
    const first = Array.isArray(value) ? value[0] : value
    return typeof first === 'string' ? first.trim() : ''
}

const ENV_FIELDS = {
    VITE_CHECK_NAME: 'payTo',
    VITE_CHECK_MEMO: 'memo',
    VITE_HOLDER_NAME: 'accountHolderName',
    VITE_HOLDER_ADDRESS: 'accountHolderAddress',
    VITE_HOLDER_CITY: 'accountHolderCity',
    VITE_HOLDER_STATE: 'accountHolderState',
    VITE_HOLDER_ZIP: 'accountHolderZip',
    VITE_BANK_NAME: 'bankName',
    VITE_BANK_CITY: 'bankCity',
    VITE_BANK_STATE: 'bankState'
}

// Unset or blank variables are skipped so the form's defaults stay.
function checkFromEnv (env: Record<string, unknown>) {
    const fields: Record<string, string> = {}
    for (const [variable, field] of Object.entries(ENV_FIELDS)) {
        const value = text(env[variable])
        if (value) {
            fields[field] = value
        }
    }
    // One-line "street, city, ST zip"; separately set city, state and zip win.
    const oneLine = fields.accountHolderAddress?.match(/^(.+),\s*([^,]+),\s*([A-Za-z]{2})\s+(\d{5}(?:-\d{4})?)$/)
    if (oneLine) {
        const [, street, city, state, zip] = oneLine
        return {
            accountHolderCity: city.trim(),
            accountHolderState: state.toUpperCase(),
            accountHolderZip: zip,
            ...fields,
            accountHolderAddress: street.trim()
        }
    }
    return fields
}

// Reads ?name=, ?memo= and ?number=. A malformed number is dropped.
function checkFromQuery (query: Record<string, unknown>) {
    const fields: { payTo?: string; memo?: string; checkNumber?: string } = {}
    const number = text(query.number)
    if (/^\d+$/.test(number)) {
        fields.checkNumber = number
    }
    const name = text(query.name)
    if (name) {
        fields.payTo = name
    }
    const memo = text(query.memo)
    if (memo) {
        fields.memo = memo
    }
    return fields
}

const toCheckNumber = (value: unknown) => {
    const digits = String(value ?? '').trim()
    return /^\d+$/.test(digits) ? Number(digits) : 0
}

// The higher of the configured first number and last printed + 1; undefined when neither is set.
function nextCheckNumber (first: unknown, lastPrinted: unknown) {
    const last = toCheckNumber(lastPrinted)
    const next = Math.max(toCheckNumber(first), last ? last + 1 : 0)
    return next ? String(next) : undefined
}

// Never goes down, so reprinting an old check can't cause a duplicate number later.
function highestCheckNumber (printed: unknown, lastPrinted: unknown) {
    return Math.max(toCheckNumber(printed), toCheckNumber(lastPrinted))
}

// ABA checksum: digits weighted 3, 7, 1 repeating must total a multiple of 10.
function isRoutingNumber (value: string) {
    if (!/^\d{9}$/.test(value) || value === '000000000') {
        return false
    }
    const total = [...value].reduce((sum, digit, i) => sum + Number(digit) * [3, 7, 1][i % 3], 0)
    return total % 10 === 0
}

// Returns the reasons a check can't be printed; empty when it's ready.
function validateCheck (check: Record<string, unknown>) {
    const value = (field: string) => String(check[field] ?? '').trim()
    const errors: string[] = []

    const amount = value('amount')
    if (!/^\$?(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(amount)) {
        errors.push('Amount must look like 1250.00 or 1,250.00.')
    } else if (parseMoney(amount) <= 0) {
        errors.push('Amount must be more than zero.')
    }
    if (!value('payTo')) errors.push('Pay To is missing.')
    if (!value('date')) errors.push('Date is missing.')
    if (!/^\d+$/.test(value('checkNumber'))) errors.push('Check Number must be digits only.')
    if (!value('accountHolderName')) errors.push('Account Holder Name is missing.')
    if (value('accountHolderAddress') === '123 Cherry Tree Lane') errors.push('Address is still the sample.')
    if (value('bankName') === 'Bank Name, INC') errors.push('Bank Name is still the sample.')
    if (!isRoutingNumber(value('routingNumber'))) errors.push('Routing # is not a valid 9-digit routing number.')

    const account = value('bankAccountNumber')
    if (!/^[\d -]*\d[\d -]*$/.test(account)) {
        errors.push('Account # is missing or has characters other than digits, spaces, and dashes.')
    } else if (/^[0 -]+$/.test(account)) {
        errors.push('Account # is still the sample.')
    }
    return errors
}

export { formatMoney, parseMoney, checkFromEnv, checkFromQuery, nextCheckNumber, highestCheckNumber, validateCheck }

