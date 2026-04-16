/**
* | output |
* | --- |
* | "Scanning..." |
*
* @param {Settings_ScanningInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_scanning: ((inputs?: Settings_ScanningInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_ScanningInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_ScanningInputs = {};
