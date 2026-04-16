/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_ProcessInputs */

const en_target_kind_process = /** @type {(inputs: Target_Kind_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Process (.exe)`)
};

const pl_target_kind_process = /** @type {(inputs: Target_Kind_ProcessInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proces (.exe)`)
};

/**
* | output |
* | --- |
* | "Process (.exe)" |
*
* @param {Target_Kind_ProcessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_process = /** @type {((inputs?: Target_Kind_ProcessInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_ProcessInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_process(inputs)
	return pl_target_kind_process(inputs)
});