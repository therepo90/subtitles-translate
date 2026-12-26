import {getAuth0Client} from "./auth0";
import {apiUrl} from "./cfg";
import {checkResError} from "./utils";

const POLL_MS = 2000;
const MAX_LOST_ANSWERS = 10; // in a row, about 20 seconds without the network

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const callApi = async (path, options = {}) => {
    const token = await getAuth0Client().getTokenSilently();
    return fetch(`${apiUrl}/api/translations${path}`, {...options, headers: {Authorization: `Bearer ${token}`}});
};

const readAnswer = async (response) => {
    await checkResError(response, false);
    return response.json();
};

/** Sends a file and waits until it is translated. Returns the id and a warning, if there is any. */
export const translateFile = async (file, targetLanguage, isPublic, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('targetLanguage', targetLanguage);
    formData.append('isPublic', isPublic);
    const {id} = await readAnswer(await callApi('', {method: 'POST', body: formData}));

    let lost = 0;
    for (;;) {
        await wait(POLL_MS);
        let response;
        try {
            response = await callApi(`/${id}`);
        } catch (e) { // no network for a moment does not stop the translation
            if (++lost > MAX_LOST_ANSWERS) {
                throw new Error('No connection. The translation goes on, but this page cannot show it.');
            }
            continue;
        }
        if (response.status >= 500 && ++lost <= MAX_LOST_ANSWERS) {
            continue;
        }
        const job = await readAnswer(response);
        lost = 0;
        if (job.status === 'done') {
            return {id, warning: job.warning};
        }
        if (job.status === 'failed') {
            throw new Error(job.error);
        }
        onProgress(job.progress);
    }
};

export const getPreview = async (id) => readAnswer(await callApi(`/${id}/preview`));

export const getFileUrl = (id, isBilingual = false) => `${apiUrl}/file/${id}${isBilingual ? '?bilingual=1' : ''}`;
