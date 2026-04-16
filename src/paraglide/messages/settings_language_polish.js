/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Language_PolishInputs */

const en_settings_language_polish = /** @type {(inputs: Settings_Language_PolishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Polish`)
};

const pl_settings_language_polish = /** @type {(inputs: Settings_Language_PolishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Polski`)
};

/**
* | output |
* | --- |
* | "Polish" |
*
* @param {Settings_Language_PolishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_polish = /** @type {((inputs?: Settings_Language_PolishInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_PolishInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_language_polish(inputs)
	return pl_settings_language_polish(inputs)
});