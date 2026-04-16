/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ number: NonNullable<unknown> }} Channel_Name_AriaInputs */

const en_channel_name_aria = /** @type {(inputs: Channel_Name_AriaInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Channel name ${i?.number}`)
};

const pl_channel_name_aria = /** @type {(inputs: Channel_Name_AriaInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Nazwa kanału ${i?.number}`)
};

/**
* | output |
* | --- |
* | "Channel name {number}" |
*
* @param {Channel_Name_AriaInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_aria = /** @type {((inputs: Channel_Name_AriaInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Name_AriaInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_name_aria(inputs)
	return pl_channel_name_aria(inputs)
});