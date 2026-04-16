/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Update_InstallInputs */

const en_update_install = /** @type {(inputs: Update_InstallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Install update`)
};

const pl_update_install = /** @type {(inputs: Update_InstallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zainstaluj aktualizację`)
};

/**
* | output |
* | --- |
* | "Install update" |
*
* @param {Update_InstallInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_install = /** @type {((inputs?: Update_InstallInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_InstallInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_update_install(inputs)
	return pl_update_install(inputs)
});