/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Sidebar_Active_CountInputs */

const en_sidebar_active_count = /** @type {(inputs: Sidebar_Active_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} active`)
};

const pl_sidebar_active_count = /** @type {(inputs: Sidebar_Active_CountInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.count} aktywne`)
};

/**
* | output |
* | --- |
* | "{count} active" |
*
* @param {Sidebar_Active_CountInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_active_count = /** @type {((inputs: Sidebar_Active_CountInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_Active_CountInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_sidebar_active_count(inputs)
	return pl_sidebar_active_count(inputs)
});