/**
* | output |
* | --- |
* | "Connect device" |
*
* @param {Device_ConnectInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const device_connect: ((inputs?: Device_ConnectInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Device_ConnectInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Device_ConnectInputs = {};
