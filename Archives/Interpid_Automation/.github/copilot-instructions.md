# Copilot Instructions for Interpid_Automation

## Project Snapshot
- Playwright 1.37 E2E suite that drives https://www.phptravels.net via domain-focused specs in `tests/` (auth, flights, hotels, tours, visa).
- Browser config lives in `playwright.config.js`; tests run fully parallel with Chromium only and default to headed mode unless `--headless` is passed.
- Base URL comes from `process.env.BASE_URL`; defaults to the production site. Override this when pointing at other environments to keep selectors stable.

## Core Patterns
- Specs must import `{ test, expect }` from `utils/helpers/testWithLogger`; this wraps Playwright’s `test` with a structured `log` fixture backed by `utils/logger.js`.
- Page objects inherit from `pageObjects/base/BasePage`, which wires `this.ui` helpers from `utils/helpers/uiHelpers`. Use these helpers instead of direct `page` calls (uniform waits, date pickers, navigation).
- Keep selectors and workflow methods inside the relevant page object (`this.locators` pattern). Tests should orchestrate flows via these methods only.
- URL fragments live in `constants/urlConstants.js`; assert against them (e.g., `await expect(page).toHaveURL(new RegExp(URLS.VISA.SEARCH))`) instead of hardcoding paths.

## Data & Factories
- Dynamic fixture data comes from `dataFactories/*.js` and returns DTO instances from `dataObjects/*.js`. Favor extending DTO defaults over embedding literals in tests.
- `data/*.json` stores enumerations and defaults (e.g., hotel cities, visa types). When adding new values, keep shapes aligned with existing factories (see `VisaDataFactory` mapping `visa.json` by `type`).
- Date utilities in `utils/dataFactoryUtils.js` generate future offsets and `DD/MM/YYYY` strings expected by calendar widgets (`ui.pickDateByUI`).

## Working With Tests
- Run all specs with `npx playwright test`; target a suite via file path (`npx playwright test tests/hotels/searchAndBookHotel.spec.js`) or a scenario via `-g "pattern"`.
- HTML reports land in `playwright-report/index.html`; screenshots taken by helpers go under `reports/screenshots/`.
- Tests rely on async UI helpers that honor `BasePage.timeout` (500000 ms). Avoid adding ad-hoc `waitForTimeout` unless a component truly needs it.

## Extending Coverage
- Clone existing specs when adding flows; mimic the pattern of generating data, logging intent, exercising page-object methods, and asserting via DOM checks or `constants/textConstants.js` messages.
- When creating new page objects, expose navigation helpers (`navigateToX`) and reusable field setters, then reuse shared helpers (`selectFromSearchableDropdown`, `pickDateByUI`).
- Keep logging meaningful: `log.info('Step', { context })` aids traceability in the HTML report and console output.

## Reference Examples
- Hotels flow: `tests/hotels/searchAndBookHotel.spec.js`, `pageObjects/hotelPages/HotelSearchPage.js`, `pageObjects/hotelPages/HotelBookingPage.js`.
- Visa flow: `tests/visa/searchAndSubmitVisaForm.Spec.js` working with `VisaSearchPage`/`VisaSubmissionPage` and `VisaDataFactory`.
- Flights flow: `tests/flights/flightSearchOnly.spec.js` demonstrates single-page assertions using `FlightSearchPage` selectors.

Let me know if any sections need more detail or if other workflows should be captured here.
