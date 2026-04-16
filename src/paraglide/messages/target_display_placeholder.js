/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Display_PlaceholderInputs */

const en_target_display_placeholder = /** @type {(inputs: Target_Display_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Display...`)
};

const pl_target_display_placeholder = /** @type {(inputs: Target_Display_PlaceholderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ekran...`)
};

/**
* | output |
* | --- |
* | "Display..." |
*
* @param {Target_Display_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display_placeholder = /** @type {((inputs?: Target_Display_PlaceholderInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Display_PlaceholderInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_display_placeholder(inputs)
	return pl_target_display_placeholder(inputs)
});