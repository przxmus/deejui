/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Show_Less_AssignedInputs */

const en_target_show_less_assigned = /** @type {(inputs: Target_Show_Less_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show less assigned targets`)
};

const pl_target_show_less_assigned = /** @type {(inputs: Target_Show_Less_AssignedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż mniej przypisanych celów`)
};

/**
* | output |
* | --- |
* | "Show less assigned targets" |
*
* @param {Target_Show_Less_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_less_assigned = /** @type {((inputs?: Target_Show_Less_AssignedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_Less_AssignedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_show_less_assigned(inputs)
	return pl_target_show_less_assigned(inputs)
});