/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_UnassignedInputs */

const en_channel_unassigned = /** @type {(inputs: Channel_UnassignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unassigned`)
};

const pl_channel_unassigned = /** @type {(inputs: Channel_UnassignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nieprzypisany`)
};

/**
* | output |
* | --- |
* | "Unassigned" |
*
* @param {Channel_UnassignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_unassigned = /** @type {((inputs?: Channel_UnassignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_UnassignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_unassigned(inputs)
	return pl_channel_unassigned(inputs)
});