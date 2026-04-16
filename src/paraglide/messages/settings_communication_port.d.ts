/**
* | output |
* | --- |
* | "Communication port" |
*
* @param {Settings_Communication_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_communication_port: ((inputs?: Settings_Communication_PortInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Communication_PortInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Communication_PortInputs = {};
