/**
* | output |
* | --- |
* | "Disconnect device" |
*
* @param {Device_DisconnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_disconnect: ((inputs?: Device_DisconnectInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Device_DisconnectInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Device_DisconnectInputs = {};
