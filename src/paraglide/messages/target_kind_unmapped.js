/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_UnmappedInputs */

const en_target_kind_unmapped = /** @type {(inputs: Target_Kind_UnmappedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unmapped apps`)
};

const pl_target_kind_unmapped = /** @type {(inputs: Target_Kind_UnmappedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aplikacje bez mapowania`)
};

/**
* | output |
* | --- |
* | "Unmapped apps" |
*
* @param {Target_Kind_UnmappedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_unmapped = /** @type {((inputs?: Target_Kind_UnmappedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_UnmappedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_unmapped(inputs)
	return pl_target_kind_unmapped(inputs)
});