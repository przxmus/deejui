/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Show_AllInputs */

const en_target_show_all = /** @type {(inputs: Target_Show_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show all`)
};

const pl_target_show_all = /** @type {(inputs: Target_Show_AllInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pokaż wszystko`)
};

/**
* | output |
* | --- |
* | "Show all" |
*
* @param {Target_Show_AllInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all = /** @type {((inputs?: Target_Show_AllInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_AllInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_show_all(inputs)
	return pl_target_show_all(inputs)
});