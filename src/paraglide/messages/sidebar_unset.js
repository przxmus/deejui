/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Sidebar_UnsetInputs */

const en_sidebar_unset = /** @type {(inputs: Sidebar_UnsetInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Unset`)
};

const pl_sidebar_unset = /** @type {(inputs: Sidebar_UnsetInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nie ustawiono`)
};

/**
* | output |
* | --- |
* | "Unset" |
*
* @param {Sidebar_UnsetInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_unset = /** @type {((inputs?: Sidebar_UnsetInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Sidebar_UnsetInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_sidebar_unset(inputs)
	return pl_sidebar_unset(inputs)
});