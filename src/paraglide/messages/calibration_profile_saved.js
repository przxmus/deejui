/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_Profile_SavedInputs */

const en_calibration_profile_saved = /** @type {(inputs: Calibration_Profile_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Profile saved successfully. Hardware mapping is now active.`)
};

const pl_calibration_profile_saved = /** @type {(inputs: Calibration_Profile_SavedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Profil zapisany. Mapowanie sprzętu jest teraz aktywne.`)
};

/**
* | output |
* | --- |
* | "Profile saved successfully. Hardware mapping is now active." |
*
* @param {Calibration_Profile_SavedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_profile_saved = /** @type {((inputs?: Calibration_Profile_SavedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_Profile_SavedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_profile_saved(inputs)
	return pl_calibration_profile_saved(inputs)
});