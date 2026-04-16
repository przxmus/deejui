/**
* | output |
* | --- |
* | "Start silently in the system tray." |
*
* @param {Settings_Launch_Minimized_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_launch_minimized_desc: ((inputs?: Settings_Launch_Minimized_DescInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Launch_Minimized_DescInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Launch_Minimized_DescInputs = {};
