/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Sidebar_ChannelsInputs */

const en_sidebar_channels = /** @type {(inputs: Sidebar_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Channels`)
};

const pl_sidebar_channels = /** @type {(inputs: Sidebar_ChannelsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kanały`)
};

/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Sidebar_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_channels = /** @type {((inputs?: Sidebar_ChannelsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_ChannelsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_sidebar_channels(inputs)
	return pl_sidebar_channels(inputs)
});