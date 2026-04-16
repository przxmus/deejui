/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Launch_On_Boot_DescInputs */

const en_settings_launch_on_boot_desc = /** @type {(inputs: Settings_Launch_On_Boot_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatically start Deej UI when you log in.`)
};

const pl_settings_launch_on_boot_desc = /** @type {(inputs: Settings_Launch_On_Boot_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatycznie uruchamiaj Deej UI po zalogowaniu.`)
};

/**
* | output |
* | --- |
* | "Automatically start Deej UI when you log in." |
*
* @param {Settings_Launch_On_Boot_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_desc = /** @type {((inputs?: Settings_Launch_On_Boot_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_On_Boot_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_launch_on_boot_desc(inputs)
	return pl_settings_launch_on_boot_desc(inputs)
});