<template>
    <div class="col-md-3 d-print-none" style="margin-bottom: 20px;">
        <label for="amount" class="form-label">Amount</label>
        <input type="text" inputmode="decimal" autocomplete="off" class="form-control form-control-lg" id="amount" v-model="check.amount" @focus="$event.target.select()">
    </div>
    <div class="wrapper" id="wrapper" style="position: relative;">
        <div class="check-box" id="check-box">
            <div style="position: relative;" id="check-box-print">
                <div class="check-border" :class="{'no-print-bg': !printBackground}" style="position: absolute; top: 0; left: 0"></div>
                <div class="account-holder-name" style="position: absolute; top: 40px; left: 60px">{{check.accountHolderName}}</div>
                <div class="account-holder-address" style="position: absolute; top: 70px; left: 60px">
                    {{check.accountHolderAddress}}<br>
                    {{check.accountHolderCity}}, {{check.accountHolderState}} {{check.accountHolderZip}}
                </div>
                <div class="check-number-human" style="position: absolute; top: 40px; left: 1060px">{{check.checkNumber}}</div>
                <div class="date-data" style="position: absolute; top: 80px; left: 850px">{{check.date}}</div>
                <div class="date" style="position: absolute; top: 90px; left: 760px">Date: _____________________ </div>
                <div class="amount-box amount-data" style="position: absolute; top: 175px; left: 950px">{{formatMoney(check.amount)}}</div>
                <div class="pay-to-data" style="position: absolute; top: 180px; left: 180px">{{check.payTo}}</div>
                <div class="pay-to" style="position: absolute; top: 170px; left: 60px">
                    Pay to the <br>Order of <span class="payto-line"></span>
                </div>
                <div class="amount-line-data" ref="line" style="position: absolute; top: 240px; left: 70px">
                    <span>*** {{toWords(check.amount)}}&nbsp;</span>
                </div>
                <div class="amount-line" style="position: absolute; top: 250px; left: 60px">
                    <span class="dollar-line"></span>
                </div>
                <div class="bank-name" style="position: absolute; top: 300px; left: 60px">{{check.bankName}}</div>
                <div class="bank-location" style="position: absolute; top: 328px; left: 60px">{{[check.bankCity, check.bankState].filter(Boolean).join(', ')}}</div>
                <div class="memo-data" style="position: absolute; top: 381px; left: 120px">{{check.memo}}</div>
                <div class="memo" style="position: absolute; top: 390px; left: 60px">
                    Memo: ____________________________________
                </div>
                <div class="signature" style="position: absolute; top: 390px; left: 750px">
                    _________________________________________________
                </div>
                <div class="authorized-signature" style="position: absolute; top: 414px; left: 750px">AUTHORIZED SIGNATURE</div>
                <!-- Business (8.5") MICR layout per ANSI X9.100-160-1, measured from the right edge:
                     Aux On-Us (check #) ends at position 45, Transit (routing) at 43-33,
                     On-Us (account) from 31, positions 1-12 left blank for the bank's amount.
                     One position = 1/8in = 17.65px at the 0.68 print scale. -->
                <div class="banking check-number" style="position: absolute; top: 433px; left: 179px; width: 200px; text-align: right">c{{check.checkNumber}}c</div>
                <div class="banking routing" style="position: absolute; top: 433px; left: 397px">a{{check.routingNumber}}a</div>
                <div class="banking bank-account" style="position: absolute; top: 433px; left: 609px">{{check.bankAccountNumber}}c</div>
            </div>
        </div>
        <div class="check-back" v-if="printBack">
            <div class="endorsement">
                <div class="endorse-label">Endorse here</div>
                <div class="endorse-line"></div>
                <div class="endorse-line"></div>
                <div class="endorse-line"></div>
                <div class="endorse-warning">
                    Do not write, stamp, or sign below this line<br>
                    Reserved for financial institution use
                </div>
            </div>
        </div>
        <div class="check-data" style="position: absolute; top: 450px">
            <div class="alert alert-primary" role="alert">
                <strong>Print with "Two-sided: Long edge" to put the back behind the check.</strong>
            </div>
            <button type="button" style="float: right;" class="btn btn-primary" @click="printCheck">Print (Ctrl + P)</button>
            <div class="form-check form-switch">
                <input class="form-check-input" type="checkbox" id="printBackground" v-model="printBackground">
                <label class="form-check-label" for="printBackground">Print background</label>
            </div>
            <div class="form-check form-switch" style="margin-bottom: 20px;">
                <input class="form-check-input" type="checkbox" id="printBack" v-model="printBack">
                <label class="form-check-label" for="printBack">Print back (endorsement page)</label>
            </div>
            <form class="row g-3">
                <div class="col-md-6">
                    <label for="inputEmail4" class="form-label">Account Holder Name</label>
                    <input type="email" class="form-control" id="inputEmail4" v-model="check.accountHolderName">
                </div>
                <div class="col-md-6">
                </div>
                <div class="col-md-4">
                    <label for="inputAddress" class="form-label">Address</label>
                    <input type="text" class="form-control" id="inputAddress" v-model="check.accountHolderAddress">
                </div>
                <div class="col-md-2">
                    <label for="inputCity" class="form-label">City</label>
                    <input type="text" class="form-control" v-model="check.accountHolderCity">
                </div>
                <div class="col-md-2">
                    <label for="inputState" class="form-label">State</label>
                    <input type="text" class="form-control" v-model="check.accountHolderState">
                </div>
                <div class="col-md-2">
                    <label for="inputZip" class="form-label">Zip</label>
                    <input type="text" class="form-control" v-model="check.accountHolderZip">
                </div>
            </form>
            <form class="row g-3" style="margin-top: 30px; border-top: 1px solid #e7e7e7;">
                <div class="col-md-2">
                    <label for="inputEmail4" class="form-label">Check Number</label>
                    <input type="email" class="form-control" id="inputEmail4" v-model="check.checkNumber">
                </div>
                <div class="col-md-4">
                    <label for="inputAddress" class="form-label">Bank Name</label>
                    <input type="text" class="form-control" id="inputAddress" v-model="check.bankName">
                </div>
                <div class="col-md-2">
                    <label for="inputCity" class="form-label">Routing #</label>
                    <input type="text" class="form-control" v-model="check.routingNumber">
                </div>
                <div class="col-md-2">
                    <label for="inputState" class="form-label">Account #</label>
                    <input type="text" class="form-control" v-model="check.bankAccountNumber">
                </div>
                <div class="col-md-2">
                    <label class="form-label">Bank City</label>
                    <input type="text" class="form-control" v-model="check.bankCity">
                </div>
                <div class="col-md-2">
                    <label class="form-label">Bank State</label>
                    <input type="text" class="form-control" v-model="check.bankState">
                </div>
                <div class="col-md-6">
                    <label for="inputZip" class="form-label">Memo</label>
                    <input type="text" class="form-control" v-model="check.memo">
                </div>
            </form>
            <form class="row g-3" style="margin-top: 30px; border-top: 1px solid #e7e7e7;">
                <div class="col-md-6">
                    <label for="inputZip" class="form-label">Pay To</label>
                    <input type="text" class="form-control" v-model="check.payTo">
                </div>
                <div class="col-md-2">
                    <label for="inputEmail4" class="form-label">Date</label>
                    <input type="email" class="form-control" id="inputEmail4" v-model="check.date">
                </div>
            </form>
            <div class="col-12" style="margin-top: 30px;">
                <button type="button" class="btn btn-primary" @click="saveToHistory">Save to History</button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { ToWords } from 'to-words';
import { ref, reactive, nextTick, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { formatMoney, parseMoney, checkFromEnv, checkFromQuery, nextCheckNumber, highestCheckNumber } from '../utilities.ts'
import { useAppStore } from '../stores/app.ts'

const state = useAppStore()
const route = useRoute()

const toWordsTool = new ToWords({ localeCode: 'en-US' });

// Check style: "One Thousand Twenty-Five and 07/100" (the "Dollars" label is printed on the check).
const toWords: (denom: number | string) => string = (denom) => {
    const totalCents = Math.round(parseMoney(denom) * 100)
    if (!Number.isFinite(totalCents) || totalCents < 0) {
        return ''
    }
    const dollars = Math.floor(totalCents / 100)
    const cents = String(totalCents % 100).padStart(2, '0')
    const words = toWordsTool.convert(dollars)
        .replace(/(Twenty|Thirty|Forty|Fifty|Sixty|Seventy|Eighty|Ninety) (One|Two|Three|Four|Five|Six|Seven|Eight|Nine)\b/g, '$1-$2')
    return `${words} and ${cents}/100`
}

// Print layout lives in the @media print block below so Cmd+P matches the button.
function printCheck () {
    window.print();
}

function saveToHistory () {
    let checkList = JSON.parse(localStorage.getItem('checkList') || '[]')
    checkList.push(check)
    localStorage.setItem('checkList', JSON.stringify(checkList))
}

function genNewCheck () {
    let checkList = JSON.parse(localStorage.getItem('checkList') || '[]')
    let recentCheck = checkList[checkList.length - 1]
    let check = {}
    check.accountHolderName = recentCheck?.accountHolderName || 'John Smith'
    check.accountHolderAddress = recentCheck?.accountHolderAddress || '123 Cherry Tree Lane'
    check.accountHolderCity = recentCheck?.accountHolderCity || 'New York'
    check.accountHolderState = recentCheck?.accountHolderState || 'NY'
    check.accountHolderZip = recentCheck?.accountHolderZip || '10001'
    check.checkNumber = recentCheck?.checkNumber ? (parseInt(recentCheck?.checkNumber) + 1) : '100'
    check.date = new Date().toLocaleDateString()
    check.bankName = recentCheck?.bankName || 'Bank Name, INC'
    check.bankCity = recentCheck?.bankCity || ''
    check.bankState = recentCheck?.bankState || ''
    check.amount = '0.00'
    check.payTo = 'Michael Johnson'
    check.memo = recentCheck?.memo || 'Rent'
    check.routingNumber = recentCheck?.routingNumber || '022303659'
    check.bankAccountNumber = recentCheck?.bankAccountNumber || '000000000000'
    return check
}

// The DEV guard keeps the .env.local values out of production builds.
const configured = import.meta.env.DEV ? checkFromEnv(import.meta.env) : {}

const LAST_NUMBER_KEY = 'lastCheckNumber'
const nextNumber = nextCheckNumber(
    import.meta.env.DEV ? import.meta.env.VITE_FIRST_CHECK_NUMBER : undefined,
    localStorage.getItem(LAST_NUMBER_KEY)
)

const check = reactive(
    Object.assign(
        genNewCheck(),
        configured,
        nextNumber ? { checkNumber: nextNumber } : {},
        checkFromQuery(route.query)
    )
)

// Browsers fire afterprint for canceled prints too; a skipped number beats a duplicate.
function rememberCheckNumber () {
    const highest = highestCheckNumber(check.checkNumber, localStorage.getItem(LAST_NUMBER_KEY))
    if (highest) {
        localStorage.setItem(LAST_NUMBER_KEY, String(highest))
    }
}

const line = ref(null)
const printBackground = ref(true)
const printBack = ref(true)

watch(check, async () => {
    await nextTick(() => {
        let computedLine = line?.value?.clientWidth
        check.lineLength = computedLine
    })
}, { immediate: true })

function handlePrintShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 'p') {
        event.preventDefault();
        printCheck();
    }
}

async function loadBankDetails () {
    const response = await fetch('/bank-details')
    if (!response.ok) {
        return
    }
    const bank = await response.json()
    check.routingNumber = bank.routingNumber
    check.bankAccountNumber = bank.accountNumber
}

onMounted(() => {
    // A check opened from History keeps its own bank numbers.
    if (import.meta.env.DEV && !state.check) {
        loadBankDetails()
    }
    if (state.check) {
        check.accountHolderName = state.check.accountHolderName
        check.accountHolderAddress = state.check.accountHolderAddress
        check.accountHolderCity = state.check.accountHolderCity
        check.accountHolderState = state.check.accountHolderState
        check.accountHolderZip = state.check.accountHolderZip
        check.checkNumber = state.check.checkNumber
        check.date = state.check.date
        check.bankName = state.check.bankName
        check.bankCity = state.check.bankCity || ''
        check.bankState = state.check.bankState || ''
        check.amount = state.check.amount
        check.payTo = state.check.payTo
        check.memo = state.check.memo
        check.routingNumber = state.check.routingNumber
        check.bankAccountNumber = state.check.bankAccountNumber
    }
    state.check = null

    window.addEventListener('keydown', handlePrintShortcut);
    window.addEventListener('afterprint', rememberCheckNumber);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handlePrintShortcut);
    window.removeEventListener('afterprint', rememberCheckNumber);
});

