// Accepts "1,250.00" or "$1250" as typed into the form.
function parseMoney (number: number | string) {
    return Number(String(number).replace(/[$,\s]/g, ''))
}

function formatMoney (number: string) {
    var numberFloat: number = parseMoney(number)
    return numberFloat.toLocaleString('en-US', {style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2})
}

export { formatMoney, parseMoney }

