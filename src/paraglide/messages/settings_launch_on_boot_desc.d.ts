/**
* | output |
* | --- |
* | "Automatically start Deej UI when you log in." |
*
* @param {Settings_Launch_On_Boot_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_desc: ((inputs?: Settings_Launch_On_Boot_DescInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Launch_On_Boot_DescInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Launch_On_Boot_DescInputs = {};
