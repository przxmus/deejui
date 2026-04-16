/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_ScanningInputs */

const en_settings_scanning = /** @type {(inputs: Settings_ScanningInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Scanning...`)
};

const pl_settings_scanning = /** @type {(inputs: Settings_ScanningInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skanowanie...`)
};

/**
* | output |
* | --- |
* | "Scanning..." |
*
* @param {Settings_ScanningInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_scanning = /** @type {((inputs?: Settings_ScanningInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_ScanningInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_scanning(inputs)
	return pl_settings_scanning(inputs)
});