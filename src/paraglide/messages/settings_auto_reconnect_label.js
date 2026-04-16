/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Auto_Reconnect_LabelInputs */

const en_settings_auto_reconnect_label = /** @type {(inputs: Settings_Auto_Reconnect_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Auto-reconnect`)
};

const pl_settings_auto_reconnect_label = /** @type {(inputs: Settings_Auto_Reconnect_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Automatyczne ponowne łączenie`)
};

/**
* | output |
* | --- |
* | "Auto-reconnect" |
*
* @param {Settings_Auto_Reconnect_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_auto_reconnect_label = /** @type {((inputs?: Settings_Auto_Reconnect_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Auto_Reconnect_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_auto_reconnect_label(inputs)
	return pl_settings_auto_reconnect_label(inputs)
});