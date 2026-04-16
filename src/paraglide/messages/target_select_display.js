/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Select_DisplayInputs */

const en_target_select_display = /** @type {(inputs: Target_Select_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Select display`)
};

const pl_target_select_display = /** @type {(inputs: Target_Select_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz ekran`)
};

/**
* | output |
* | --- |
* | "Select display" |
*
* @param {Target_Select_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_display = /** @type {((inputs?: Target_Select_DisplayInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_DisplayInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_select_display(inputs)
	return pl_target_select_display(inputs)
});