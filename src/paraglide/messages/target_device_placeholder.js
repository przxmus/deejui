/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Device_PlaceholderInputs */

const en_target_device_placeholder = /** @type {(inputs: Target_Device_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Device...`)
};

const pl_target_device_placeholder = /** @type {(inputs: Target_Device_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Urządzenie...`)
};

/**
* | output |
* | --- |
* | "Device..." |
*
* @param {Target_Device_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_device_placeholder = /** @type {((inputs?: Target_Device_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Device_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_device_placeholder(inputs)
	return pl_target_device_placeholder(inputs)
});