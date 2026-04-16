/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ target: NonNullable<unknown> }} Target_Remove_NamedInputs */

const en_target_remove_named = /** @type {(inputs: Target_Remove_NamedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove target ${i?.target}`)
};

const pl_target_remove_named = /** @type {(inputs: Target_Remove_NamedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Usuń cel ${i?.target}`)
};

/**
* | output |
* | --- |
* | "Remove target {target}" |
*
* @param {Target_Remove_NamedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_remove_named = /** @type {((inputs: Target_Remove_NamedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Remove_NamedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_remove_named(inputs)
	return pl_target_remove_named(inputs)
});