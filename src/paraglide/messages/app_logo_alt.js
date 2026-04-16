/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} App_Logo_AltInputs */

const en_app_logo_alt = /** @type {(inputs: App_Logo_AltInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deej UI logo`)
};

const pl_app_logo_alt = /** @type {(inputs: App_Logo_AltInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Logo Deej UI`)
};

/**
* | output |
* | --- |
* | "Deej UI logo" |
*
* @param {App_Logo_AltInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_logo_alt = /** @type {((inputs?: App_Logo_AltInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<App_Logo_AltInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_app_logo_alt(inputs)
	return pl_app_logo_alt(inputs)
});