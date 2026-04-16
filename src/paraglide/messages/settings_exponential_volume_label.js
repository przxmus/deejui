/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Exponential_Volume_LabelInputs */

const en_settings_exponential_volume_label = /** @type {(inputs: Settings_Exponential_Volume_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Exponential volume curve`)
};

const pl_settings_exponential_volume_label = /** @type {(inputs: Settings_Exponential_Volume_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wykładnicza krzywa głośności`)
};

/**
* | output |
* | --- |
* | "Exponential volume curve" |
*
* @param {Settings_Exponential_Volume_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_label = /** @type {((inputs?: Settings_Exponential_Volume_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Exponential_Volume_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_exponential_volume_label(inputs)
	return pl_settings_exponential_volume_label(inputs)
});