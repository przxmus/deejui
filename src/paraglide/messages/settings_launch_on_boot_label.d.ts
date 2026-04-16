/**
* | output |
* | --- |
* | "Launch on system boot" |
*
* @param {Settings_Launch_On_Boot_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_on_boot_label: ((inputs?: Settings_Launch_On_Boot_LabelInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Launch_On_Boot_LabelInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Launch_On_Boot_LabelInputs = {};
