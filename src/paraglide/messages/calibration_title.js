/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_TitleInputs */

const en_calibration_title = /** @type {(inputs: Calibration_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hardware calibration`)
};

const pl_calibration_title = /** @type {(inputs: Calibration_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibracja sprzętu`)
};

/**
* | output |
* | --- |
* | "Hardware calibration" |
*
* @param {Calibration_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_title = /** @type {((inputs?: Calibration_TitleInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_TitleInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_title(inputs)
	return pl_calibration_title(inputs)
});