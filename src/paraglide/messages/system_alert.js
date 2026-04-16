/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} System_AlertInputs */

const en_system_alert = /** @type {(inputs: System_AlertInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`System alert`)
};

const pl_system_alert = /** @type {(inputs: System_AlertInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Alert systemowy`)
};

/**
* | output |
* | --- |
* | "System alert" |
*
* @param {System_AlertInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const system_alert = /** @type {((inputs?: System_AlertInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<System_AlertInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_system_alert(inputs)
	return pl_system_alert(inputs)
});