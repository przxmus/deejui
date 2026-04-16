/**
* | output |
* | --- |
* | "Select port..." |
*
* @param {Settings_Select_PortInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_select_port: ((inputs?: Settings_Select_PortInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Select_PortInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Select_PortInputs = {};
