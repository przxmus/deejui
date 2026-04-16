/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Confirm_PositionInputs */

const en_calibration_confirm_position = /** @type {(inputs: Calibration_Confirm_PositionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Confirm position`)
};

const pl_calibration_confirm_position = /** @type {(inputs: Calibration_Confirm_PositionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Potwierdź pozycję`)
};

/**
* | output |
* | --- |
* | "Confirm position" |
*
* @param {Calibration_Confirm_PositionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_confirm_position = /** @type {((inputs?: Calibration_Confirm_PositionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Confirm_PositionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_confirm_position(inputs)
	return pl_calibration_confirm_position(inputs)
});