/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Await_MaxInputs */

const en_calibration_await_max = /** @type {(inputs: Calibration_Await_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Move slider(s) to top, then confirm.`)
};

const pl_calibration_await_max = /** @type {(inputs: Calibration_Await_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przesuń suwak(i) na górę, potem potwierdź.`)
};

/**
* | output |
* | --- |
* | "Move slider(s) to top, then confirm." |
*
* @param {Calibration_Await_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_max = /** @type {((inputs?: Calibration_Await_MaxInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Await_MaxInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_await_max(inputs)
	return pl_calibration_await_max(inputs)
});