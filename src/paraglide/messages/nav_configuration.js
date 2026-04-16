/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_ConfigurationInputs */

const en_nav_configuration = /** @type {(inputs: Nav_ConfigurationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Configuration`)
};

const pl_nav_configuration = /** @type {(inputs: Nav_ConfigurationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Konfiguracja`)
};

/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Nav_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const nav_configuration = /** @type {((inputs?: Nav_ConfigurationInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_ConfigurationInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_nav_configuration(inputs)
	return pl_nav_configuration(inputs)
});