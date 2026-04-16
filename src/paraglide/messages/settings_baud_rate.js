/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Baud_RateInputs */

const en_settings_baud_rate = /** @type {(inputs: Settings_Baud_RateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Baud rate`)
};

const pl_settings_baud_rate = /** @type {(inputs: Settings_Baud_RateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prędkość transmisji`)
};

/**
* | output |
* | --- |
* | "Baud rate" |
*
* @param {Settings_Baud_RateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_baud_rate = /** @type {((inputs?: Settings_Baud_RateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Baud_RateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_baud_rate(inputs)
	return pl_settings_baud_rate(inputs)
});