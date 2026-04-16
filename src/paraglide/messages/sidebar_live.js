/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Sidebar_LiveInputs */

const en_sidebar_live = /** @type {(inputs: Sidebar_LiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Live`)
};

const pl_sidebar_live = /** @type {(inputs: Sidebar_LiveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktywny`)
};

/**
* | output |
* | --- |
* | "Live" |
*
* @param {Sidebar_LiveInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_live = /** @type {((inputs?: Sidebar_LiveInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_LiveInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_sidebar_live(inputs)
	return pl_sidebar_live(inputs)
});