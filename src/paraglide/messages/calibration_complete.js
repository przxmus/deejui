/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_CompleteInputs */

const en_calibration_complete = /** @type {(inputs: Calibration_CompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Calibration complete.`)
};

const pl_calibration_complete = /** @type {(inputs: Calibration_CompleteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibracja zakończona.`)
};

/**
* | output |
* | --- |
* | "Calibration complete." |
*
* @param {Calibration_CompleteInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_complete = /** @type {((inputs?: Calibration_CompleteInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_CompleteInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_complete(inputs)
	return pl_calibration_complete(inputs)
});