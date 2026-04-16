/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_SavingInputs */

const en_calibration_saving = /** @type {(inputs: Calibration_SavingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Finalizing profile...`)
};

const pl_calibration_saving = /** @type {(inputs: Calibration_SavingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Finalizowanie profilu...`)
};

/**
* | output |
* | --- |
* | "Finalizing profile..." |
*
* @param {Calibration_SavingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_saving = /** @type {((inputs?: Calibration_SavingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_SavingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_saving(inputs)
	return pl_calibration_saving(inputs)
});