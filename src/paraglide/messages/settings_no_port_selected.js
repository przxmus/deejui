/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_No_Port_SelectedInputs */

const en_settings_no_port_selected = /** @type {(inputs: Settings_No_Port_SelectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No port selected`)
};

const pl_settings_no_port_selected = /** @type {(inputs: Settings_No_Port_SelectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nie wybrano portu`)
};

/**
* | output |
* | --- |
* | "No port selected" |
*
* @param {Settings_No_Port_SelectedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_no_port_selected = /** @type {((inputs?: Settings_No_Port_SelectedInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_No_Port_SelectedInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_no_port_selected(inputs)
	return pl_settings_no_port_selected(inputs)
});