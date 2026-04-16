/**
* | output |
* | --- |
* | "Hold slider(s) at top..." |
*
* @param {Calibration_Capture_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_capture_max: ((inputs?: Calibration_Capture_MaxInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Capture_MaxInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Capture_MaxInputs = {};
