/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_MonitorInputs */

const en_target_kind_monitor = /** @type {(inputs: Target_Kind_MonitorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Display brightness`)
};

const pl_target_kind_monitor = /** @type {(inputs: Target_Kind_MonitorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Jasność ekranu`)
};

/**
* | output |
* | --- |
* | "Display brightness" |
*
* @param {Target_Kind_MonitorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_monitor = /** @type {((inputs?: Target_Kind_MonitorInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MonitorInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_monitor(inputs)
	return pl_target_kind_monitor(inputs)
});