/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Device_ConnectInputs */

const en_device_connect = /** @type {(inputs: Device_ConnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Connect device`)
};

const pl_device_connect = /** @type {(inputs: Device_ConnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Połącz urządzenie`)
};

/**
* | output |
* | --- |
* | "Connect device" |
*
* @param {Device_ConnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_connect = /** @type {((inputs?: Device_ConnectInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Device_ConnectInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_device_connect(inputs)
	return pl_device_connect(inputs)
});