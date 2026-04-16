/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_CalibrateInputs */

const en_channel_calibrate = /** @type {(inputs: Channel_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Calibrate channel`)
};

const pl_channel_calibrate = /** @type {(inputs: Channel_CalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skalibruj kanał`)
};

/**
* | output |
* | --- |
* | "Calibrate channel" |
*
* @param {Channel_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_calibrate = /** @type {((inputs?: Channel_CalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_CalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_calibrate(inputs)
	return pl_channel_calibrate(inputs)
});