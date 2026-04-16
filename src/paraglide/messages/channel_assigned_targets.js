/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_Assigned_TargetsInputs */

const en_channel_assigned_targets = /** @type {(inputs: Channel_Assigned_TargetsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Assigned targets`)
};

const pl_channel_assigned_targets = /** @type {(inputs: Channel_Assigned_TargetsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Przypisane cele`)
};

/**
* | output |
* | --- |
* | "Assigned targets" |
*
* @param {Channel_Assigned_TargetsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_assigned_targets = /** @type {((inputs?: Channel_Assigned_TargetsInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Assigned_TargetsInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_assigned_targets(inputs)
	return pl_channel_assigned_targets(inputs)
});