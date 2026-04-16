/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ number: NonNullable<unknown> }} Channel_Fallback_NameInputs */

const en_channel_fallback_name = /** @type {(inputs: Channel_Fallback_NameInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Channel ${i?.number}`)
};

const pl_channel_fallback_name = /** @type {(inputs: Channel_Fallback_NameInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Kanał ${i?.number}`)
};

/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Channel_Fallback_NameInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_fallback_name = /** @type {((inputs: Channel_Fallback_NameInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Fallback_NameInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_fallback_name(inputs)
	return pl_channel_fallback_name(inputs)
});