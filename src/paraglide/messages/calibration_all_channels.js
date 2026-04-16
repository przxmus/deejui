/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Calibration_All_ChannelsInputs */

const en_calibration_all_channels = /** @type {(inputs: Calibration_All_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`All channels`)
};

const pl_calibration_all_channels = /** @type {(inputs: Calibration_All_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wszystkie kanały`)
};

/**
* | output |
* | --- |
* | "All channels" |
*
* @param {Calibration_All_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_all_channels = /** @type {((inputs?: Calibration_All_ChannelsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_All_ChannelsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_all_channels(inputs)
	return pl_calibration_all_channels(inputs)
});