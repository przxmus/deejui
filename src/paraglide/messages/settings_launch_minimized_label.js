/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Launch_Minimized_LabelInputs */

const en_settings_launch_minimized_label = /** @type {(inputs: Settings_Launch_Minimized_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Launch minimized`)
};

const pl_settings_launch_minimized_label = /** @type {(inputs: Settings_Launch_Minimized_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Uruchamiaj zminimalizowane`)
};

/**
* | output |
* | --- |
* | "Launch minimized" |
*
* @param {Settings_Launch_Minimized_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_minimized_label = /** @type {((inputs?: Settings_Launch_Minimized_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Launch_Minimized_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_launch_minimized_label(inputs)
	return pl_settings_launch_minimized_label(inputs)
});