/**
* | output |
* | --- |
* | "Hold slider(s) at bottom..." |
*
* @param {Calibration_Capture_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_min: ((inputs?: Calibration_Capture_MinInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Capture_MinInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Capture_MinInputs = {};
