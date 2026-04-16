/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Update_UpdatingInputs */

const en_update_updating = /** @type {(inputs: Update_UpdatingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Updating...`)
};

const pl_update_updating = /** @type {(inputs: Update_UpdatingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aktualizowanie...`)
};

/**
* | output |
* | --- |
* | "Updating..." |
*
* @param {Update_UpdatingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_updating = /** @type {((inputs?: Update_UpdatingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_UpdatingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_update_updating(inputs)
	return pl_update_updating(inputs)
});