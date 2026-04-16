/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Initializing_HardwareInputs */

const en_initializing_hardware = /** @type {(inputs: Initializing_HardwareInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Initializing hardware`)
};

const pl_initializing_hardware = /** @type {(inputs: Initializing_HardwareInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inicjalizacja sprzętu`)
};

/**
* | output |
* | --- |
* | "Initializing hardware" |
*
* @param {Initializing_HardwareInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const initializing_hardware = /** @type {((inputs?: Initializing_HardwareInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Initializing_HardwareInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_initializing_hardware(inputs)
	return pl_initializing_hardware(inputs)
});