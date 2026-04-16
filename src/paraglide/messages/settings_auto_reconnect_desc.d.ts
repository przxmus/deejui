/**
* | output |
* | --- |
* | "Attempt to recover connection upon dropout." |
*
* @param {Settings_Auto_Reconnect_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_auto_reconnect_desc: ((inputs?: Settings_Auto_Reconnect_DescInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Auto_Reconnect_DescInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Auto_Reconnect_DescInputs = {};
