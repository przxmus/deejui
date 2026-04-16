/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_MasterInputs */

const en_target_kind_master = /** @type {(inputs: Target_Kind_MasterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Master`)
};

const pl_target_kind_master = /** @type {(inputs: Target_Kind_MasterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Główny`)
};

/**
* | output |
* | --- |
* | "Master" |
*
* @param {Target_Kind_MasterInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_master = /** @type {((inputs?: Target_Kind_MasterInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MasterInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_master(inputs)
	return pl_target_kind_master(inputs)
});