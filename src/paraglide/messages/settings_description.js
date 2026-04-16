/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_DescriptionInputs */

const en_settings_description = /** @type {(inputs: Settings_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Manage core system behavior and serial connectivity.`)
};

const pl_settings_description = /** @type {(inputs: Settings_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zarządzaj podstawowym działaniem systemu i łącznością szeregową.`)
};

/**
* | output |
* | --- |
* | "Manage core system behavior and serial connectivity." |
*
* @param {Settings_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_description = /** @type {((inputs?: Settings_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_description(inputs)
	return pl_settings_description(inputs)
});