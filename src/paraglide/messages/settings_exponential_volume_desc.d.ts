/**
* | output |
* | --- |
* | "Provides finer precision at lower volumes." |
*
* @param {Settings_Exponential_Volume_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_desc: ((inputs?: Settings_Exponential_Volume_DescInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Exponential_Volume_DescInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Exponential_Volume_DescInputs = {};
