/**
* | output |
* | --- |
* | "Calibration complete." |
*
* @param {Calibration_CompleteInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_complete: ((inputs?: Calibration_CompleteInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_CompleteInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_CompleteInputs = {};
