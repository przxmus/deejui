/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Show_All_AssignedInputs */

const en_target_show_all_assigned = /** @type {(inputs: Target_Show_All_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show all assigned targets`)
};

const pl_target_show_all_assigned = /** @type {(inputs: Target_Show_All_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż wszystkie przypisane cele`)
};

/**
* | output |
* | --- |
* | "Show all assigned targets" |
*
* @param {Target_Show_All_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_assigned = /** @type {((inputs?: Target_Show_All_AssignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_All_AssignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_show_all_assigned(inputs)
	return pl_target_show_all_assigned(inputs)
});