/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Invert_Sliders_LabelInputs */

const en_settings_invert_sliders_label = /** @type {(inputs: Settings_Invert_Sliders_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Invert hardware sliders`)
};

const pl_settings_invert_sliders_label = /** @type {(inputs: Settings_Invert_Sliders_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odwróć suwaki sprzętowe`)
};

/**
* | output |
* | --- |
* | "Invert hardware sliders" |
*
* @param {Settings_Invert_Sliders_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_invert_sliders_label = /** @type {((inputs?: Settings_Invert_Sliders_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Invert_Sliders_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_invert_sliders_label(inputs)
	return pl_settings_invert_sliders_label(inputs)
});