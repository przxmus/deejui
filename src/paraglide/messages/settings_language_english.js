/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Language_EnglishInputs */

const en_settings_language_english = /** @type {(inputs: Settings_Language_EnglishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`English`)
};

const pl_settings_language_english = /** @type {(inputs: Settings_Language_EnglishInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Angielski`)
};

/**
* | output |
* | --- |
* | "English" |
*
* @param {Settings_Language_EnglishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_english = /** @type {((inputs?: Settings_Language_EnglishInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_EnglishInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_language_english(inputs)
	return pl_settings_language_english(inputs)
});