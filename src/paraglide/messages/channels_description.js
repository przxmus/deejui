/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channels_DescriptionInputs */

const en_channels_description = /** @type {(inputs: Channels_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Configure hardware slider mappings and calibration.`)
};

const pl_channels_description = /** @type {(inputs: Channels_DescriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skonfiguruj mapowania suwaków sprzętowych i kalibrację.`)
};

/**
* | output |
* | --- |
* | "Configure hardware slider mappings and calibration." |
*
* @param {Channels_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_description = /** @type {((inputs?: Channels_DescriptionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channels_DescriptionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channels_description(inputs)
	return pl_channels_description(inputs)
});