/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ progress: NonNullable<unknown> }} Update_DownloadingInputs */

const en_update_downloading = /** @type {(inputs: Update_DownloadingInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Downloading ${i?.progress}%`)
};

const pl_update_downloading = /** @type {(inputs: Update_DownloadingInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pobieranie ${i?.progress}%`)
};

/**
* | output |
* | --- |
* | "Downloading {progress}%" |
*
* @param {Update_DownloadingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_downloading = /** @type {((inputs: Update_DownloadingInputs, options?: { locale?: "en" | "pl" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Update_DownloadingInputs, { locale?: "en" | "pl" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return en_update_downloading(inputs)
	return pl_update_downloading(inputs)
});