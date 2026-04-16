/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Select_ProcessInputs */

const en_target_select_process = /** @type {(inputs: Target_Select_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Select process`)
};

const pl_target_select_process = /** @type {(inputs: Target_Select_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz proces`)
};

/**
* | output |
* | --- |
* | "Select process" |
*
* @param {Target_Select_ProcessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_process = /** @type {((inputs?: Target_Select_ProcessInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_ProcessInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_select_process(inputs)
	return pl_target_select_process(inputs)
});