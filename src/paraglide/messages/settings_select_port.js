/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Select_PortInputs */

const en_settings_select_port = /** @type {(inputs: Settings_Select_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Select port...`)
};

const pl_settings_select_port = /** @type {(inputs: Settings_Select_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wybierz port...`)
};

/**
* | output |
* | --- |
* | "Select port..." |
*
* @param {Settings_Select_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_select_port = /** @type {((inputs?: Settings_Select_PortInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Select_PortInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_select_port(inputs)
	return pl_settings_select_port(inputs)
});