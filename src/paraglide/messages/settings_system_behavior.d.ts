/**
* | output |
* | --- |
* | "System behavior" |
*
* @param {Settings_System_BehaviorInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_system_behavior: ((inputs?: Settings_System_BehaviorInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_System_BehaviorInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_System_BehaviorInputs = {};
