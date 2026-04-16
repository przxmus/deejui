/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Hardware_InterfaceInputs */

const en_settings_hardware_interface = /** @type {(inputs: Settings_Hardware_InterfaceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hardware interface`)
};

const pl_settings_hardware_interface = /** @type {(inputs: Settings_Hardware_InterfaceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Interfejs sprzętowy`)
};

/**
* | output |
* | --- |
* | "Hardware interface" |
*
* @param {Settings_Hardware_InterfaceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_hardware_interface = /** @type {((inputs?: Settings_Hardware_InterfaceInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Hardware_InterfaceInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_hardware_interface(inputs)
	return pl_settings_hardware_interface(inputs)
});