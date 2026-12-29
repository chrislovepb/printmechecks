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

export { formatMoney, parseMoney, checkFromEnv, checkFromQuery, nextCheckNumber, highestCheckNumber }

