/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Unmapped_ExclusionsInputs */

const en_settings_unmapped_exclusions = /** @type {(inputs: Settings_Unmapped_ExclusionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unmapped exclusions (one per line)`)
};

const pl_settings_unmapped_exclusions = /** @type {(inputs: Settings_Unmapped_ExclusionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wykluczenia bez mapowania (jedno na linię)`)
};

/**
* | output |
* | --- |
* | "Unmapped exclusions (one per line)" |
*
* @param {Settings_Unmapped_ExclusionsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_unmapped_exclusions = /** @type {((inputs?: Settings_Unmapped_ExclusionsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Unmapped_ExclusionsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_unmapped_exclusions(inputs)
	return pl_settings_unmapped_exclusions(inputs)
});