/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Browse_ExecutableInputs */

const en_target_browse_executable = /** @type {(inputs: Target_Browse_ExecutableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Browse executable file`)
};

const pl_target_browse_executable = /** @type {(inputs: Target_Browse_ExecutableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wskaż plik wykonywalny`)
};

/**
* | output |
* | --- |
* | "Browse executable file" |
*
* @param {Target_Browse_ExecutableInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_executable = /** @type {((inputs?: Target_Browse_ExecutableInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Browse_ExecutableInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_browse_executable(inputs)
	return pl_target_browse_executable(inputs)
});