/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Capture_MinInputs */

const en_calibration_capture_min = /** @type {(inputs: Calibration_Capture_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hold slider(s) at bottom...`)
};

const pl_calibration_capture_min = /** @type {(inputs: Calibration_Capture_MinInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Trzymaj suwak(i) na dole...`)
};

/**
* | output |
* | --- |
* | "Hold slider(s) at bottom..." |
*
* @param {Calibration_Capture_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_min = /** @type {((inputs?: Calibration_Capture_MinInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Capture_MinInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_capture_min(inputs)
	return pl_calibration_capture_min(inputs)
});