/**
* | output |
* | --- |
* | "No port selected" |
*
* @param {Settings_No_Port_SelectedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_no_port_selected: ((inputs?: Settings_No_Port_SelectedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_No_Port_SelectedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_No_Port_SelectedInputs = {};
