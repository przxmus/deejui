/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_System_BehaviorInputs */

const en_settings_system_behavior = /** @type {(inputs: Settings_System_BehaviorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`System behavior`)
};

const pl_settings_system_behavior = /** @type {(inputs: Settings_System_BehaviorInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zachowanie systemu`)
};

/**
* | output |
* | --- |
* | "System behavior" |
*
* @param {Settings_System_BehaviorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_system_behavior = /** @type {((inputs?: Settings_System_BehaviorInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_System_BehaviorInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_system_behavior(inputs)
	return pl_settings_system_behavior(inputs)
});