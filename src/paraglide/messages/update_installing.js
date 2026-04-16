/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Update_InstallingInputs */

const en_update_installing = /** @type {(inputs: Update_InstallingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Installing update...`)
};

const pl_update_installing = /** @type {(inputs: Update_InstallingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Instalowanie aktualizacji...`)
};

/**
* | output |
* | --- |
* | "Installing update..." |
*
* @param {Update_InstallingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_installing = /** @type {((inputs?: Update_InstallingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_InstallingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_update_installing(inputs)
	return pl_update_installing(inputs)
});