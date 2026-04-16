/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ version: NonNullable<unknown> }} Update_VersionInputs */

const en_update_version = /** @type {(inputs: Update_VersionInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Version v${i?.version}`)
};

const pl_update_version = /** @type {(inputs: Update_VersionInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Wersja v${i?.version}`)
};

/**
* | output |
* | --- |
* | "Version v{version}" |
*
* @param {Update_VersionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_version = /** @type {((inputs: Update_VersionInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_VersionInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_update_version(inputs)
	return pl_update_version(inputs)
});