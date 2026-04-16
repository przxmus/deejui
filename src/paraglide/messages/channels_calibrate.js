/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channels_CalibrateInputs */

const en_channels_calibrate = /** @type {(inputs: Channels_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Calibrate`)
};

const pl_channels_calibrate = /** @type {(inputs: Channels_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kalibruj`)
};

/**
* | output |
* | --- |
* | "Calibrate" |
*
* @param {Channels_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_calibrate = /** @type {((inputs?: Channels_CalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channels_CalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channels_calibrate(inputs)
	return pl_channels_calibrate(inputs)
});