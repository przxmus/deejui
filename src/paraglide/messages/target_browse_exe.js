/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Browse_ExeInputs */

const en_target_browse_exe = /** @type {(inputs: Target_Browse_ExeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Browse .exe`)
};

const pl_target_browse_exe = /** @type {(inputs: Target_Browse_ExeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz .exe`)
};

/**
* | output |
* | --- |
* | "Browse .exe" |
*
* @param {Target_Browse_ExeInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_exe = /** @type {((inputs?: Target_Browse_ExeInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Browse_ExeInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_browse_exe(inputs)
	return pl_target_browse_exe(inputs)
});