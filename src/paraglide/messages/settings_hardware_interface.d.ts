/**
* | output |
* | --- |
* | "Hardware interface" |
*
* @param {Settings_Hardware_InterfaceInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_hardware_interface: ((inputs?: Settings_Hardware_InterfaceInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Hardware_InterfaceInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Hardware_InterfaceInputs = {};
