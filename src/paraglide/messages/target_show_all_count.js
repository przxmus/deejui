/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Target_Show_All_CountInputs */

const en_target_show_all_count = /** @type {(inputs: Target_Show_All_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Show all (${i?.count})`)
};

const pl_target_show_all_count = /** @type {(inputs: Target_Show_All_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pokaż wszystko (${i?.count})`)
};

/**
* | output |
* | --- |
* | "Show all ({count})" |
*
* @param {Target_Show_All_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_count = /** @type {((inputs: Target_Show_All_CountInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Show_All_CountInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_show_all_count(inputs)
	return pl_target_show_all_count(inputs)
});