/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ number: NonNullable<unknown> }} Calibration_ChannelInputs */

const en_calibration_channel = /** @type {(inputs: Calibration_ChannelInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Channel ${i?.number}`)
};

const pl_calibration_channel = /** @type {(inputs: Calibration_ChannelInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Kanał ${i?.number}`)
};

/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Calibration_ChannelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_channel = /** @type {((inputs: Calibration_ChannelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Calibration_ChannelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_calibration_channel(inputs)
	return pl_calibration_channel(inputs)
});