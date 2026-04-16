/**
* | output |
* | --- |
* | "Move slider(s) to top, then confirm." |
*
* @param {Calibration_Await_MaxInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_await_max: ((inputs?: Calibration_Await_MaxInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_Await_MaxInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_Await_MaxInputs = {};
