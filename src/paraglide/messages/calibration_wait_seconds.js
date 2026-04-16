/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ seconds: NonNullable<unknown> }} Calibration_Wait_SecondsInputs */

const en_calibration_wait_seconds = /** @type {(inputs: Calibration_Wait_SecondsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Wait ${i?.seconds}s`)
};

const pl_calibration_wait_seconds = /** @type {(inputs: Calibration_Wait_SecondsInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Czekaj ${i?.seconds}s`)
};

/**
* | output |
* | --- |
* | "Wait {seconds}s" |
*
* @param {Calibration_Wait_SecondsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_wait_seconds = /** @type {((inputs: Calibration_Wait_SecondsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Wait_SecondsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_wait_seconds(inputs)
	return pl_calibration_wait_seconds(inputs)
});