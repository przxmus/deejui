/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Communication_PortInputs */

const en_settings_communication_port = /** @type {(inputs: Settings_Communication_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Communication port`)
};

const pl_settings_communication_port = /** @type {(inputs: Settings_Communication_PortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Port komunikacyjny`)
};

/**
* | output |
* | --- |
* | "Communication port" |
*
* @param {Settings_Communication_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_communication_port = /** @type {((inputs?: Settings_Communication_PortInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Communication_PortInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_communication_port(inputs)
	return pl_settings_communication_port(inputs)
});