</script>

<style>

label {
    font-weight: bold;
}
/* Single line so a long memo can't run down into the bank-number (MICR) line. */
.memo-data {
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 18px;
    line-height: 1;
    max-width: 330px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
/* Words then asterisks out to "Dollars" so nothing can be added after the amount. */
.amount-line-data {
    width: 840px;
    display: flex;
    white-space: nowrap;
    overflow: hidden;
}
.amount-line-data::after {
    content: "****************************************************************************************************************************************";
    flex: 1;
    min-width: 0;
    overflow: hidden;
}
.date-data, .pay-to-data, .amount-data{
    font-size: 20px;
    font-weight: bold;
}
.check-data {
    margin-top: 50px;
    padding: 50px 120px;
    border-top: 1px solid #e6e6e6;
}
.bank-name{
    font-size: 20px;
    font-weight: bold;
}
.account-holder-name {
    font-size: 20px;
    font-weight: bold;
}
.check-number-human {
    font-size: 20px;
    font-weight: bold;
}
/* "$" shares the box's line-height so it sits on the same baseline as the amount. */
.amount-box::before {
    content: "$";
    position: absolute;
    left: -18px;
    top: -1px;
}
.amount-box {
    width: 225px;
    height: 40px;
    line-height: 38px;
    padding-left: 10px;
    box-sizing: border-box;
    border: 1px solid #c7c7c7;
}
.check-box {
    width: 1200px;
    height: 1553px;
    border: 1px solid #e6e6e6;
    background-color: white;
    margin: 0 auto;
}

#check-box {
    width: 100%;
}
/* Pure black so text prints with black toner only, not Bootstrap's dithered dark gray. */
#check-box, .check-back {
    color: #000;
}
.check-border {
    width: 1200px;
    height: 494px;
    pointer-events: none;
    background: url('../assets/checkbg-dark.png');
    background-size: 100% 100%;
}
/* Border sits just inside the background image on every side; same outline on the back. */
.check-border::after, .check-back::after {
    content: "";
    position: absolute;
    inset: 0.5em;
    border: 2px solid black;
}

