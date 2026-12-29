![PMV](https://drx-danwins.us-east-1.linodeobjects.com/drx-danwins/pmc_51525a39.png) 

# What is this?
Print Me Checks is an open source check printing tool that runs on the web. 

# Goal
The purpose of this project is to provide a free, locally run alternative to check printing tools that exist on the internet. Some of these tools charge $1.25 or more to print a check and you must provide your banking details to a third party. This is silly! This project was literally completed in one day and gets the same job done. 

I buy blank check stock from (insert store here) and then use this tool to print checks for all my businesses with
multiple bank accounts. Works like a charm!

## Screenshot
![PMV](https://drx-danwins.us-east-1.linodeobjects.com/drx-danwins/screencapture-printmechecks-tiiny-site-2024-07-04-07_13_31_(1)_e9e4be02.png)

Simple Vue App for printing checks on 8.5x11 paper.

## Features
* Printing from the Browser
* Fancy signature font (optional)
* Routing and Account number uses official E13B Font
* Run locally to avoid sharing your account number over the internet
* Automatically converts amount of money to english words


# Demo
If you don't want to run the project locally, you can try out the demo version for free. Hosting is not guaranteed to be
up and running in the future though, but I'll keep it up as long as I can. 

[Demo](https://printmechecks.tiiny.site/)

## Requirements
***Must Have Node installed***

## Usage

Clone the repository

```sh
git clone https://github.com/sktzofrenic/printmechecks.git
```
Enter the project directory

```sh
cd printmechecks
```
Install JS dependencies

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

Then go to http://localhost:5173/ in your browser to start printing

### Printing

Prints an 8.5 x 3.5 in check at the top of a letter page. Use check-on-top stock.

1. Enter the amount and click **Print**. Errors must be fixed first.
2. In the print dialog: Letter, portrait, scale 100% (not "Fit to page"), headers and footers off.
3. For the endorsement on the back, print two-sided, long edge. Otherwise turn off **Print back**.
4. Turn off **Print background** if your stock already has one.
5. Test on plain paper and compare the bank line with a real check. Shred the test.

Mobile deposit works from a photo, so regular ink is fine. For paper deposits, some banks require magnetic (MICR) toner.

### No check history

Check history was removed for security: it stored routing and account numbers in `localStorage` in plain text. Only the last check number is saved now.

Used an older version? Erase saved checks from the browser console on the app's page (can't be undone):

```js
localStorage.removeItem('checkList')
```

### Prefill from Dashlane

Needs the [Dashlane CLI](https://cli.dashlane.com/) (`dcli`).

1. Save a Dashlane note containing `{"routingNumber": "...", "accountNumber": "..."}`.
2. Create `printmechecks/.env.local` (git-ignored, no bank numbers):

   ```sh
   DASHLANE_NOTE="Your Note Title"
   VITE_FIRST_CHECK_NUMBER="101"
   VITE_CHECK_NAME="Jane Doe"
   VITE_CHECK_MEMO="Rent"
   VITE_HOLDER_NAME="John Smith"
   VITE_HOLDER_ADDRESS="123 Main St, New York, NY 10001"
   VITE_BANK_NAME="Bank Name"
   VITE_BANK_CITY="New York"
   VITE_BANK_STATE="NY"
   ```

3. Run `dcli sync`, then `npm run dev:bank`.

- URL overrides: `?name=`, `?memo=`, `?number=`.
- The check number increments after each print, including canceled ones.
- Bank numbers stay in dev server memory, readable by local processes. Stop the server when done.
