/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_Output_DeviceInputs */

const en_target_kind_output_device = /** @type {(inputs: Target_Kind_Output_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Output device`)
};

const pl_target_kind_output_device = /** @type {(inputs: Target_Kind_Output_DeviceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie wyjściowe`)
};

/**
* | output |
* | --- |
* | "Output device" |
*
* @param {Target_Kind_Output_DeviceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_output_device = /** @type {((inputs?: Target_Kind_Output_DeviceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_Output_DeviceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_output_device(inputs)
	return pl_target_kind_output_device(inputs)
});