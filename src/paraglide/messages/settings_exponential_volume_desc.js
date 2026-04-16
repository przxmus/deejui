/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Exponential_Volume_DescInputs */

const en_settings_exponential_volume_desc = /** @type {(inputs: Settings_Exponential_Volume_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Provides finer precision at lower volumes.`)
};

const pl_settings_exponential_volume_desc = /** @type {(inputs: Settings_Exponential_Volume_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zapewnia większą precyzję przy niższej głośności.`)
};

/**
* | output |
* | --- |
* | "Provides finer precision at lower volumes." |
*
* @param {Settings_Exponential_Volume_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_desc = /** @type {((inputs?: Settings_Exponential_Volume_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Exponential_Volume_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_exponential_volume_desc(inputs)
	return pl_settings_exponential_volume_desc(inputs)
});