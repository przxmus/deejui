/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Capture_MaxInputs */

const en_calibration_capture_max = /** @type {(inputs: Calibration_Capture_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hold slider(s) at top...`)
};

const pl_calibration_capture_max = /** @type {(inputs: Calibration_Capture_MaxInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Trzymaj suwak(i) na górze...`)
};

/**
* | output |
* | --- |
* | "Hold slider(s) at top..." |
*
* @param {Calibration_Capture_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_max = /** @type {((inputs?: Calibration_Capture_MaxInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Capture_MaxInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_capture_max(inputs)
	return pl_calibration_capture_max(inputs)
});