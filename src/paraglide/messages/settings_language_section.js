/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Language_SectionInputs */

const en_settings_language_section = /** @type {(inputs: Settings_Language_SectionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Language`)
};

const pl_settings_language_section = /** @type {(inputs: Settings_Language_SectionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Język`)
};

/**
* | output |
* | --- |
* | "Language" |
*
* @param {Settings_Language_SectionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_section = /** @type {((inputs?: Settings_Language_SectionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_SectionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_language_section(inputs)
	return pl_settings_language_section(inputs)
});