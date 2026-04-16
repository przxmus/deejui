/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Channel_Output_LevelInputs */

const en_channel_output_level = /** @type {(inputs: Channel_Output_LevelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Output level`)
};

const pl_channel_output_level = /** @type {(inputs: Channel_Output_LevelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Poziom wyjścia`)
};

/**
* | output |
* | --- |
* | "Output level" |
*
* @param {Channel_Output_LevelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_output_level = /** @type {((inputs?: Channel_Output_LevelInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Channel_Output_LevelInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_channel_output_level(inputs)
	return pl_channel_output_level(inputs)
});