/* Back of the check. Endorsement sits behind the left (trailing) edge of the
   front, which lands on the right after a long-edge duplex flip. */
.check-back {
    display: none;
    position: relative;
    width: 1200px;
    height: 494px;
}
.endorsement {
    position: absolute;
    top: 0;
    right: 0;
    width: 212px;
    height: 494px;
    padding: 20px 10px;
    box-sizing: border-box;
    writing-mode: vertical-rl;
    text-transform: uppercase;
    font-size: 14px;
}
.endorse-label {
    font-weight: bold;
}
.endorse-line {
    block-size: 45px;
    border-block-end: 1px solid black;
}
.endorse-warning {
    margin-block-start: 12px;
    padding-block-start: 4px;
    border-block-start: 3px solid black;
    font-size: 11px;
}

/* 1200px wide layout -> 8.5in letter width (816px / 1200px = 0.68),
   so the 494px tall check prints at 3.5in. */
@media print {
    @page {
        size: letter;
        margin: 0;
    }
    .container {
        max-width: none;
        margin: 0;
        padding: 0;
    }
    .check-data {
        display: none;
    }
    .wrapper {
        zoom: 0.68;
    }
    .check-box {
        height: auto;
        border: none;
    }
    .check-border {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
    .check-border.no-print-bg {
        background: none;
    }
    .check-back {
        display: block;
        break-before: page;
    }
}

@font-face {
    font-family: 'banking';
    src: url('../assets/micrenc.ttf');
}


.banking {
    font-family: 'banking';
    font-size: 37px;
    white-space: nowrap;
}
.authorized-signature {
    width: 440px;
    text-align: center;
    font-size: 11px;
    letter-spacing: 1px;
}
.dollar-line::after{
    content: "Dollars";
    font-size: 18px;
    position: absolute;
    right: -73px;
    top: 0;
}
.dollar-line {
    width: 840px;
    display: block;
    border-bottom: 1px solid black;
    margin-left: 10px;
    margin-top: 20px;
}
.payto-line {
    width: 776px;
    display: block;
    border-bottom: 1px solid black;
    margin-left: 73px;
    border-right: 1px solid black;
    height: 28px;
    margin-top: -32px;
}
</style>
