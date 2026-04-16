/**
* | output |
* | --- |
* | "Move slider(s) to bottom, then confirm." |
*
* @param {Calibration_Await_MinInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_min: ((inputs?: Calibration_Await_MinInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Await_MinInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Await_MinInputs = {};
