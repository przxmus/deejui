/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Target_Kind_MicrophoneInputs */

const en_target_kind_microphone = /** @type {(inputs: Target_Kind_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Microphone`)
};

const pl_target_kind_microphone = /** @type {(inputs: Target_Kind_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mikrofon`)
};

/**
* | output |
* | --- |
* | "Microphone" |
*
* @param {Target_Kind_MicrophoneInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_microphone = /** @type {((inputs?: Target_Kind_MicrophoneInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Target_Kind_MicrophoneInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_target_kind_microphone(inputs)
	return pl_target_kind_microphone(inputs)
});