/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Device_DisconnectInputs */

const en_device_disconnect = /** @type {(inputs: Device_DisconnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Disconnect device`)
};

const pl_device_disconnect = /** @type {(inputs: Device_DisconnectInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Odłącz urządzenie`)
};

/**
* | output |
* | --- |
* | "Disconnect device" |
*
* @param {Device_DisconnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_disconnect = /** @type {((inputs?: Device_DisconnectInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Device_DisconnectInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_device_disconnect(inputs)
	return pl_device_disconnect(inputs)
});