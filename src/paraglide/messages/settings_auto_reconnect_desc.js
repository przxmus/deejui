/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Auto_Reconnect_DescInputs */

const en_settings_auto_reconnect_desc = /** @type {(inputs: Settings_Auto_Reconnect_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Attempt to recover connection upon dropout.`)
};

const pl_settings_auto_reconnect_desc = /** @type {(inputs: Settings_Auto_Reconnect_DescInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Próbuj odzyskać połączenie po jego zerwaniu.`)
};

/**
* | output |
* | --- |
* | "Attempt to recover connection upon dropout." |
*
* @param {Settings_Auto_Reconnect_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_auto_reconnect_desc = /** @type {((inputs?: Settings_Auto_Reconnect_DescInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Auto_Reconnect_DescInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_auto_reconnect_desc(inputs)
	return pl_settings_auto_reconnect_desc(inputs)
});