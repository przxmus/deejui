/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Settings_Language_LabelInputs */

const en_settings_language_label = /** @type {(inputs: Settings_Language_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`App language`)
};

const pl_settings_language_label = /** @type {(inputs: Settings_Language_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Język aplikacji`)
};

/**
* | output |
* | --- |
* | "App language" |
*
* @param {Settings_Language_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_label = /** @type {((inputs?: Settings_Language_LabelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Settings_Language_LabelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_settings_language_label(inputs)
	return pl_settings_language_label(inputs)
});