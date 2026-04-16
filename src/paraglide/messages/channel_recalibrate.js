/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_RecalibrateInputs */

const en_channel_recalibrate = /** @type {(inputs: Channel_RecalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recalibrate channel`)
};

const pl_channel_recalibrate = /** @type {(inputs: Channel_RecalibrateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Skalibruj kanał ponownie`)
};

/**
* | output |
* | --- |
* | "Recalibrate channel" |
*
* @param {Channel_RecalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_recalibrate = /** @type {((inputs?: Channel_RecalibrateInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_RecalibrateInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_recalibrate(inputs)
	return pl_channel_recalibrate(inputs)
});