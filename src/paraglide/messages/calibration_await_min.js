/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Await_MinInputs */

const en_calibration_await_min = /** @type {(inputs: Calibration_Await_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move slider(s) to bottom, then confirm.`)
};

const pl_calibration_await_min = /** @type {(inputs: Calibration_Await_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przesuń suwak(i) na dół, potem potwierdź.`)
};

/**
* | output |
* | --- |
* | "Move slider(s) to bottom, then confirm." |
*
* @param {Calibration_Await_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_min = /** @type {((inputs?: Calibration_Await_MinInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Await_MinInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_await_min(inputs)
	return pl_calibration_await_min(inputs)
});