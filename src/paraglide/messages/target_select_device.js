/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Select_DeviceInputs */

const en_target_select_device = /** @type {(inputs: Target_Select_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Select device`)
};

const pl_target_select_device = /** @type {(inputs: Target_Select_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz urządzenie`)
};

/**
* | output |
* | --- |
* | "Select device" |
*
* @param {Target_Select_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_device = /** @type {((inputs?: Target_Select_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Select_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_select_device(inputs)
	return pl_target_select_device(inputs)
});