/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Invert_Sliders_DescInputs */

const en_settings_invert_sliders_desc = /** @type {(inputs: Settings_Invert_Sliders_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Flip the read direction of incoming physical sliders.`)
};

const pl_settings_invert_sliders_desc = /** @type {(inputs: Settings_Invert_Sliders_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odwróć kierunek odczytu fizycznych suwaków.`)
};

/**
* | output |
* | --- |
* | "Flip the read direction of incoming physical sliders." |
*
* @param {Settings_Invert_Sliders_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_invert_sliders_desc = /** @type {((inputs?: Settings_Invert_Sliders_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Invert_Sliders_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_invert_sliders_desc(inputs)
	return pl_settings_invert_sliders_desc(inputs)
});