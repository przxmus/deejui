/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_Name_PlaceholderInputs */

const en_channel_name_placeholder = /** @type {(inputs: Channel_Name_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Channel name`)
};

const pl_channel_name_placeholder = /** @type {(inputs: Channel_Name_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nazwa kanału`)
};

/**
* | output |
* | --- |
* | "Channel name" |
*
* @param {Channel_Name_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_placeholder = /** @type {((inputs?: Channel_Name_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Name_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_name_placeholder(inputs)
	return pl_channel_name_placeholder(inputs)
});