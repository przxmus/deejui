/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_DisplayInputs */

const en_target_display = /** @type {(inputs: Target_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Display`)
};

const pl_target_display = /** @type {(inputs: Target_DisplayInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ekran`)
};

/**
* | output |
* | --- |
* | "Display" |
*
* @param {Target_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display = /** @type {((inputs?: Target_DisplayInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_DisplayInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_display(inputs)
	return pl_target_display(inputs)
});