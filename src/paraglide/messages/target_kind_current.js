/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_CurrentInputs */

const en_target_kind_current = /** @type {(inputs: Target_Kind_CurrentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Current window`)
};

const pl_target_kind_current = /** @type {(inputs: Target_Kind_CurrentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktywne okno`)
};

/**
* | output |
* | --- |
* | "Current window" |
*
* @param {Target_Kind_CurrentInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_current = /** @type {((inputs?: Target_Kind_CurrentInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_CurrentInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_current(inputs)
	return pl_target_kind_current(inputs)
});