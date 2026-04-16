/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Launch_On_Boot_LabelInputs */

const en_settings_launch_on_boot_label = /** @type {(inputs: Settings_Launch_On_Boot_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Launch on system boot`)
};

const pl_settings_launch_on_boot_label = /** @type {(inputs: Settings_Launch_On_Boot_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uruchamiaj przy starcie systemu`)
};

/**
* | output |
* | --- |
* | "Launch on system boot" |
*
* @param {Settings_Launch_On_Boot_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_label = /** @type {((inputs?: Settings_Launch_On_Boot_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_On_Boot_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_launch_on_boot_label(inputs)
	return pl_settings_launch_on_boot_label(inputs)
});