/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Launch_Minimized_DescInputs */

const en_settings_launch_minimized_desc = /** @type {(inputs: Settings_Launch_Minimized_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Start silently in the system tray.`)
};

const pl_settings_launch_minimized_desc = /** @type {(inputs: Settings_Launch_Minimized_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Startuj po cichu w zasobniku systemowym.`)
};

/**
* | output |
* | --- |
* | "Start silently in the system tray." |
*
* @param {Settings_Launch_Minimized_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_minimized_desc = /** @type {((inputs?: Settings_Launch_Minimized_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_Minimized_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_launch_minimized_desc(inputs)
	return pl_settings_launch_minimized_desc(inputs)
});