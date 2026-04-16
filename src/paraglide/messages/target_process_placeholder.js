/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Process_PlaceholderInputs */

const en_target_process_placeholder = /** @type {(inputs: Target_Process_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Process...`)
};

const pl_target_process_placeholder = /** @type {(inputs: Target_Process_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Proces...`)
};

/**
* | output |
* | --- |
* | "Process..." |
*
* @param {Target_Process_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_process_placeholder = /** @type {((inputs?: Target_Process_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Process_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_process_placeholder(inputs)
	return pl_target_process_placeholder(inputs)
});