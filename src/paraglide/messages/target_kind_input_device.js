/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_Input_DeviceInputs */

const en_target_kind_input_device = /** @type {(inputs: Target_Kind_Input_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Input device`)
};

const pl_target_kind_input_device = /** @type {(inputs: Target_Kind_Input_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie wejściowe`)
};

/**
* | output |
* | --- |
* | "Input device" |
*
* @param {Target_Kind_Input_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_input_device = /** @type {((inputs?: Target_Kind_Input_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_Input_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_input_device(inputs)
	return pl_target_kind_input_device(inputs)
});