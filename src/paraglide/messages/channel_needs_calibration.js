/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_Needs_CalibrationInputs */

const en_channel_needs_calibration = /** @type {(inputs: Channel_Needs_CalibrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Needs calibration`)
};

const pl_channel_needs_calibration = /** @type {(inputs: Channel_Needs_CalibrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wymaga kalibracji`)
};

/**
* | output |
* | --- |
* | "Needs calibration" |
*
* @param {Channel_Needs_CalibrationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_needs_calibration = /** @type {((inputs?: Channel_Needs_CalibrationInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Needs_CalibrationInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_needs_calibration(inputs)
	return pl_channel_needs_calibration(inputs)
});